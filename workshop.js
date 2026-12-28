// The Workshop page: the repair tracker. The board itself is in script.js, because the home page shows it too.
// ---------- Repair tracker by job number ----------
const trackForm = $('#track-form');
if (trackForm) {
  const TRACK_STEPS = ['Booked in', 'Checked', 'Quote sent', 'Approved', 'Repairing', 'Ready'];
  const DEMO_JOB = 'TT-4821';
  const trackInput = $('#track-input');
  const trackError = $('#track-error');
  const showTrack = (raw) => {
    const match = raw.trim().toUpperCase().match(/^TT-?(\d{4})$/);
    if (!match) {
      trackError.textContent = 'Job numbers look like TT-1234. You will find yours on your booking confirmation.';
      trackInput.setAttribute('aria-invalid', 'true');
      $('#track-result').hidden = true;
      return;
    }
    const ref = `TT-${match[1]}`;
    trackInput.value = ref;
    // Your own bookings come first; TT-4821 stays as the sample job; anything else (cancelled included) isn't found
    const booking = loadBookings().find((b) => b.ref === ref);
    if (!booking && ref !== DEMO_JOB) {
      trackError.textContent = `We can't find ${ref}. Check the number on your booking confirmation. Cancelled bookings no longer show here.`;
      trackInput.setAttribute('aria-invalid', 'true');
      $('#track-result').hidden = true;
      return;
    }
    trackError.textContent = '';
    trackInput.removeAttribute('aria-invalid');
    const n = Number(match[1]);
    const stage = booking ? 0 : n % TRACK_STEPS.length;
    const job = booking ? [booking.car, SERVICE_NAMES[booking.service]] : JOBS[Math.floor(seeded(n)() * JOBS.length)];
    $('#track-car').textContent = `${ref} · ${job[0]} · ${job[1]}`;
    $('#track-steps').replaceChildren(...TRACK_STEPS.map((label, i) => {
      const li = document.createElement('li');
      li.textContent = label;
      if (i < stage) li.className = 'is-done';
      if (i === stage) {
        li.className = 'is-current';
        li.setAttribute('aria-current', 'step');
      }
      return li;
    }));
    const hours = hoursOn(garageNow());
    const dropOff = booking && new Date(`${booking.day}T00:00`).toLocaleDateString('en-GB', { weekday: 'long', month: 'long', day: 'numeric' });
    $('#track-eta').textContent = booking ? `Drop off on ${dropOff} at ${hhmm(booking.slot)}. ${booking.service === 'mot' ? "We'll text you the result, usually within an hour." : "We'll text you the quote once the free check is done."}`
      : stage === 5 ? 'Your car is ready. Collect it any time we are open.'
      : stage === 2 ? 'We have texted you a quote. Reply YES to the jobs you want.'
      : isOpenNow() ? `Estimated ready by ${hhmm(Math.min(hours[1] - 30, nowMinutes() + 60 * (5 - stage)))} today. We'll text you the moment it's done.`
      : 'We carry on first thing when we open, and text you before 10:00 with an update.';
    $('#track-result').hidden = false;
  };
  trackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showTrack(trackInput.value);
  });
  $('#track-example').addEventListener('click', () => showTrack(DEMO_JOB));
  // A job number passed in the link (from the booking confirmation) is looked up at once
  const fromLink = new URLSearchParams(location.search).get('job');
  if (fromLink) showTrack(fromLink);
}

