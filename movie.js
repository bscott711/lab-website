// Pause button and time slider for each movie. A movie plays only while it is on screen.
const still = matchMedia('(prefers-reduced-motion: reduce)');
for (const player of document.querySelectorAll('.player')) {
  const movie = player.querySelector('video'), play = player.querySelector('button'), time = player.querySelector('input');
  let wanted = !still.matches, visible = false;   // wanted: the visitor has not paused it
  const sync = () => {
    if (wanted && visible) movie.play().catch(() => {});   // a browser may refuse autoplay; the button still works
    else movie.pause();
  };
  const label = () => { play.textContent = movie.paused ? 'Play' : 'Pause'; };
  movie.addEventListener('play', label);
  movie.addEventListener('pause', label);
  play.addEventListener('click', () => { wanted = movie.paused; visible = true; sync(); });
  time.addEventListener('input', () => {
    wanted = false;
    sync();
    if (movie.duration) movie.currentTime = time.value / 1000 * (movie.duration - 0.05);
  });
  const follow = () => {
    if (!movie.paused && movie.duration) time.value = movie.currentTime / movie.duration * 1000;
    requestAnimationFrame(follow);
  };
  follow();
  still.addEventListener('change', () => { wanted = !still.matches; sync(); });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(movie);
  label();
}
