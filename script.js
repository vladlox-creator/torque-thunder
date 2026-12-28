// Shared by every page. logic.js has the pure rules; services.js, prices.js, workshop.js and book.js hold each page's own features.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Small deterministic random generator, so the "live" board looks the same for
// everyone at the same minute and doesn't jump around on reload
const seeded = (seed) => {
  // Spread nearby seeds (e.g. "…-4", "…-5") apart, then discard a few draws
  seed = Math.imul(seed ^ (seed >>> 16), 0x9e3779b1);
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next(); next(); next();
  return next;
};
const hashString = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
const nowMinutes = (d = new Date()) => d.getHours() * 60 + d.getMinutes();
const makeRows = (pairs) => pairs.map(([dt, dd]) => {
  const row = document.createElement('div');
  row.append(Object.assign(document.createElement('dt'), { textContent: dt }), Object.assign(document.createElement('dd'), { textContent: dd }));
  return row;
});
const makeItems = (texts) => texts.map((t) => Object.assign(document.createElement('li'), { textContent: t }));

// ---------- Navigation ----------
const nav = $('#nav');
const toggleNavEdge = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
toggleNavEdge();
window.addEventListener('scroll', toggleNavEdge, { passive: true });
const menuToggle = $('.nav__toggle');
const setMenu = (open) => {
  nav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
};
menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

// ---------- Phone numbers: a click copies the number on a computer; a tap still calls on a phone ----------
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const copiedNote = Object.assign(document.createElement('p'), { className: 'sr-only' });
copiedNote.setAttribute('aria-live', 'polite');
document.body.append(copiedNote);
$$('a[href^="tel:"]').forEach((link) => { if (finePointer.matches) link.title = 'Click to copy'; });
document.addEventListener('click', async (e) => {
  const link = e.target.closest('a[href^="tel:"]');
  if (!link || !finePointer.matches || !navigator.clipboard) return;
  e.preventDefault();
  const number = link.textContent.trim();
  try {
    await navigator.clipboard.writeText(number);
  } catch {
    location.href = link.href; // copying isn't allowed here: fall back to the phone app
    return;
  }
  link.classList.add('is-copied');
  clearTimeout(link.copiedTimer);
  link.copiedTimer = setTimeout(() => link.classList.remove('is-copied'), 1600);
  copiedNote.textContent = `${number} copied`;
});

// ---------- Opening hours: live status everywhere it appears ----------
// Minutes from midnight; Sunday closed
const HOURS = { 0: null, 1: [480, 1140], 2: [480, 1140], 3: [480, 1140], 4: [480, 1140], 5: [480, 1140], 6: [540, 900] };
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const isOpenNow = (d = new Date()) => {
  const h = HOURS[d.getDay()];
  return Boolean(h) && nowMinutes(d) >= h[0] && nowMinutes(d) < h[1];
};
const openStatusText = () => {
  const d = new Date();
  const today = HOURS[d.getDay()];
  if (isOpenNow(d)) return `Open now · until ${hhmm(today[1])}`;
  let ahead = today && nowMinutes(d) < today[0] ? 0 : 1;
  while (!HOURS[(d.getDay() + ahead) % 7]) ahead += 1;
  const when = ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : DAY_NAMES[(d.getDay() + ahead) % 7];
  return `Closed · opens ${when} at ${hhmm(HOURS[(d.getDay() + ahead) % 7][0])}`;
};
const updateOpenStatus = () => {
  const text = openStatusText();
  const open = isOpenNow();
  $$('[data-open-text]').forEach((el) => { el.textContent = text; });
  $$('[data-open-dot]').forEach((el) => el.classList.toggle('is-open', open));
  const today = String(new Date().getDay());
  $$('.hours__list li').forEach((li) => li.classList.toggle('is-today', li.dataset.days.split(' ').includes(today)));
};
updateOpenStatus();
setInterval(updateOpenStatus, 30000);
$$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// ---------- Stats count-up (starts from the real numbers already in the HTML) ----------
$$('[data-since]').forEach((el) => {
  el.dataset.count = new Date().getFullYear() - Number(el.dataset.since);
  el.textContent = el.dataset.count;
});
const counters = $$('[data-count]');
if (counters.length && !reduceMotion) {
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 1400);
      el.textContent = Math.round(target * (1 - (1 - p) ** 3)).toLocaleString('en-GB');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    countUp(entry.target);
    watcher.unobserve(entry.target);
  }), { threshold: 0.6 });
  counters.forEach((el) => watcher.observe(el));
}

// ---------- Photos (all CC0, saved in img/) ----------
const PHOTOS = {
  engineGold: 'img/engine-gold.jpg',
  engineBw: 'img/engine-bw.jpg',
  engineBay: 'img/engine-bay.jpg',
  brakeDisc: 'img/brake-disc.jpg',
  suspension: 'img/suspension.jpg',
  tyre: 'img/tyre.jpg',
  tyreStack: 'img/tyre-stack.jpg',
  paint: 'img/paint.jpg',
  coastRoad: 'img/workshop.jpg',
};
const bookUrl = (service) => `book?service=${encodeURIComponent(service)}`;

// Bookings live in this browser only (demo site, no server); shared by the booking page and the tracker
// ponytail: localStorage, move to a real backend when bookings must reach the garage
const KEY = 'tt-bookings';
// Past bookings drop off: the demo keeps no visit history
const loadBookings = () => { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter((b) => b.day >= dateKey(new Date())); } catch (e) { return []; } };
const saveBookings = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked */ } };
const SERVICE_NAMES = {
  check: 'Not sure, check it for me', basic: 'Basic service', full: 'Full service', major: 'Major service', brakes: 'Brakes',
  tyres: 'Tyres and wheels', diagnostics: 'Diagnostics', suspension: 'Suspension and steering', bodywork: 'Bodywork estimate',
};

// ---------- Live workshop board: each bay runs a seeded sequence of jobs through the day ----------
const JOBS = [
  ['Ford Focus', 'Front pads and discs'], ['Toyota Corolla', 'Full service'], ['VW Transporter', 'Clutch replacement'],
  ['Honda Civic', 'Engine light diagnostics'], ['Nissan Qashqai', 'Four new tyres'], ['Vauxhall Astra', 'Annual inspection'],
  ['BMW 3 Series', 'Front suspension arm'], ['Skoda Octavia', 'Major service'], ['Ford Transit', 'Exhaust repair'],
  ['Kia Sportage', 'Battery and alternator'], ['Peugeot 208', 'Basic service'], ['Hyundai i30', 'Air-con regas'],
  ['Renault Clio', 'Rear brake shoes'], ['Mazda CX-5', 'Wheel alignment'], ['Fiat 500', 'Timing belt'],
];
const STAGES = [[0.1, 'Checked in'], [0.25, 'Diagnosing'], [0.8, 'In progress'], [0.92, 'Road test'], [1.01, 'Ready to collect']];

const bayState = (dayKey, bay, open, close, m) => {
  const rand = seeded(hashString(`${dayKey}-${bay}`));
  let t = open + Math.floor(rand() * 40);
  while (t < close) {
    const length = 70 + Math.floor(rand() * 150);
    const job = JOBS[Math.floor(rand() * JOBS.length)];
    const waitingParts = rand() < 0.12;
    const end = Math.min(close, t + length);
    if (m < t) return { free: true, until: t };
    if (m < end) return { job, progress: (m - t) / (end - t), end, waitingParts };
    const gap = 10 + Math.floor(rand() * 45);
    if (m < end + gap) return { free: true, until: end + gap };
    t = end + gap;
  }
  return { free: true, until: null };
};

// Snapshot of all six bays; when closed, a busy late-morning moment stands in as a sample day
const boardSnapshot = () => {
  const d = new Date();
  const open = isOpenNow(d);
  const hours = HOURS[d.getDay()] || HOURS[5];
  const m = open ? nowMinutes(d) : hours[0] + 190;
  const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const bays = Array.from({ length: 6 }, (_, i) => bayState(dayKey, i + 1, hours[0], hours[1], m));
  return { open, hours, bays };
};

const baysEl = $('#bays');
const heroFree = $('#hero-free');
const renderBoard = () => {
  const { open, hours, bays } = boardSnapshot();
  if (baysEl) {
    $('#board-closed').hidden = open;
    $('#board-clock').textContent = open ? `Updated ${hhmm(nowMinutes())}` : 'Sample day';
    baysEl.replaceChildren(...bays.map((s, i) => {
      const li = document.createElement('li');
      li.className = s.free ? 'bay bay--free' : 'bay';
      const pct = s.free ? 0 : Math.round(s.progress * 100);
      const stage = s.free ? 'Free'
        : s.waitingParts && s.progress > 0.3 && s.progress < 0.6 ? 'Waiting for parts'
        : STAGES.find(([upTo]) => s.progress < upTo)[1];
      const mod = { Free: ' bay__status--free', 'Ready to collect': ' bay__status--ready', 'Waiting for parts': ' bay__status--parts' }[stage] || '';
      li.innerHTML = `<div class="bay__top"><span class="bay__num">Bay ${i + 1}</span><span class="bay__status${mod}"></span></div>
        <p class="bay__car"></p><p class="bay__job"></p>
        <div class="bay__bar"><span style="width:${pct}%"></span></div><div class="bay__meta"><span></span><span></span></div>`;
      li.querySelector('.bay__status').textContent = stage;
      li.querySelector('.bay__car').textContent = s.free ? 'Ready for the next car' : s.job[0];
      li.querySelector('.bay__job').textContent = s.free
        ? (s.until && s.until < hours[1] ? `Next booking at ${hhmm(s.until)}` : 'No more bookings today')
        : s.job[1];
      const [left, right] = li.querySelectorAll('.bay__meta span');
      left.textContent = s.free ? '—' : `${pct}% done`;
      right.textContent = s.free ? '' : `Due ${hhmm(s.end)}`;
      return li;
    }));
  }
  if (heroFree) {
    const free = bays.filter((s) => s.free).length;
    const nextFree = Math.min(...bays.filter((s) => !s.free).map((s) => s.end));
    heroFree.textContent = open ? `${free} of 6` : 'Closed';
    $('#hero-free-label').textContent = open ? ' bays free' : '';
    $('#hero-next').textContent = open
      ? (free > 0 ? 'Drive in now, or book a slot' : `Next free bay around ${hhmm(Math.ceil(nextFree / 15) * 15)}`)
      : `${openStatusText().replace('Closed · opens', 'Opens')}. Book ahead online.`;
  }
};
if (baysEl || heroFree) {
  renderBoard();
  setInterval(renderBoard, 30000);
}

// ---------- How it works: pointing at (or tapping) a step updates the summary card ----------
const steps = $$('.step');
if (steps.length) {
  const HOW = [
    { big: '2 min', caption: 'to book online', facts: ['Pick any open slot', 'Free check, no obligation', 'Or call 01632 960229'] },
    { big: 'Free', caption: 'pick-up within 5 miles', facts: ['Keys at the desk from 7:45', 'We collect from home or work', 'Courtesy car for long jobs'] },
    { big: '2 hrs', caption: 'to your quote by text', facts: ['Photos of what we found', 'Fixed price for each job', 'Red = urgent, green = can wait'] },
    { big: '0', caption: 'jobs without your YES', facts: ['You choose what gets done', 'New finds? We ask first', 'Text updates as we go'] },
    { big: '12 mo', caption: 'warranty on the work', facts: ['Pay the quoted price', 'Old parts handed back', 'Printed report of the work'] },
  ];
  const card = $('#how-card');
  let active = -1;
  const setHow = (index) => {
    if (index === active) return;
    active = index;
    const h = HOW[index];
    steps.forEach((s, i) => {
      s.classList.toggle('is-active', i === index);
      s.setAttribute('aria-pressed', String(i === index));
    });
    $('#how-step').textContent = `Step ${index + 1} of ${steps.length}`;
    $('#how-big').textContent = h.big;
    $('#how-caption').textContent = h.caption;
    $('#how-facts').replaceChildren(...makeItems(h.facts));
    card.classList.remove('is-swapping');
    void card.offsetWidth; // restart the swap animation
    card.classList.add('is-swapping');
  };
  steps.forEach((s, i) => {
    s.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setHow(i); });
    s.addEventListener('focus', () => setHow(i));
    s.addEventListener('click', () => setHow(i));
  });
  setHow(0);
}

