const FETCH_TIMEOUT_MS = 10_000;

export async function fetchUrl(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const normalizedUrl = url.startsWith("http") ? url : `https://${url}`;
    const res = await fetch(normalizedUrl, {
      signal: controller.signal,
      headers: {
        // Identify ourselves honestly — some sites block requests with no UA at all.
        "User-Agent": "ChangeWatch/1.0 (+https://changewatch.example.com/bot)",
      },
    });

    if (!res.ok) {
      throw new Error(`Received HTTP ${res.status} ${res.statusText}`);
    }

    return await res.text();
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Fetch timed out after ${FETCH_TIMEOUT_MS / 1000}s`);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
