// The path of a request: two examples on tabs, and a button that plays the steps one by one.
// Without scripts both examples are shown in full.
(() => {
  const root = document.querySelector('[data-path]');
  if (!root) return;
  const tabs = [...root.querySelectorAll('.tab')];
  const ways = [...root.querySelectorAll('.way')];
  const play = root.querySelector('.play');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let run = 0;

  const show = (n) => {
    run++;
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === n)));
    ways.forEach((w, i) => { w.hidden = i !== n; });
    for (const li of root.querySelectorAll('li.soon')) li.classList.remove('soon');
  };

  async function steps() {
    if (calm.matches) return;
    const mine = ++run;
    const list = [...ways.find((w) => !w.hidden).querySelectorAll('ol > li')];
    for (const li of list) li.classList.add('soon');
    for (const li of list) {
      await new Promise((done) => setTimeout(done, li === list[0] ? 250 : 1300));
      if (mine !== run) return;
      li.classList.remove('soon');
      const box = li.getBoundingClientRect();
      if (box.bottom > innerHeight) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  root.classList.add('live');
  root.querySelector('.ctl').hidden = false;
  play.hidden = calm.matches;
  show(0);
  tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  play.addEventListener('click', steps);
})();
