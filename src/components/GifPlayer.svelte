<script lang="ts">
  // A local file, because the Pi has no internet on the private link. To change
  // the GIF, replace public/gifs/panel.gif.
  const GIF_URL = '/gifs/panel.gif';

  // True when the file is missing or isn't a picture.
  let failed = $state(false);
</script>

<!-- Fills its parent, which must be positioned and clip its corners. The GIF
     keeps its proportions, so its edges are cropped to cover the whole area. -->
{#if failed}
  <p class="px-6 text-center text-white/70 upright:text-2xl">
    No GIF yet. Save one as public/gifs/panel.gif
  </p>
{:else}
  <img
    src={GIF_URL}
    alt=""
    class="absolute inset-0 size-full object-cover"
    onerror={() => (failed = true)}
  />
{/if}
