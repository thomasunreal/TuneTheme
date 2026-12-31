// Runs in the page's own world (content scripts can't call the page's player
// functions). Sets the volume through YouTube's player, so it carries over to
// the next song. Used by controls.js when YT Music's slider isn't an <input>.
document.addEventListener('ytm-themes-volume', (event) => {
  const percent = Math.max(0, Math.min(100, Number(event.detail) || 0));
  const player = document.getElementById('movie_player');
  if (typeof player?.setVolume !== 'function') return;
  if (percent > 0 && player.isMuted?.()) player.unMute();
  player.setVolume(percent);
  const slider = document.querySelector('ytmusic-player-bar #volume-slider');
  if (slider) slider.value = percent;
});
