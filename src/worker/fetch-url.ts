import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const FETCH_TIMEOUT_MS = 10_000;
const MAX_BODY_BYTES = 5 * 1024 * 1024;

export async function fetchUrl(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const normalizedUrl = url.startsWith("http") ? url : `https://${url}`;
    await assertPublicUrl(normalizedUrl);

    const res = await fetch(normalizedUrl, {
      signal: controller.signal,
      headers: {
        // Identify ourselves honestly — some sites block requests with no UA at all.
        "User-Agent": "SnifflyBot/1.0 (+https://sniffly.watch/bot)",
      },
    });

    if (!res.ok) {
      throw new Error(`Received HTTP ${res.status} ${res.statusText}`);
    }

    const text = await res.text();
    if (text.length > MAX_BODY_BYTES) throw new Error("Response is larger than 5 MB.");
    return text;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Fetch timed out after ${FETCH_TIMEOUT_MS / 1000}s`);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Refuses URLs that resolve to private, loopback or link-local addresses, so a
 * monitor can't be used to read internal services or cloud metadata.
 * Set ALLOW_PRIVATE_URLS=true for local development.
 */
async function assertPublicUrl(rawUrl: string) {
  const url = new URL(rawUrl);
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only http(s) URLs can be monitored.");
  if (process.env.ALLOW_PRIVATE_URLS === "true") return;

  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((a) => a.address);
  if (addresses.some(isPrivateAddress)) throw new Error("That URL points to a private network address.");
}

function isPrivateAddress(ip: string): boolean {
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
    );
  }
  const v6 = ip.toLowerCase();
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}
