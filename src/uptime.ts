// Reads how long the PC has been on from scripts/now-playing.ps1.
//
// The request goes through the page's own server, like the music data (see
// nowPlaying.ts).

const UPTIME_URL = '/media/uptime.json';

async function fetchUptimeMs(timeoutMs: number): Promise<number> {
  const response = await fetch(UPTIME_URL, {
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${UPTIME_URL}`);

  const { seconds }: { seconds?: unknown } = await response.json();
  if (typeof seconds !== 'number') throw new Error(`Unexpected answer from ${UPTIME_URL}`);
  return seconds * 1000;
}

type PollingOptions = {
  /** Called after each successful request. */
  onUptime: (uptimeMs: number) => void;
  /** Called once `maxFailures` requests in a row have failed. */
  onLost: () => void;
  /** The page counts by itself, so requests only correct it. */
  intervalMs?: number;
  timeoutMs?: number;
  maxFailures?: number;
};

/** Requests the PC's uptime until the returned function is called. */
export function startUptimePolling({
  onUptime,
  onLost,
  intervalMs = 5000,
  timeoutMs = 3000,
  maxFailures = 3,
}: PollingOptions): () => void {
  let failures = 0;
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  // The next request is scheduled after this one ends, so they never overlap.
  async function poll() {
    try {
      const uptimeMs = await fetchUptimeMs(timeoutMs);
      if (stopped) return;
      failures = 0;
      onUptime(uptimeMs);
    } catch (error) {
      if (stopped) return;
      failures += 1;
      // Logged once per outage, to avoid filling the console.
      if (failures === maxFailures) {
        console.warn('No uptime from the PC:', error);
        onLost();
      }
    }
    timer = setTimeout(poll, intervalMs);
  }

  poll();

  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
