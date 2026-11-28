<script lang="ts">
  import Timer from '@lucide/svelte/icons/timer';
  import { formatDuration } from '../duration';

  // When the PC booted, as a performance.now() value, or null while unknown.
  // This clock ignores changes to the Pi's date and time.
  let { bootedAt }: { bootedAt: number | null } = $props();

  let now = $state(performance.now());

  $effect(() => {
    if (bootedAt === null) return;
    const tick = () => (now = performance.now());
    tick();
    // Read more than once a second, so a late tick can't skip a second.
    // The text only changes once a second.
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  });
</script>

<!-- The parent sets the text style -->
<div class="flex items-center gap-2 upright:flex-col upright:gap-1">
  <Timer class="size-7 text-white/70 upright:size-10" role="img" aria-label="PC uptime" />
  <span class="tabular-nums">
    {bootedAt === null ? '--:--:--' : formatDuration(now - bootedAt)}
  </span>
</div>
