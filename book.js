// The booking page: a five-step form, saved in this browser only.
// ---------- Booking form ----------
const form = $('#book-form');
if (form) {
  const serviceSelect = $('#f-service');
  const SERVICE_PRICES = { check: 'Free check', mot: '£54.85, the same for every car', basic: 149, full: 249, major: 399, brakes: 120, tyres: 65, diagnostics: '£60, refunded if we fix it', suspension: 90, bodywork: 'Free estimate' };
  const PRICE_UNITS = { brakes: ' per axle', tyres: ' per tyre' };
  const daysEl = $('#days');
  const slotsEl = $('#slots');

  // A service chosen on another page arrives as ?service=major
  const params = new URLSearchParams(location.search);
  if (SERVICE_NAMES[params.get('service')]) serviceSelect.value = params.get('service');
  // The symptom checker and the price estimator hand their answers over, so they don't have to go in the address
  if (['checker', 'estimator'].includes(params.get('from'))) {
    try { $('#f-notes').value = (sessionStorage.getItem('tt-notes') || '').slice(0, 500); } catch (e) { /* storage blocked */ }
  }
  if (params.get('collect') === '1') $('#f-collect').checked = true;

  // The car you type picks its size group (and so the price): checkCar and the car list are in cars.js
  const SIZE_LABELS = { small: 'Small car', family: 'Family car', large: 'SUV or van' };

  // The rest of the booking opens once the car is recognised, or described when only its make is
  const carInput = $('#f-car');
  const carHint = $('#f-car-hint');
  let carSize = '';
  // A car described in the pop-up: { key, size, fuel, year }; it counts while the typed car stays the same
  let customCar = {};
  const described = () => checkCar(carInput.value).unknown && norm(carInput.value) === customCar.key;
  const refreshCar = () => {
    carSize = checkCar(carInput.value).size || (described() ? customCar.size : '');
    carHint.textContent = carSize ? `Priced as: ${SIZE_LABELS[carSize]}` : '';
    if (carSize) setError(carInput, ''); // an accepted car clears any earlier complaint
    updateSummary();
  };
  form.addEventListener('input', refreshCar);
  form.addEventListener('change', refreshCar);
  // Leaving the field (or pressing Enter) counts as a try: show what's wrong, or ask about a model we can't find
  // An unknown model gets a note with a button for the pop-up, rather than a window jumping open
  const carUnknown = $('#car-unknown');
  carInput.addEventListener('change', () => {
    const { error, unknown, make } = checkCar(carInput.value);
    if (make) carInput.value = `${make} ${carInput.value.trim()}`;
    if (error) setError(carInput, error);
    carUnknown.hidden = !(unknown && !described());
  });
  $('#car-describe').addEventListener('click', () => openCarDialog());

  // Pop-up for a car we can't find: body type (sets the price group), fuel and year, all required
  const carDialog = $('#car-dialog');
  const carForm = $('#car-form');
  const carFormError = $('#car-form-error');
  const openCarDialog = () => {
    carForm.reset();
    carFormError.textContent = '';
    $('#car-name').textContent = carInput.value.trim();
    carDialog.showModal();
  };
  carForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const { body, fuel, year } = carForm.elements;
    const missing = !body.value ? 'Pick the body type closest to your car.'
      : !fuel.value ? 'Choose the fuel your car uses.'
        : !(year.value >= 1950 && year.value <= new Date().getFullYear() + 1) ? 'Enter the year your car was made, e.g. 2019.' : '';
    if (missing) {
      carFormError.textContent = missing;
      return;
    }
    customCar = { key: norm(carInput.value), size: body.value, fuel: fuel.value, year: year.value };
    carDialog.close();
    carUnknown.hidden = true;
    refreshCar();
    if (step === 0) goNext();
  });
  carForm.addEventListener('input', () => { carFormError.textContent = ''; });
  $('#car-change').addEventListener('click', () => carDialog.close());
  carDialog.addEventListener('click', (e) => { if (e.target === carDialog) carDialog.close(); });

  // Suggestions as you type: an exact model first, then popular cars (CAR_POPULAR), then the rest in list order
  const popular = CAR_POPULAR.map(norm);
  const ALL_CARS = CARS.flatMap((c) => c.models.map((m) => {
    const name = `${c.make} ${m.name}`;
    const rank = popular.indexOf(norm(name));
    return { name, full: norm(name), model: m.key, size: m.size, words: [...c.keys, m.key].join(' ').split(' '), rank: rank === -1 ? popular.length : rank };
  })).sort((a, b) => a.rank - b.rank);
  // Every typed word must start a different word of the car, so "ford fo" finds Focus but not every Ford
  const matches = (words, tokens) => {
    const left = [...words];
    return tokens.every((t) => {
      const i = left.findIndex((w) => w.startsWith(t));
      return i !== -1 && left.splice(i, 1);
    });
  };
  const suggest = (raw) => {
    const q = norm(raw);
    if (!q) return [];
    const hits = ALL_CARS.filter((c) => matches(c.words, q.split(' ')));
    const exact = (c) => c.full === q || c.model === q;
    return [...hits.filter(exact), ...hits.filter((c) => !exact(c))].slice(0, 8);
  };
  const carList = $('#car-list');
  let shown = [];
  let active = -1;
  const setActive = (i) => {
    active = i;
    $$('li', carList).forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
    if (i === -1) carInput.removeAttribute('aria-activedescendant');
    else {
      carInput.setAttribute('aria-activedescendant', `car-opt-${i}`);
      $(`#car-opt-${i}`).scrollIntoView({ block: 'nearest' });
    }
  };
  const showList = (items) => {
    shown = items;
    // Closing keeps the old names in place, so the list fades out whole instead of collapsing first
    if (!items.length) {
      carList.hidden = true;
      carInput.setAttribute('aria-expanded', 'false');
      setActive(-1);
      return;
    }
    carList.replaceChildren(...items.map((c, i) => {
      const li = document.createElement('li');
      li.id = `car-opt-${i}`;
      li.setAttribute('role', 'option');
      li.textContent = c.name;
      const size = document.createElement('small');
      size.textContent = SIZE_LABELS[c.size];
      li.append(size);
      // mousedown, not click: the input must not lose focus (and close the list) first
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        pickCar(c.name);
      });
      return li;
    }));
    carList.hidden = !items.length;
    carInput.setAttribute('aria-expanded', String(items.length > 0));
    setActive(-1);
  };
  const pickCar = (name) => {
    carInput.value = name;
    carInput.dispatchEvent(new Event('input', { bubbles: true }));
    carInput.dispatchEvent(new Event('change', { bubbles: true }));
    showList([]);
  };
  carInput.addEventListener('input', () => {
    carUnknown.hidden = true; // back to typing: the note waits for the next try
    const items = suggest(carInput.value);
    // Nothing to offer when they've already typed the one match in full
    showList(items.length === 1 && items[0].full === norm(carInput.value) ? [] : items);
  });
  carInput.addEventListener('keydown', (e) => {
    const n = shown.length;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n) {
      e.preventDefault();
      setActive(e.key === 'ArrowDown' ? (active + 1) % n : (active <= 0 ? n : active) - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active !== -1) pickCar(shown[active].name);
      else {
        showList([]);
        carInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } else if (e.key === 'Escape') showList([]);
  });
  carInput.addEventListener('blur', () => showList([]));
  // Phones: lift the field to the top so the suggestions aren't hidden behind the keyboard
  carInput.addEventListener('focus', () => {
    if (matchMedia('(max-width: 640px)').matches) setTimeout(() => carInput.scrollIntoView({ block: 'start', behavior: 'smooth' }), 300);
  });
  // Unknown models are saved with what the customer told us about them
  const carLabel = () => {
    const name = carInput.value.trim();
    return described() ? `${name} (${customCar.fuel.toLowerCase()}, ${customCar.year})` : name;
  };

  const updateSummary = () => {
    const service = serviceSelect.value;
    $('#sum-service').textContent = carSize ? `${SERVICE_NAMES[service]} · ${SIZE_LABELS[carSize]}` : SERVICE_NAMES[service];
    $('#sum-when').textContent = picked.day
      ? `${picked.day.toLocaleDateString('en-GB', { weekday: 'long', month: 'short', day: 'numeric' })}${picked.slot ? `, drop off at ${hhmm(picked.slot)}` : ', pick a time'}`
      : 'Pick a day and time';
    const price = SERVICE_PRICES[service];
    $('#sum-price').textContent = typeof price === 'number' ? `From £${sizedPrice(price, carSize || 'small')}${PRICE_UNITS[service] || ''}` : price;
  };
  serviceSelect.addEventListener('change', updateSummary);
  // Bodywork is quoted from a photo. This demo has no server, so the photo stays on the visitor's device.
  const showPhotoField = () => { $('#photo-field').hidden = serviceSelect.value !== 'bodywork'; };
  serviceSelect.addEventListener('change', showPhotoField);
  showPhotoField();

  // The next 12 days we are open; today drops off once its last slot has passed
  const openDays = () => {
    const days = [];
    const d = garageNow();
    d.setHours(0, 0, 0, 0);
    const today = garageNow().toDateString();
    while (days.length < 12) {
      const hours = hoursOn(d);
      if (hours && !(d.toDateString() === today && nowMinutes() > hours[1] - 120)) days.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return days;
  };
  const slotsFor = (date) => {
    const [open, close] = hoursOn(date);
    const rand = seeded(hashString(date.toDateString()));
    const isToday = date.toDateString() === garageNow().toDateString();
    // Slots you booked yourself are taken too; cancelling frees them again
    const yours = loadBookings().filter((b) => b.day === dateKey(date)).map((b) => b.slot);
    const isPast = dateKey(date) < dateKey(garageNow());
    const list = [];
    for (let m = open + 30; m <= close - 90; m += 60) list.push({ m, taken: rand() < 0.38 || isPast || (isToday && m <= nowMinutes() + 30) || yours.includes(m) });
    return list;
  };
  // A time can go while the page is open: it passes, or it's booked in another tab
  const isGone = ({ day, slot }) => slotsFor(day).find(({ m }) => m === slot).taken;
  const GONE = 'That time is no longer free. Please pick another.';
  // The day and time buttons, used by the form and by "Change time" on a booking.
  // picked holds the choice; onChange runs after every change to it.
  const makePicker = (daysEl, slotsEl, errorEl, onChange) => {
    const picked = { day: null, slot: null };
    const choose = (container, button) => {
      $$('[role="radio"]', container).forEach((b) => {
        const on = b === button;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
    };
    const renderSlots = () => {
      picked.slot = null;
      slotsEl.replaceChildren(...slotsFor(picked.day).map(({ m, taken }) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slot';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', 'false');
        b.tabIndex = -1;
        b.textContent = hhmm(m);
        b.disabled = taken;
        if (taken) b.setAttribute('aria-label', `${hhmm(m)}, taken`);
        b.addEventListener('click', () => {
          picked.slot = m;
          choose(slotsEl, b);
          errorEl.textContent = '';
          onChange();
        });
        return b;
      }));
      const first = $('.slot:not(:disabled)', slotsEl);
      if (first) first.tabIndex = 0;
      errorEl.textContent = first ? '' : 'No times left on this day. Please pick another.';
      onChange();
    };
    const renderDays = () => {
      const days = openDays();
      const today = garageNow().toDateString();
      daysEl.replaceChildren(...days.map((date, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'day';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(i === 0));
        b.tabIndex = i === 0 ? 0 : -1;
        b.innerHTML = `<small>${date.toDateString() === today ? 'Today' : date.toLocaleDateString('en-GB', { weekday: 'short' })}</small><strong>${date.getDate()}</strong>`;
        b.setAttribute('aria-label', date.toLocaleDateString('en-GB', { weekday: 'long', month: 'long', day: 'numeric' }));
        b.addEventListener('click', () => {
          picked.day = date;
          choose(daysEl, b);
          renderSlots();
        });
        return b;
      }));
      picked.day = days[0];
      renderSlots();
    };
    // Arrow keys move between options in the day and time pickers
    [daysEl, slotsEl].forEach((group) => group.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!dir) return;
      const options = $$('[role="radio"]:not(:disabled)', group);
      const i = options.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      const next = options[(i + dir + options.length) % options.length];
      next.focus();
      next.click();
    }));
    return { picked, renderDays, renderSlots };
  };
  const { picked, renderDays, renderSlots } = makePicker(daysEl, slotsEl, $('#f-slot-error'), () => updateSummary());

  const ERRORS = { name: 'f-name-error', contact: 'f-contact-error', phone: 'f-phone-error', car: 'f-car-error' };
  const setError = (input, message) => {
    const id = ERRORS[input.name];
    $(`#${id}`).textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
    if (message) input.setAttribute('aria-describedby', id);
    else input.removeAttribute('aria-describedby');
    return !message;
  };
  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true' && ERRORS[e.target.name]) setError(e.target, '');
  });
  // Email gets the confirmation, the mobile gets the quote by text
  const contactOk = (v) => /^\S+@\S+\.\S+$/.test(v.trim());
  const phoneOk = (v) => /^[\d\s()+-]+$/.test(v.trim()) && v.replace(/\D/g, '').length >= 7;
  // ---------- Steps: one part at a time; Back keeps everything typed ----------
  const steps = $$('.bstep', form);
  const marks = $$('#book-progress li');
  let step = 0;
  const focusFirst = (el) => el && el.focus();
  // Each check shows its own error and returns whether the step can move on
  const CHECKS = [
    () => {
      const ok = setError(form.elements.car, carSize ? '' : checkCar(carInput.value).error || 'Tell us a bit more about your car first (use the button above).');
      if (!ok) focusFirst(carInput);
      return ok;
    },
    () => true,
    () => {
      const error = $('#f-slot-error');
      const ok = Boolean(picked.slot) && !isGone(picked);
      if (ok) error.textContent = '';
      else if (picked.slot) {
        renderDays();
        error.textContent = GONE;
      } else error.textContent ||= 'Pick a drop-off time.';
      if (!ok) focusFirst($('.slot:not(:disabled)', slotsEl) || $('.day', daysEl));
      return ok;
    },
    () => {
      const { name, contact, phone } = form.elements;
      const checks = [
        [name, setError(name, name.value.trim().length < 2 ? 'Please tell us your name.' : '')],
        [contact, setError(contact, contactOk(contact.value) ? '' : 'Enter an email like you@example.com.')],
        [phone, setError(phone, phoneOk(phone.value) ? '' : 'Enter a mobile number, so we can text you the quote.')],
      ];
      const bad = checks.find(([, ok]) => !ok);
      if (bad) focusFirst(bad[0]);
      return !bad;
    },
  ];
  const renderReview = () => {
    const { name, contact, phone, plate, notes, collect, photo } = form.elements;
    const when = picked.day ? `${picked.day.toLocaleDateString('en-GB', { weekday: 'long', month: 'long', day: 'numeric' })}, ${hhmm(picked.slot)}` : '—';
    const rows = [
      ['Car', `${carLabel()}${plate.value.trim() ? ` · ${plate.value.trim().toUpperCase()}` : ''}`, 0],
      ['Service', SERVICE_NAMES[serviceSelect.value], 1],
      ['Problem', notes.value.trim() || 'Nothing added', 1],
      ...(serviceSelect.value === 'bodywork' && photo.files[0] ? [['Photo', photo.files[0].name, 1]] : []),
      ['Drop-off', `${when}${collect.checked ? ' · we collect it' : ''}`, 2],
      ['Contact', `${name.value.trim()} · ${phone.value.trim()} · ${contact.value.trim()}`, 3],
    ];
    $('#review-list').replaceChildren(...rows.map(([label, value, to]) => {
      const row = document.createElement('div');
      row.innerHTML = '<dt></dt><dd><span></span><button type="button" class="link"></button></dd>';
      $('dt', row).textContent = label;
      $('span', row).textContent = value;
      const edit = $('button', row);
      edit.textContent = 'Edit';
      edit.dataset.go = String(to);
      edit.setAttribute('aria-label', `Edit ${label.toLowerCase()}`);
      return row;
    }));
    const price = $('#sum-price').textContent;
    const start = typeof SERVICE_PRICES[serviceSelect.value] === 'number' ? ` That's the starting price for a ${SIZE_LABELS[carSize] ? SIZE_LABELS[carSize].toLowerCase() : 'car'}.` : '';
    $('#review-price').textContent = serviceSelect.value === 'mot'
      ? `${price}. If it fails, we text you what is wrong and a fixed price to repair it. You decide who does the work.`
      : `${price}.${start} The final price depends on what the free check finds and the parts you choose, and you get a fixed quote by text before any work starts.`;
  };
  // "Edit" on the review changes one step, and Next then goes straight back to the review
  let editing = false;
  const goNext = () => showStep(editing ? steps.length - 1 : step + 1);
  const showStep = (n, focus = true) => {
    step = n;
    if (n === steps.length - 1) editing = false;
    steps.forEach((s, i) => { s.hidden = i !== n; });
    marks.forEach((li, i) => {
      li.classList.toggle('is-done', i < n);
      if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (n === steps.length - 1) renderReview();
    if (focus) {
      const title = $('.bstep__title', steps[n]);
      title.focus();
      title.scrollIntoView({ block: 'nearest' });
    }
  };
  form.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (!go) return;
    if (go.dataset.go === 'back') showStep(step - 1);
    else if (go.dataset.go === 'next') { if (CHECKS[step]()) goNext(); }
    else {
      editing = true;
      showStep(Number(go.dataset.go));
    }
  });

  const renderBookings = () => {
    const list = loadBookings().sort((a, b) => a.day.localeCompare(b.day) || a.slot - b.slot);
    $('#my-bookings').hidden = list.length === 0;
    $('#bookings-list').replaceChildren(...list.map((b) => {
      const li = document.createElement('li');
      li.className = 'booking';
      const when = new Date(`${b.day}T00:00`).toLocaleDateString('en-GB', { weekday: 'long', month: 'long', day: 'numeric' });
      li.innerHTML = '<div><p class="booking__ref"></p><p class="booking__what"></p><p class="booking__when"></p></div><div class="booking__actions"><button class="btn btn--line" type="button" data-do="move">Change time</button><button class="btn btn--line" type="button" data-do="cancel">Cancel booking</button></div>';
      $('.booking__ref', li).textContent = b.ref;
      $('.booking__what', li).textContent = `${b.car} · ${SERVICE_NAMES[b.service]}`;
      $('.booking__when', li).textContent = `${when}, drop off at ${hhmm(b.slot)}`;
      $('[data-do="move"]', li).addEventListener('click', () => openMove(b, when));
      $('[data-do="cancel"]', li).addEventListener('click', () => openCancel(b, when));
      $$('button', li).forEach((button) => button.setAttribute('aria-label', `${button.textContent}, ${b.ref}`));
      return li;
    }));
  };

  const setCalendar = (link, b) => {
    URL.revokeObjectURL(link.href);
    link.href = URL.createObjectURL(new Blob([bookingCalendar(b)], { type: 'text/calendar' }));
  };

  // Change time dialog: the same picker as the form. The job number and everything else stay as they were.
  const moveDialog = $('#move-dialog');
  const moveForm = $('#move-form');
  const moveError = $('#move-error');
  const mover = makePicker($('#move-days'), $('#move-slots'), moveError, () => {});
  let moving = null;
  const openMove = (b, when) => {
    moving = b;
    $('#move-title').textContent = `Change ${b.ref}`;
    $('#move-what').textContent = `Now: ${when}, drop off at ${hhmm(b.slot)}.`;
    mover.renderDays();
    moveForm.hidden = false;
    $('#move-done').hidden = true;
    moveDialog.showModal();
  };
  moveForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const { day, slot } = mover.picked;
    if (!slot) {
      moveError.textContent = 'Pick a new drop-off time.';
      focusFirst($('.slot:not(:disabled)', moveForm) || $('.day', moveForm));
      return;
    }
    if (isGone(mover.picked)) {
      mover.renderDays();
      moveError.textContent = GONE;
      focusFirst($('.slot:not(:disabled)', moveForm) || $('.day', moveForm));
      return;
    }
    const moved = { ...moving, day: dateKey(day), slot };
    // Cancelled in another tab meanwhile: there is nothing left to move
    if (!loadBookings().some((b) => b.ref === moved.ref)) {
      moveError.textContent = 'This booking was cancelled. Please make a new one.';
      return;
    }
    saveBookings(loadBookings().map((b) => (b.ref === moved.ref ? moved : b)));
    renderBookings();
    renderSlots(); // the old time is free again, the new one is taken
    const when = `${day.toLocaleDateString('en-GB', { weekday: 'long', month: 'long', day: 'numeric' })}, drop off at ${hhmm(slot)}`;
    $('#move-result').textContent = `${moved.ref} is now on ${when}. Your job number stays the same.`;
    setCalendar($('#move-calendar'), moved);
    if (!$('#success').hidden && $('#success-ref').textContent === moved.ref) {
      $('#success-text').textContent = `Your ${moved.car} is now booked in for ${when}.`;
      setCalendar($('#add-calendar'), moved);
    }
    moveForm.hidden = true;
    $('#move-done').hidden = false;
    $('#move-done').focus();
  });
  $('#move-keep').addEventListener('click', () => moveDialog.close());
  $('#move-close').addEventListener('click', () => moveDialog.close());
  moveDialog.addEventListener('click', (e) => { if (e.target === moveDialog) moveDialog.close(); });

  // Cancel dialog: ask why, remove the booking, then say thanks
  const cancelDialog = $('#cancel-dialog');
  const cancelForm = $('#cancel-form');
  const reason = $('#f-reason');
  let cancelling = null;
  const openCancel = (b, when) => {
    cancelling = b;
    $('#cancel-title').textContent = `Cancel ${b.ref}?`;
    $('#cancel-what').textContent = `${b.car} · ${SERVICE_NAMES[b.service]} · ${when}, ${hhmm(b.slot)}`;
    cancelForm.reset();
    cancelForm.hidden = false;
    $('#cancel-done').hidden = true;
    cancelDialog.showModal();
  };
  cancelForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // ponytail: the reason is not stored or sent, there is no backend yet
    saveBookings(loadBookings().filter((x) => x.ref !== cancelling.ref));
    renderBookings();
    // The "You're booked in" panel must not keep showing a booking that no longer exists
    if (!$('#success').hidden && $('#success-ref').textContent === cancelling.ref) $('#reset-form').click();
    else renderSlots(); // the freed slot shows as available again
    $('#cancel-thanks').textContent = `${cancelling.ref} is cancelled and the slot is free again.${reason.value.trim() ? ' Thanks for telling us why, it helps us get better.' : ''}`;
    cancelForm.hidden = true;
    $('#cancel-done').hidden = false;
    $('#cancel-done').focus();
  });
  $('#cancel-keep').addEventListener('click', () => cancelDialog.close());
  $('#cancel-close').addEventListener('click', () => cancelDialog.close());
  $('#cancel-rebook').addEventListener('click', () => cancelDialog.close());
  cancelDialog.addEventListener('click', (e) => { if (e.target === cancelDialog) cancelDialog.close(); });

  const success = $('#success');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (step < steps.length - 1) { if (CHECKS[step]()) goNext(); return; }
    const bad = CHECKS.findIndex((check) => !check());
    if (bad >= 0) { showStep(bad, false); CHECKS[bad](); return; }
    const taken = new Set(['TT-4821', ...loadBookings().map((b) => b.ref)]);
    let ref;
    do ref = `TT-${1000 + Math.floor(Math.random() * 9000)}`; while (taken.has(ref));
    const first = form.elements.name.value.trim().split(/\s+/)[0];
    const day = picked.day.toLocaleDateString('en-GB', { weekday: 'long', month: 'long', day: 'numeric' });
    const collect = form.elements.collect.checked ? 'We will be in touch to arrange the pick-up.' : `Drop the keys at the desk at ${hhmm(picked.slot)}.`;
    $('#success-text').textContent = `Thanks, ${first}. Your ${carLabel()} is booked in for ${day}. ${collect} This is a demo, so the booking is saved in this browser only: no garage receives it and nothing is sent to ${form.elements.contact.value.trim()} or ${form.elements.phone.value.trim()}.`;
    $('#success-ref').textContent = ref;
    $('a', success).href = `workshop?job=${ref}#tracker`;
    const booking = { ref, service: serviceSelect.value, car: carLabel(), slot: picked.slot, day: dateKey(picked.day) };
    setCalendar($('#add-calendar'), booking);
    saveBookings([...loadBookings(), booking]);
    renderBookings();
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
  $('#reset-form').addEventListener('click', () => {
    form.reset();
    showPhotoField();
    customCar = {};
    carUnknown.hidden = true;
    refreshCar();
    renderDays();
    success.hidden = true;
    form.hidden = false;
    editing = false;
    showStep(0);
  });
  // ---------- An unfinished booking survives a refresh or a look at another page, in this tab only ----------
  const DRAFT = 'tt-draft';
  const FIELDS = ['car', 'plate', 'service', 'notes', 'name', 'contact', 'phone'];
  addEventListener('pagehide', () => {
    const { elements } = form;
    const draft = { search: location.search, step, customCar, slot: picked.slot, day: dateKey(picked.day), collect: elements.collect.checked, fields: FIELDS.map((n) => elements[n].value) };
    try {
      if (form.hidden) sessionStorage.removeItem(DRAFT); // booked, so nothing is unfinished
      else sessionStorage.setItem(DRAFT, JSON.stringify(draft));
    } catch (e) { /* storage blocked: the form just starts empty */ }
  });
  const restoreDraft = () => {
    let draft = null;
    try { draft = JSON.parse(sessionStorage.getItem(DRAFT)); } catch (e) { /* storage blocked */ }
    if (!draft) return;
    // Arriving through a new link, what the link chose wins over the draft
    const samePage = draft.search === location.search;
    FIELDS.forEach((n, i) => {
      if (samePage || !((n === 'service' && params.has('service')) || (n === 'notes' && params.has('from')))) form.elements[n].value = draft.fields[i];
    });
    if (samePage || !params.has('collect')) form.elements.collect.checked = draft.collect;
    customCar = draft.customCar;
    showPhotoField();
    refreshCar();
    const day = openDays().findIndex((d) => dateKey(d) === draft.day);
    if (day !== -1) {
      daysEl.children[day].click();
      // The time may have been taken or passed since
      if (draft.slot) $$('.slot:not(:disabled)', slotsEl).find((b) => b.textContent === hhmm(draft.slot))?.click();
    }
    if (samePage && carSize) showStep(Math.min(draft.step, picked.slot ? 4 : 2), false);
  };
  renderDays();
  renderBookings();
  restoreDraft();
  refreshCar(); // the browser may restore a typed car on reload
}

