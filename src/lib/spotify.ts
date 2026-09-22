/**
 * Utility functions for Spotify embeds and links
 */

export function formatSpotifyEmbedUrl(url: string): string {
  if (!url) return '';
  let clean = url.trim();

  // Remove trailing /video if present (e.g. /episode/xxx/video or /embed/episode/xxx/video)
  clean = clean.replace(/\/video\/?(\?.*)?$/i, '$1');

  // Convert standard open.spotify.com to embed format
  // e.g. https://open.spotify.com/episode/xxx -> https://open.spotify.com/embed/episode/xxx
  if (clean.includes('open.spotify.com') && !clean.includes('/embed/')) {
    clean = clean.replace('open.spotify.com/', 'open.spotify.com/embed/');
  }

  // Ensure no trailing /video
  clean = clean.replace(/\/video(\?.*)?$/i, '$1');

  return clean;
}

export function getSpotifyWebUrl(embedOrDirectUrl: string): string {
  if (!embedOrDirectUrl) return '';
  // Convert embed back to direct web player link if needed
  return embedOrDirectUrl.replace('/embed/', '/').replace(/\/video(\?.*)?$/i, '$1');
}
