// The Prices page: the car size switch, the estimator, and the wide table.
// ---------- Prices: car size scales servicing and job prices ----------
const sizeButtons = $$('[data-size]');
if (sizeButtons.length) {
  let size = 'small';
  const setSize = (next, focus = false) => {
    size = next;
    sizeButtons.forEach((b) => {
      const on = b.dataset.size === size;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $$('[data-base]').forEach((el) => { el.textContent = `£${sizedPrice(Number(el.dataset.base), size)}`; });
  };
  sizeButtons.forEach((b, i) => {
    b.addEventListener('click', () => setSize(b.dataset.size));
    b.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      setSize(sizeButtons[(i + dir + sizeButtons.length) % sizeButtons.length].dataset.size, true);
    });
  });
}

// ---------- Price estimator (Prices page): published prices only, scaled like the rest of the page ----------
const estimator = $('#estimator');
if (estimator) {
  // base: the printed small-car price; qty: [label, options] when the job is priced per item
  const EST = [
    { id: 'basic', name: 'Basic service', base: 149, time: '1–2 hours', book: 'basic', covers: 'Oil and filter, key safety checks, service book stamped.' },
    { id: 'full', name: 'Full service', base: 249, time: '2–3 hours', book: 'full', covers: 'Everything in Basic, plus air and cabin filters and a fuller inspection.' },
    { id: 'major', name: 'Major service', base: 399, time: '3 hours', book: 'major', covers: 'Everything in Full, plus the parts due at longer intervals.' },
    { id: 'pads', name: 'Brake pads (per axle)', base: 120, time: '1 hour per axle', book: 'brakes', qty: ['Axles', [1, 2]], covers: 'New pads, calipers cleaned and greased, road test.' },
    { id: 'discs', name: 'Brake pads and discs (per axle)', base: 240, time: '1.5 hours per axle', book: 'brakes', qty: ['Axles', [1, 2]], covers: 'New pads and discs, fluid tested, road test.' },
    { id: 'tyre', name: 'Tyre fitted and balanced', base: 65, time: '20 minutes per tyre', book: 'tyres', qty: ['Tyres', [1, 2, 3, 4]], covers: 'Fitting, balancing, new valve, old tyre recycled.' },
    { id: 'align', name: 'Four-wheel alignment', base: 79, time: '45 minutes', book: 'tyres', covers: 'All four wheels set to the manufacturer\'s figures.' },
    { id: 'battery', name: 'Battery fitted', base: 135, time: '30 minutes', book: 'check', covers: 'Battery tested first; new battery fitted and charging checked.' },
    { id: 'aircon', name: 'Air-con regas', base: 89, time: '45 minutes', book: 'check', covers: 'System tested, refilled and checked for leaks.' },
    { id: 'clutch', name: 'Clutch replacement', base: 690, time: '1 day', book: 'check', covers: 'Clutch kit replaced and adjusted, road test.' },
    { id: 'body', name: 'Bodywork or paint', base: null, time: '1–3 days', book: 'bodywork', covers: 'Dents, scratches, bumpers and panels, colour-matched.' },
  ];
  const FACTORS = 'Car size and engine · genuine or quality-matched parts · anything extra the free check finds (we ask before doing it)';
  const job = $('#est-job');
  const qty = $('#est-qty');
  job.replaceChildren(...EST.map((e) => Object.assign(document.createElement('option'), { value: e.id, textContent: e.name })));
  const update = () => {
    const e = EST.find((x) => x.id === job.value);
    const size = estimator.elements['est-size'].value;
    const qtyField = $('#est-qty-field');
    qtyField.hidden = !e.qty;
    if (e.qty && qty.dataset.for !== e.id) {
      qty.dataset.for = e.id;
      $('#est-qty-label').textContent = e.qty[0];
      qty.replaceChildren(...e.qty[1].map((n) => Object.assign(document.createElement('option'), { value: n, textContent: n })));
    }
    const n = e.qty ? Number(qty.value) : 1;
    $('#est-price').textContent = e.base === null ? 'Free estimate' : `From £${sizedPrice(e.base, size) * n}`;
    $('#est-meta').textContent = e.base === null ? `Usually ${e.time} · we quote from a photo or a visit` : `About ${e.time}${n > 1 ? ` · ${n} × £${sizedPrice(e.base, size)}` : ''}`;
    $('#est-covers').textContent = e.covers;
    $('#est-factors').textContent = FACTORS;
    $('#est-book').href = `${bookUrl(e.book)}&from=estimator`;
    $('#est-book').textContent = e.base === null ? 'Ask for a free estimate' : 'Book this';
  };
  // The booking form's service list is shorter than this one, so the exact job goes along as a note
  $('#est-book').addEventListener('click', () => {
    const e = EST.find((x) => x.id === job.value);
    const notes = `From the price estimator: ${e.name}${e.qty ? `, ${qty.value} ${(qty.value === '1' ? e.qty[0].slice(0, -1) : e.qty[0]).toLowerCase()}` : ''}. ${$('#est-price').textContent}.`;
    try { sessionStorage.setItem('tt-notes', notes); } catch (err) { /* storage blocked: the note just doesn't carry over */ }
  });
  estimator.addEventListener('change', update);
  estimator.addEventListener('submit', (e) => e.preventDefault());
  update();
}

// ---------- Wide tables: hint fades once scrolled to the end ----------
const tableWrap = $('#jobs-table');
if (tableWrap) {
  const markEnd = () => tableWrap.classList.toggle('is-end', tableWrap.scrollLeft + tableWrap.clientWidth >= tableWrap.scrollWidth - 4);
  tableWrap.addEventListener('scroll', markEnd, { passive: true });
  window.addEventListener('resize', markEnd);
  markEnd();
}
