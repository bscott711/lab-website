// Pause button and time slider for the hero movie.
{
  const movie = document.getElementById('movie'), play = document.getElementById('play'), time = document.getElementById('time');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let dragging = false;
  const start = () => movie.play().catch(() => {});   // a browser may refuse autoplay; the button still works
  const label = () => { play.textContent = movie.paused ? 'Play' : 'Pause'; };
  movie.addEventListener('play', label);
  movie.addEventListener('pause', label);
  play.addEventListener('click', () => movie.paused ? start() : movie.pause());
  time.addEventListener('input', () => {
    movie.pause();
    if (movie.duration) movie.currentTime = time.value / 1000 * (movie.duration - 0.05);
  });
  const follow = () => {
    if (!movie.paused && movie.duration) time.value = movie.currentTime / movie.duration * 1000;
    requestAnimationFrame(follow);
  };
  follow();
  still.addEventListener('change', () => still.matches ? movie.pause() : start());
  label();
  if (!still.matches) start();
}
