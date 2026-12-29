// Movie players: play button, time slider and clock. A movie plays only while it is on screen.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  // Real seconds shown at a point in each movie. The drinking movie has 100 frames, 637 s from frame 0 to 90.
  const real = { drinking: part => Math.round(Math.min(99, Math.floor(part * 100 + .01)) * 637 / 90), eat: part => part * 660 };
  for (const player of document.querySelectorAll('.player')) {
    const movie = player.querySelector('video'), play = player.querySelector('.play');
    const time = player.querySelector('.controls input'), out = player.querySelector('output');
    const steps = [...player.querySelectorAll('[data-frame]')];
    let wanted = !still.matches, visible = false;   // wanted: the visitor has not paused it
    const sync = () => {
      if (wanted && visible) movie.play().catch(() => {});   // a browser may refuse autoplay; the button still works
      else movie.pause();
    };
    const label = () => { play.textContent = movie.paused ? 'Play' : 'Pause'; };
    const show = part => {
      out.textContent = clock(real[player.id](part));
      let now = -1;
      steps.forEach((b, i) => { if (part * 100 >= b.dataset.frame - .5) now = i; });
      steps.forEach((b, i) => b.classList.toggle('on', i === now));
    };
    const seek = part => {
      wanted = false;
      sync();
      if (movie.duration) movie.currentTime = Math.min(part * movie.duration, movie.duration - .05);
      show(part);
    };
    movie.addEventListener('play', label);
    movie.addEventListener('pause', label);
    play.addEventListener('click', () => { wanted = movie.paused; visible = true; sync(); });
    time.addEventListener('input', () => seek(time.value / 1000));
    for (const b of steps) b.addEventListener('click', () => {
      const part = (+b.dataset.frame + .5) / 100;
      time.value = part * 1000;
      seek(part);
    });
    const follow = () => {
      if (!movie.paused && movie.duration) {
        const part = movie.currentTime / movie.duration;
        time.value = part * 1000;
        show(part);
      }
      requestAnimationFrame(follow);
    };
    follow();
    show(0);
    still.addEventListener('change', () => { wanted = !still.matches; sync(); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(movie);
    label();
  }

  // The drinking movie holds four aligned views in a 2 x 2 grid; the view window shows one.
  const hints = {
    surface: 'The cell’s outer surface, rebuilt in 3D from light-sheet images.',
    membrane: 'Every membrane in green. The rings are pockets the cell has already swallowed.',
    signal: 'A marker of PI3K signaling in magenta. Watch it light up the rising sheet.',
    both: 'Membrane and signal together. White is where they overlap.'
  };
  const pick = mode => {
    document.getElementById('view').className = 'view ' + mode;
    document.getElementById('hint').textContent = hints[mode];
  };
  const modes = document.getElementById('modes');
  modes.addEventListener('change', e => pick(e.target.value));
  pick(modes.querySelector(':checked').value);

  // Short clips loop silently while on screen, unless the visitor asked for less motion.
  for (const clip of document.querySelectorAll('video.clip')) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !still.matches) clip.play().catch(() => {});
      else clip.pause();
    }, { threshold: .4 }).observe(clip);
  }
}
