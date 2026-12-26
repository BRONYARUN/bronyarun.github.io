// The shield example: messages fly into the crystal, spam bounces off, real requests land in the CRM list.
// Without scripts, or with reduced motion, the page shows the finished picture.
(() => {
  const stage = document.querySelector('[data-shield]');
  if (!stage || !stage.animate) return;
  const button = stage.querySelector('button');
  const status = stage.parentElement.querySelector('[role=status]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const incoming = [...stage.querySelectorAll('.in li')];
  const passed = [...stage.querySelectorAll('.out ul:not(.off) li')];
  const stopped = [...stage.querySelectorAll('.out ul.off li')];
  const note = status.textContent;
  let busy = false;

  const centre = (el) => {
    const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
  };
  const at = (p, s) => `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${s})`;

  function wave(kind) {
    const ring = document.createElement('i');
    ring.className = 'ring ' + kind;
    const c = centre(button);
    ring.style.left = c.x + 'px';
    ring.style.top = c.y + 'px';
    stage.append(ring);
    ring.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0.9 }, { transform: 'translate(-50%,-50%) scale(1.7)', opacity: 0 }],
      { duration: 550, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.finally(() => ring.remove());
  }

  async function send(msg, target) {
    const bad = msg.classList.contains('stop');
    const chip = msg.cloneNode(true);
    chip.classList.add('fly');
    chip.style.width = Math.min(msg.offsetWidth, 260) + 'px';
    stage.append(chip);
    msg.classList.add('sent');
    const a = centre(msg), g = centre(button), z = centre(target);
    await chip.animate([{ transform: at(a, 1) }, { transform: at(g, 0.45) }], { duration: 480, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }).finished;
    wave(bad ? 'no' : msg.classList.contains('proc') ? 'proc' : 'yes');
    button.animate([{ transform: 'scale(1)' }, { transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: 220 });
    if (bad) {
      const back = { x: (a.x + g.x) / 2, y: g.y - 150 };
      await chip.animate([{ transform: at(g, 0.45), opacity: 1 }, { transform: at(back, 0.7) + ' rotate(-14deg)', opacity: 0 }],
        { duration: 420, easing: 'cubic-bezier(.1,.8,.4,1)', fill: 'forwards' }).finished;
    } else {
      await chip.animate([{ transform: at(g, 0.45), opacity: 1 }, { transform: at(z, 0.8), opacity: 0.2 }],
        { duration: 420, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }).finished;
    }
    chip.remove();
    target.classList.remove('wait');
    target.animate([{ transform: 'scale(.9)', opacity: 0 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 340 });
  }

  async function run() {
    if (busy || calm.matches) return;
    busy = true;
    status.textContent = note;
    for (const li of [...passed, ...stopped]) li.classList.add('wait');
    for (const li of incoming) li.classList.remove('sent');
    const yes = [...passed], no = [...stopped];
    try {
      for (const msg of incoming) await send(msg, msg.classList.contains('stop') ? no.shift() : yes.shift());
      status.textContent = stage.dataset.done + ' ' + note;
    } finally {
      for (const li of [...passed, ...stopped]) li.classList.remove('wait');
      for (const li of incoming) li.classList.remove('sent');
      busy = false;
    }
  }

  button.addEventListener('click', run);
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((list) => {
      if (list.some((e) => e.isIntersecting)) { seen.disconnect(); run(); }
    }, { threshold: 0.5 });
    seen.observe(button);
  }
})();
