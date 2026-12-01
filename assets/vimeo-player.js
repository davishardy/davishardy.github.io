// Shared Vimeo variants: titles are hidden by default.
// For a reel with its Vimeo title visible, add data-vimeo-title="show":
// <iframe class="vimeo-player" data-vimeo-title="show"
//   src="https://player.vimeo.com/video/VIDEO_ID?title=1&portrait=0&controls=1"
//   title="Reel" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>
// Load this script with defer on pages containing Vimeo embeds.
document.querySelectorAll('iframe[src^="https://player.vimeo.com/video/"]').forEach(player => {
  const url = new URL(player.src);
  url.searchParams.set('title', player.dataset.vimeoTitle === 'show' ? '1' : '0');
  // Preserve the iframe's accessible title; only change Vimeo's visible overlay.
  if (player.src !== url.href) player.src = url.href;
});
