// The Services page: service details, the parts of the car, and the symptom checker.
// ---------- Services: cards open a detail sheet ----------
const sheet = $('#service-dialog');
if (sheet) {
  const SERVICES = {
    servicing: {
      eyebrow: 'From £149 · 1 to 3 hours', title: 'Servicing & oil', photo: PHOTOS.engineGold, book: 'full',
      text: [
        'A service is the cheapest way to avoid an expensive repair. We change the oil and filters, check everything that wears out, and stamp your service book so the car keeps its value.',
        'Every service comes with a report and photos of anything that needs attention soon. We never do extra work without asking. If something can wait, we say so.',
      ],
      list: ['Engine oil to manufacturer spec', 'Oil filter, plus air and cabin filters on Full', 'Brakes, tyres, lights and wipers checked', 'Battery and charging test', 'Fluid top-ups', 'Service book stamped'],
      facts: [['From', '£149'], ['Time', '1–3 hours'], ['Warranty', '12 months'], ['Wait or leave', 'Either']],
    },
    brakes: {
      eyebrow: 'From £120 per axle · about 1 hour', title: 'Brakes', photo: PHOTOS.brakeDisc, book: 'brakes',
      text: [
        'Squealing, grinding or a pedal that feels soft are all signs your brakes need a look. We measure the pads and discs, send you photos and a fixed price, then fit new parts the same day.',
        'We only replace what is actually worn. If your discs have plenty of life left, we tell you and just change the pads.',
      ],
      list: ['Pads and discs measured and photographed', 'Quality-matched or genuine parts', 'Calipers cleaned and greased', 'Brake fluid tested for water', 'Road test before handover', 'Old parts returned to you'],
      facts: [['Pads from', '£120'], ['Pads + discs', '£240'], ['Time', '1–1.5 hours'], ['Warranty', '12 months']],
    },
    tyres: {
      eyebrow: 'From £65 per tyre · 20 minutes each', title: 'Tyres & wheels', photo: PHOTOS.tyre, book: 'tyres',
      text: [
        'We stock budget, mid-range and premium tyres in the most common sizes, so most cars are done while you wait. Everything is fitted, balanced and torqued to spec.',
        'If your car pulls to one side or the tyres wear on one edge, a four-wheel alignment usually fixes it and makes new tyres last thousands of miles longer.',
      ],
      list: ['Fitting and balancing', 'New valves', 'Old tyres recycled', 'Puncture repair from £25', 'Four-wheel alignment', 'Tread check on all four'],
      facts: [['Tyre from', '£65'], ['Alignment', '£79'], ['Time', '20 min each'], ['Walk-ins', 'Welcome']],
    },
    diagnostics: {
      eyebrow: '£60 · free if we do the fix', title: 'Diagnostics', photo: PHOTOS.engineBw, book: 'diagnostics',
      text: [
        'A warning light tells you something is wrong, not what. Our technicians read the fault codes, then test the actual part, so you don’t pay to replace three sensors when it was a loose wire.',
        'The £60 covers up to an hour of testing. If you let us do the repair, it comes off your bill.',
      ],
      list: ['Full fault-code scan', 'Live data and component testing', 'Written explanation in plain English', 'Fixed quote for the repair', 'Fee refunded if we fix it', 'Same-day for most cars'],
      facts: [['Price', '£60'], ['Time', 'Up to 1 hour'], ['Refunded', 'If we fix it'], ['Brands', 'All makes']],
    },
    suspension: {
      eyebrow: 'From £90 · 1 to 3 hours', title: 'Suspension & steering', photo: PHOTOS.suspension, book: 'suspension',
      text: [
        'Potholes take their toll. A clunk over bumps, a knock when turning or a car that wanders on the motorway usually means a worn link, bush or shock absorber.',
        'We put the car on the ramp, find the worn part and show you on your phone. Most jobs are fixed the same day, followed by an alignment check.',
      ],
      list: ['Ramp inspection with photos', 'Drop links, bushes and arms', 'Shock absorbers and springs', 'Track rod ends', 'Alignment check after the job', 'Road test before handover'],
      facts: [['From', '£90'], ['Time', '1–3 hours'], ['Warranty', '12 months'], ['Courtesy car', 'If needed']],
    },
    bodywork: {
      eyebrow: 'Free estimate · most jobs 1 to 3 days', title: 'Bodywork & paint', photo: PHOTOS.paint, book: 'bodywork',
      text: [
        'From a scuffed bumper to a car-park dent, our body shop repairs and colour-matches in our own paint booth, so you can’t tell where the damage was.',
        'Send us a photo for a free estimate, or pop in. We can also deal with your insurer for you.',
      ],
      list: ['Free estimate from a photo', 'Computer colour matching', 'Dents, scratches and scuffs', 'Bumper and panel repairs', 'We can deal with your insurer', 'Free courtesy car for longer jobs'],
      facts: [['Estimate', 'Free'], ['Time', '1–3 days'], ['Paint warranty', 'Lifetime'], ['Courtesy car', 'Free']],
    },
  };
  const openService = (key) => {
    const s = SERVICES[key];
    if (!s) return;
    $('#sheet-photo').src = s.photo;
    $('#sheet-eyebrow').textContent = s.eyebrow;
    $('#sheet-title').textContent = s.title;
    $('#sheet-text').replaceChildren(...s.text.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
    $('#sheet-list').replaceChildren(...makeItems(s.list));
    $('#sheet-facts').replaceChildren(...makeRows(s.facts));
    const cta = $('#sheet-cta');
    cta.href = bookUrl(s.book);
    cta.textContent = `Book ${s.title.toLowerCase().replace('&', 'and')}`;
    sheet.showModal();
    sheet.scrollTop = 0; // a closed dialog can't scroll, so reset once it is open
  };
  $$('[data-service]').forEach((b) => b.addEventListener('click', () => openService(b.dataset.service)));
  $('#sheet-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
  // Arriving from a home-page card (services#brakes) opens that service
  const fromHash = location.hash.slice(1);
  if (SERVICES[fromHash]) window.addEventListener('load', () => openService(fromHash));
}

// ---------- Where does it hurt? Tabs pick a part of the car ----------
const partTabs = $$('.explorer__tabs [role="tab"]');
if (partTabs.length) {
  const PARTS = {
    engine: {
      name: 'Engine', book: 'diagnostics', photo: [PHOTOS.engineBay, 'A dusty car engine bay seen from above'],
      text: 'The engine needs clean oil and a working cooling system above all. Most big engine bills start as a small leak or an ignored warning light.',
      specs: [['Typical fix', '£90–£450'], ['Time', '1–4 hours'], ['Check every', '12 months']],
      signs: ['Engine warning light on, or flashing', 'Rough idle, stalling or lost power', 'Blue or white smoke from the exhaust'],
    },
    battery: {
      name: 'Battery', book: 'diagnostics', photo: [PHOTOS.engineGold, 'Parts in a car engine bay, close up'],
      text: 'Batteries last about five years and nearly always die on the first cold morning. We test yours for free with every service, so it never surprises you.',
      specs: [['Typical fix', '£135–£220'], ['Time', '30 minutes'], ['Check every', 'Every winter']],
      signs: ['Slow, lazy starts on cold mornings', 'Battery light on the dashboard', 'Dim lights when the engine is idling'],
    },
    brakes: {
      name: 'Brakes', book: 'brakes', photo: [PHOTOS.brakeDisc, 'A rusted brake disc and caliper behind a wheel'],
      text: 'Pads usually last 20,000 to 40,000 miles and discs about twice that. Leave worn pads too long and they chew through the discs, doubling the bill.',
      specs: [['Typical fix', '£120–£260'], ['Time', '1–1.5 hours'], ['Check every', '6 months']],
      signs: ['Squealing or grinding when braking', 'Car pulls to one side under braking', 'Soft or spongy pedal'],
    },
    tyres: {
      name: 'Tyres', book: 'tyres', photo: [PHOTOS.tyreStack, 'Old tyres stacked against a wall'],
      text: 'The legal minimum tread is 1.6 mm, but grip in the wet drops off long before that. We recommend changing at 3 mm, and checking pressures every month.',
      specs: [['Typical fix', '£65 per tyre'], ['Time', '20 min each'], ['Check every', 'Monthly']],
      signs: ['Tread below 3 mm or uneven wear', 'Steering wheel shakes at speed', 'Bulges or cracks in the sidewall'],
    },
    suspension: {
      name: 'Suspension', book: 'suspension', photo: [PHOTOS.suspension, 'A shock absorber, spring and brake caliper behind a wheel'],
      text: 'Suspension keeps the tyres on the road and the car steady in corners. Worn parts make the car feel vague and wear out tyres fast.',
      specs: [['Typical fix', '£90–£320'], ['Time', '1–3 hours'], ['Check every', '12 months']],
      signs: ['Clunk or knock over bumps', 'Car leans or bounces in corners', 'Uneven wear on the tyre edges'],
    },
    exhaust: {
      name: 'Exhaust', book: 'diagnostics', photo: [PHOTOS.coastRoad, 'A blue classic car driving along a coast road, with its exhaust visible under the door'],
      text: 'A blowing exhaust is loud and annoying, but a leak near the front can let fumes into the cabin. That part is worth fixing quickly.',
      specs: [['Typical fix', '£80–£350'], ['Time', '1–2 hours'], ['Check every', '12 months']],
      signs: ['Louder, rougher engine note', 'Rattle from under the car', 'Smell of fumes inside the car'],
    },
  };
  const info = $('#part-info');
  const photo = $('#part-photo');
  const setPhoto = ([src, alt]) => {
    if (photo.src === src) return;
    photo.classList.add('is-loading');
    const next = new Image();
    next.onload = next.onerror = () => {
      photo.src = src;
      photo.alt = alt;
      photo.classList.remove('is-loading');
    };
    next.src = src;
  };
  const showPart = (key, focusTab = false) => {
    const part = PARTS[key];
    partTabs.forEach((tab) => {
      const on = tab.dataset.part === key;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on) {
        info.setAttribute('aria-labelledby', tab.id);
        if (focusTab) tab.focus();
      }
    });
    $('#part-name').textContent = part.name;
    $('#part-text').textContent = part.text;
    $('#part-specs').replaceChildren(...makeRows(part.specs));
    $('#part-signs').replaceChildren(...makeItems(part.signs));
    const book = $('#part-book');
    book.href = bookUrl(part.book);
    book.textContent = `Book ${part.name.toLowerCase()} check`;
    setPhoto(part.photo);
    info.classList.remove('is-swapping');
    void info.offsetWidth;
    info.classList.add('is-swapping');
  };
  partTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showPart(tab.dataset.part));
    tab.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      showPart(partTabs[(i + dir + partTabs.length) % partTabs.length].dataset.part, true);
    });
  });
  showPart('engine');
}

// ---------- Symptom checker: pick a problem, answer a question or two, get guidance (never a diagnosis) ----------
const quizEl = $('#quiz');
if (quizEl) {
  // Likely areas, with prices taken from the service and price pages
  const AREAS = {
    brakes: { cause: 'Brakes', why: 'Squeals usually mean pads near their wear indicator. Grinding, a soft pedal or a brake light can mean the brakes are not working as they should.', price: 'Usually £120–£260 per axle', book: 'brakes', level: 'soon' },
    suspension: { cause: 'Suspension or steering', why: 'Clunks over bumps or when turning are most often a worn drop link, bush or top mount. They affect handling and tyre wear.', price: 'Usually £90–£320', book: 'suspension', level: 'week' },
    engine: { cause: 'Engine or sensors', why: 'A warning light means the car has stored a fault code. It could be a sensor, a misfire or something more serious. A diagnostic check finds which.', price: '£60 check, refunded if we do the repair', book: 'diagnostics', level: 'soon' },
    tyres: { cause: 'Tyres or wheels', why: 'Vibration, pulling or a hum that rises with speed usually point to tyre wear, balance, alignment or a wheel bearing.', price: 'Tyres from £65 each, alignment £79', book: 'tyres', level: 'soon' },
    exhaust: { cause: 'Exhaust', why: 'A rattle from underneath is often a loose heat shield or bracket. A loud, rough note usually means a leak in the system.', price: 'Usually £80–£350', book: 'diagnostics', level: 'week' },
    battery: { cause: 'Battery or starting system', why: 'A click or a dead dashboard usually means a flat battery, a bad connection or a starter fault. We test before replacing anything.', price: '£60 check; a fitted battery is £135', book: 'diagnostics', level: 'soon' },
    unknown: { cause: 'Not sure yet', why: 'Tell us in your own words and a mechanic will look at it during the free check.', price: 'Free check, then a fixed quote', book: 'check', level: 'week' },
  };
  // Each answer can set the likely area, raise the urgency to "stop", or mean the car can't come to us
  const CHECKER = [
    { id: 'noise', label: 'Strange noise', questions: [
      { q: 'When do you hear it?', a: [['When I brake', { area: 'brakes' }], ['Going over bumps or turning', { area: 'suspension' }], ['When I start or accelerate', { area: 'exhaust' }], ['All the time, louder as I go faster', { area: 'tyres' }]] },
      { q: 'What does it sound like?', a: [['A high squeal', {}], ['Grinding or scraping metal', { area: 'brakes', stop: true }], ['A clunk or a knock', { area: 'suspension' }], ['A hum or a roar', { area: 'tyres' }], ['A rattle or a rough exhaust', { area: 'exhaust' }]] },
    ] },
    { id: 'brakes', label: 'Braking issue', questions: [
      { q: 'What is happening?', a: [['A squeal or squeak', { area: 'brakes' }], ['Grinding or scraping', { area: 'brakes', stop: true }], ['The pedal feels soft or sinks', { area: 'brakes', stop: true }], ['The car pulls to one side', { area: 'brakes' }], ['Vibration when braking', { area: 'brakes' }]] },
      { q: 'Is the brake or ABS light on?', a: [['No', {}], ['Yes', { stop: true }]] },
    ] },
    { id: 'light', label: 'Engine warning light', questions: [
      { q: 'Which light is on?', a: [['Engine light, steady', { area: 'engine' }], ['Engine light, flashing', { area: 'engine', stop: true }], ['Red oil can', { area: 'engine', stop: true }], ['Red temperature gauge', { area: 'engine', stop: true }], ['Battery light', { area: 'battery' }]] },
      { q: 'Is the car driving normally?', a: [['Yes, it seems fine', {}], ['Losing power, smoke or a burning smell', { stop: true }]] },
    ] },
    { id: 'tyres', label: 'Tyres or wheels', questions: [
      { q: 'What have you noticed?', a: [['A flat or a tyre losing air', { area: 'tyres', stop: true }], ['A bulge, cut or cords showing', { area: 'tyres', stop: true }], ['The car pulls to one side', { area: 'tyres' }], ['Vibration at speed', { area: 'tyres' }], ['Uneven or worn tread', { area: 'tyres' }]] },
    ] },
    { id: 'start', label: 'Starting problems', questions: [
      { q: 'What happens when you turn the key?', a: [['Nothing, or just a click', { area: 'battery' }], ['It turns over but won\'t start', { area: 'engine' }], ['It starts, then stalls', { area: 'engine' }], ['The dashboard is dead', { area: 'battery' }]] },
      { q: 'Can you drive it to us?', a: [['No, it won\'t go', { collect: true }], ['Yes, it runs now', {}]] },
    ] },
    { id: 'other', label: 'Something else', questions: [] },
  ];
  const URGENCY = {
    stop: ['Stop driving it', 'quiz__urgency--now'],
    soon: ['Book in the next few days', 'quiz__urgency--soon'],
    week: ['Book when it suits you', ''],
  };
  const stage = $('#quiz-stage');
  const result = $('#quiz-result');
  const stepLabel = $('#quiz-step');
  const bar = $('#quiz-bar');
  let state;

  const button = (text, data) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    Object.assign(b.dataset, data);
    return b;
  };
  const fieldset = (legend, children, back) => {
    const f = document.createElement('fieldset');
    f.className = 'quiz__q';
    f.append(Object.assign(document.createElement('legend'), { textContent: legend }), ...children);
    if (back) f.append(button('← Back', { back: '1' }));
    f.lastElementChild.classList.toggle('quiz__back', Boolean(back));
    return f;
  };
  const render = () => {
    const cat = CHECKER.find((c) => c.id === state.cat);
    const total = cat ? 1 + Math.max(cat.questions.length, 1) : null;
    const step = state.answers.length + (cat ? 2 : 1);
    stepLabel.textContent = total ? `Step ${step} of ${total}` : 'Step 1';
    bar.style.width = total ? `${((step - 1) / total) * 100}%` : '0%';
    let node;
    if (!cat) {
      node = fieldset("What's the problem?", CHECKER.map((c) => button(c.label, { cat: c.id })));
    } else if (cat.id === 'other') {
      const wrap = document.createElement('div');
      wrap.className = 'quiz__other';
      wrap.innerHTML = '<label for="quiz-text">Describe it in your own words</label><textarea id="quiz-text" rows="3" maxlength="300" placeholder="e.g. a smell of petrol after a long drive"></textarea>';
      node = fieldset('Something else', [wrap, button('See what to book', { done: '1' })], true);
    } else {
      const q = cat.questions[state.answers.length];
      node = fieldset(q.q, q.a.map(([text], i) => button(text, { answer: String(i) })), true);
    }
    stage.replaceChildren(node);
    (node.querySelector('button, textarea') || node).focus();
  };
  const reset = () => {
    state = { cat: null, answers: [] };
    result.hidden = true;
    stepLabel.hidden = false;
    render();
  };
  const finish = (text = '') => {
    const cat = CHECKER.find((c) => c.id === state.cat);
    const picks = state.answers.map((i, n) => cat.questions[n].a[i]);
    const area = picks.reduce((a, [, o]) => o.area || a, 'unknown');
    const stop = picks.some(([, o]) => o.stop);
    const collect = stop || picks.some(([, o]) => o.collect);
    const c = AREAS[area];
    const level = stop ? 'stop' : c.level;
    const urgency = $('#quiz-urgency');
    urgency.className = `quiz__urgency ${URGENCY[level][1]}`.trim();
    urgency.textContent = URGENCY[level][0];
    const safety = $('#quiz-safety');
    // Free text can't be judged, so that path always carries the basic safety advice
    safety.hidden = !collect && cat.id !== 'other';
    safety.textContent = cat.id === 'other' && !collect
      ? "If you can smell fuel or burning, see smoke, or the car feels unsafe to drive, don't drive it: call 01632 960229."
      : stop
      ? 'Please don\'t drive the car until it has been checked. Call 01632 960229 and we\'ll arrange to collect it (free within 5 miles), or call your breakdown service if you\'re on the road.'
      : 'If it won\'t go, we can collect it for free within 5 miles. Tick "collect my car" when you book.';
    $('#quiz-cause').textContent = c.cause;
    $('#quiz-why').textContent = c.why;
    $('#quiz-price').textContent = c.price;
    // The booking form opens with the service, the symptoms and (if needed) collection already filled in
    const notes = [`Symptom checker: ${cat.label}`, ...state.answers.map((i, n) => `${cat.questions[n].q} ${cat.questions[n].a[i][0]}`), text.trim()].filter(Boolean).join(' · ');
    const query = new URLSearchParams({ service: c.book, from: 'checker' });
    if (collect) query.set('collect', '1');
    try { sessionStorage.setItem('tt-notes', notes); } catch (e) { /* storage blocked: the notes just don't carry over */ }
    $('#quiz-book').href = `book?${query}`;
    stage.replaceChildren();
    stepLabel.hidden = true;
    bar.style.width = '100%';
    result.hidden = false;
    result.focus();
  };
  stage.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.back) {
      if (state.answers.length) state.answers.pop(); else state.cat = null;
      render();
      return;
    }
    if (b.dataset.cat) state.cat = b.dataset.cat;
    else if (b.dataset.done) return finish($('#quiz-text').value);
    else state.answers.push(Number(b.dataset.answer));
    const cat = CHECKER.find((c) => c.id === state.cat);
    if (cat.id !== 'other' && state.answers.length === cat.questions.length) finish();
    else render();
  });
  $('#quiz-restart').addEventListener('click', reset);
  reset();
  // render() moves focus; on page load that would scroll to the checker, so drop it
  document.activeElement?.blur();
}

// ---------- MOT: the first day to renew without losing time (motRenewal is in logic.js) ----------
const motDate = $('#mot-date');
if (motDate) {
  const longDate = (key) => new Date(`${key}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const START = [$('#mot-when').textContent, $('#mot-text').textContent];
  const showRenewal = () => {
    const runsOut = motDate.value;
    let text = START;
    // A date input is empty until the date is complete, and half-typed years like 0002 are ignored
    if (runsOut >= '2000') {
      const { from, state } = motRenewal(runsOut);
      text = {
        expired: ['It has run out', "You can't drive the car now, except to a booked MOT or to a repair. Book the test first, or tick \"collect my car\" and we'll fetch it."],
        now: ['Renew it now', `Any day up to ${longDate(runsOut)} is fine, and next year's date won't get earlier.`],
        later: [`From ${longDate(from)}`, `Test it between then and ${longDate(runsOut)}, and next year's date won't get earlier. You can go sooner, but the new year then starts on the test day.`],
      }[state];
    }
    [$('#mot-when').textContent, $('#mot-text').textContent] = text;
  };
  motDate.addEventListener('input', showRenewal);
  showRenewal(); // the browser may restore a date on reload
}
