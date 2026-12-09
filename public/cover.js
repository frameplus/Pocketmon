(() => {
  const url = new URL(location.href);
  const entry = document.querySelector('.entry');
  if (entry) {
    for (const link of entry.querySelectorAll('nav a')) {
      const target = new URL(link.href);
      const lang = url.searchParams.get('lang');
      if (lang === 'ko' || lang === 'en') target.searchParams.set('lang', lang);
      target.hash = url.hash || '#battle';
      link.href = target.href;
    }
    entry.querySelector('nav').inert = false;
    return;
  }

  const player = url.searchParams.get('player');
  if (window.parent !== window || !['henry', 'ricky'].includes(player)) return;
  const title = player === 'henry' ? 'Henry’s Pokémon Game' : 'Ricky’s Card Arena';
  const src = player === 'henry' ? '/henry-cover.jpg' : '/ricky-cover.webp';
  const cover = document.getElementById('player-cover');
  const image = cover.querySelector('img');
  const skip = cover.querySelector('button');
  let closed = false;
  let timer;
  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    cover.close();
  }
  skip.onclick = close;
  cover.addEventListener('cancel', close);
  cover.setAttribute('aria-label', title);
  cover.style.setProperty('--cover', 'url("' + src + '")');
  image.alt = title;
  image.src = src;
  cover.showModal();
  timer = setTimeout(close, 6500);
  image.decode().then(() => {
    if (closed) return;
    clearTimeout(timer);
    timer = setTimeout(close, 2200);
  }, close);
})();
