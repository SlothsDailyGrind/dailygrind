(function () {
  'use strict';

  // Fill in once the app can be downloaded, such as the page in the Play Store. All download buttons change along.
  const DOWNLOAD_URL = '';
  const DOWNLOAD_LABEL = 'Download for Android';

  const { svg, defs, looks } = window.SLOTH;
  const icons = window.ICONS;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const find = (id) => document.getElementById(id);
  const COLORS = ['#63bb78', '#25855b', '#fbbf24', '#e5566d', '#5fb4d6', '#a58a6b'];

  if (DOWNLOAD_URL) {
    for (const link of document.querySelectorAll('[data-download]')) {
      link.href = DOWNLOAD_URL;
      link.textContent = DOWNLOAD_LABEL;
      link.removeAttribute('aria-disabled');
    }
    const text = find('download-text');
    if (text) {
      text.previousElementSibling.textContent = 'He is ready when you are';
      text.textContent = 'Daily Grind is for Android phones. Install it, add your first task, and pick something nice for him to wear.';
    }
  }

  for (const spot of document.querySelectorAll('[data-icon]')) spot.innerHTML = icons[spot.dataset.icon];

  // ---- The sloth: sloth.js has one drawing, and what goes in it for each look

  document.body.insertAdjacentHTML('afterbegin', defs);

  function dress(drawing, look) {
    drawing.setAttribute('class', look.className);
    drawing.setAttribute('style', look.style);
    for (const place of drawing.querySelectorAll('[data-part]')) place.innerHTML = look.parts[place.dataset.part] ?? '';
    for (const place of drawing.querySelectorAll('[data-slot]')) place.innerHTML = look.slots[place.dataset.slot] ?? '';
  }

  const byName = (name) => looks.find((l) => l.name === name) ?? looks[0];
  const resting = new WeakMap(); // the timer after which a sloth is himself again

  function react(sloth, mood, ms = 2600) {
    clearTimeout(resting.get(sloth));
    sloth.dataset.mood = mood;
    resting.set(sloth, setTimeout(() => (sloth.dataset.mood = sloth.dataset.rest), ms));
  }

  function addHearts(sloth) {
    if (calm.matches) return;
    for (let i = 0; i < 5; i++) {
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.innerHTML = icons.heart;
      heart.style.left = `${8 + Math.random() * 40}%`;
      sloth.append(heart);
      heart.animate(
        [
          { transform: 'scale(0.3)', opacity: 0 },
          { transform: 'translateY(-30px) scale(1)', opacity: 1, offset: 0.3 },
          { transform: `translate(${Math.random() * 40 - 20}px, -100px) scale(0.9)`, opacity: 0 },
        ],
        { duration: 1700, delay: i * 130, easing: 'ease-out', fill: 'both' }
      ).onfinish = () => heart.remove();
    }
  }

  function setUpSloth(id, look) {
    const sloth = find(id);
    if (!sloth) return null;
    sloth.innerHTML = svg;
    sloth.dataset.rest = sloth.dataset.mood;
    dress(sloth.firstElementChild, byName(look));
    sloth.addEventListener('click', () => {
      react(sloth, 'love');
      addHearts(sloth);
    });
    return sloth;
  }

  setUpSloth('hero-sloth', 'Just him');
  setUpSloth('updates-sloth', 'Music lover');
  const nightSloth = setUpSloth('night-sloth', 'Bedtime');
  nightSloth?.addEventListener('click', () => {
    nightSloth.parentElement.classList.add('awake');
    react(nightSloth, 'confused', 2200);
    setTimeout(() => nightSloth.parentElement.classList.remove('awake'), 2200);
  });

  function throwConfetti(from) {
    if (calm.matches) return;
    const { left, top, width, height } = from.getBoundingClientRect();
    for (let i = 0; i < 44; i++) {
      const bit = document.createElement('i');
      bit.className = 'bit';
      bit.style.cssText = `left:${left + width / 2}px;top:${top + height / 2}px;background:${COLORS[i % COLORS.length]}`;
      document.body.append(bit);
      const angle = Math.random() * Math.PI * 2;
      const far = 90 + Math.random() * 190;
      const [x, y, turn] = [Math.cos(angle) * far, Math.sin(angle) * far - 60, Math.random() * 900 - 450];
      bit.animate(
        [
          { transform: 'none', easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)' },
          { transform: `translate(${x}px, ${y}px) rotate(${turn}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
          { transform: `translate(${x * 1.15}px, ${y + 260}px) rotate(${turn * 2}deg)`, opacity: 0 },
        ],
        { duration: 1500 + Math.random() * 900, fill: 'both' }
      ).onfinish = () => bit.remove();
    }
  }

  // ---- The list to try

  function setUpDemo() {
    const sloth = setUpSloth('demo-sloth', 'Just him');
    if (!sloth) return;
    const tasks = [
      { name: 'Drink water', icon: '💧', done: 5, of: 8 },
      { name: 'Go for a walk', icon: '🚶' },
      { name: 'Read ten pages', icon: '📖' },
      { name: 'Make the bed', icon: '🛏' },
    ].map((task) => ({ done: 0, of: 1, ...task }));
    const streak = find('demo-streak');
    const isDone = (task) => task.done === task.of;
    find('demo-date').textContent = new Date().toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' });

    const draw = () => {
      const count = tasks.filter(isDone).length;
      find('demo-count').textContent = `${count} / ${tasks.length}`;
      find('demo-fill').style.width = `${Math.max(4, (count / tasks.length) * 100)}%`;
      streak.querySelector('strong').textContent = count === tasks.length ? '24' : '23';
      for (const task of tasks) {
        task.button.setAttribute('aria-pressed', String(isDone(task)));
        const box = task.button.querySelector('.box');
        if (isDone(task)) box.innerHTML = icons.check;
        else box.textContent = task.done || '';
        task.button.querySelector('small').textContent = task.of > 1 ? `${task.done} of ${task.of}` : 'Every day';
      }
    };

    for (const task of tasks) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'task card';
      button.innerHTML = `<span class="box"></span><span class="tile">${icons[task.icon]}</span><b>${task.name}</b><small></small>`;
      task.button = button;
      button.addEventListener('click', () => {
        const wasDone = isDone(task);
        task.done = wasDone ? task.of - 1 : task.done + 1;
        draw();
        if (wasDone) {
          react(sloth, 'confused');
          return;
        }
        if (!isDone(task)) {
          react(sloth, 'curious', 1200);
          return;
        }
        if (!calm.matches) {
          const float = document.createElement('span');
          float.className = 'float';
          float.textContent = '+10 XP';
          float.style.cssText = `left:${button.offsetLeft + 18}px;top:${button.offsetTop}px`;
          button.closest('.demo').append(float);
          float.animate([{ opacity: 0 }, { opacity: 1, transform: 'translateY(-22px)', offset: 0.3 }, { opacity: 0, transform: 'translateY(-54px)' }], { duration: 1200, easing: 'ease-out' }).onfinish = () => float.remove();
        }
        const isAll = tasks.every(isDone);
        react(sloth, isAll ? 'party' : 'happy', isAll ? 5000 : 2200);
        if (!isAll) return;
        find('demo-says').textContent = 'All done. Your streak is now 24 days.';
        throwConfetti(streak);
        if (!calm.matches) streak.animate([{ transform: 'none' }, { transform: 'scale(1.45) rotate(-6deg)' }, { transform: 'scale(0.94)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
      });
      find('demo-tasks').append(button);
    }
    draw();
  }
  setUpDemo();

  // ---- The wardrobe

  function setUpWardrobe() {
    const sloth = setUpSloth('big-sloth', 'Wizard');
    if (!sloth) return;
    const drawing = sloth.firstElementChild;
    let current = -1;
    const buttons = looks.map((look, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'look';
      button.setAttribute('aria-label', look.name);
      button.innerHTML = svg;
      const face = button.firstElementChild;
      face.setAttribute('viewBox', '2 -20 92 92'); // only his head
      dress(face, look);
      button.addEventListener('click', () => wear(i));
      return button;
    });
    find('looks').append(...buttons);

    function wear(i, isQuiet = false) {
      current = i;
      dress(drawing, looks[i]);
      find('look-name').textContent = looks[i].name;
      buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
      if (isQuiet) return;
      sloth.classList.remove('changing');
      void sloth.offsetWidth; // starts the animation over
      sloth.classList.add('changing');
      react(sloth, 'happy');
    }

    find('surprise').addEventListener('click', () => wear((current + 1 + Math.floor(Math.random() * (looks.length - 1))) % looks.length));
    find('pose').addEventListener('click', (e) => {
      const hangs = sloth.dataset.pose === 'lay';
      sloth.dataset.pose = hangs ? 'hang' : 'lay';
      sloth.parentElement.classList.toggle('hanging', hangs);
      e.currentTarget.textContent = hangs ? 'Let him lie down' : 'Let him hang';
      e.currentTarget.setAttribute('aria-pressed', String(hangs));
      react(sloth, 'happy');
    });
    wear(looks.indexOf(byName('Wizard')), true);
  }
  setUpWardrobe();

  // ---- Coming into view, and what moves along with scrolling

  const watcher = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--late', `${i * 0.08}s`);
      e.target.classList.add('seen');
      watcher.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((e) => watcher.observe(e));

  // Animations out of view cost battery for nothing
  const pauser = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('away', !isIntersecting);
  });
  document.querySelectorAll('.mascot, .stars').forEach((e) => pauser.observe(e));

  const layers = [...document.querySelectorAll('[data-depth]')].map((element) => ({ element, depth: Number(element.dataset.depth), section: element.closest('section') }));
  const vine = find('vine');
  const bar = document.querySelector('.top');
  let isWaiting = false;
  function move() {
    isWaiting = false;
    const height = window.innerHeight;
    // First measure everything, then change it: taking turns makes the browser lay out the page every time
    const tops = layers.map(({ section }) => section.getBoundingClientRect());
    const list = vine?.parentElement.getBoundingClientRect();
    bar.classList.toggle('moved', window.scrollY > 30);
    if (vine) vine.style.setProperty('--grown', Math.min(1, Math.max(0, (height * 0.7 - list.top) / list.height)).toFixed(4));
    if (calm.matches) return;
    layers.forEach(({ element, depth }, i) => {
      if (tops[i].bottom > 0 && tops[i].top < height) element.style.transform = `translateY(${(-tops[i].top * depth).toFixed(1)}px)`;
    });
  }
  const schedule = () => {
    if (isWaiting) return;
    isWaiting = true;
    requestAnimationFrame(move);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  move();

  const stars = find('stars');
  for (let i = 0; i < 46; i++) {
    const star = document.createElement('i');
    const size = 3 + (i % 3) * 1.5;
    star.style.cssText = `left:${(i * 61.8) % 100}%;top:${(i * 37.3) % 92}%;width:${size}px;height:${size}px;animation-delay:-${(i * 0.7) % 7}s`;
    stars.append(star);
  }
})();
