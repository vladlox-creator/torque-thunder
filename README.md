# Torque & Thunder

[![Tests](https://github.com/vladlox-creator/torque-thunder/actions/workflows/tests.yml/badge.svg)](https://github.com/vladlox-creator/torque-thunder/actions/workflows/tests.yml)

A car repair garage website with online booking, a symptom checker and a price estimator. Plain HTML, CSS and JavaScript: no framework and no build step.

**[Open the live site](https://vladlox-creator.github.io/torque-thunder/)**

[![The home page: "Fixed right. Priced straight." next to a photo of a mechanic at work](docs/home.jpg)](https://vladlox-creator.github.io/torque-thunder/)

This is a demo. The garage, its prices and its reviews are made up, and bookings stay in your browser.

Built by Vladislav with AI assistance.

## Try it

| Page | What to do there |
|---|---|
| [Book a slot](https://vladlox-creator.github.io/torque-thunder/book) | Book in five steps. It recognises the car you type. Afterwards you can move the booking to another time or cancel it |
| [Services](https://vladlox-creator.github.io/torque-thunder/services) | Choose where it hurts. The checker says what it could be and how urgent it is. The MOT helper gives the first day you can renew |
| [Prices](https://vladlox-creator.github.io/torque-thunder/prices) | Pick a car size and see every price change |
| [Live workshop](https://vladlox-creator.github.io/torque-thunder/workshop) | Look at a simulated workshop board |

## Decisions worth explaining

- **Safety before sales:** signs like a soft brake pedal lead to "Stop driving it", not to a sales pitch
- **One source for prices:** the estimator uses only the prices printed on the site, so the two can't disagree
- **The garage's clock, not yours:** opening hours and free slots follow UK time, and Sundays and holidays can't be booked
- **No framework:** a garage site doesn't need one, and small scripts are easy to hand over
- **Honest labels:** sample reviews and simulated data say what they are

## Run it

Any small web server works:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/index.html>. Links between pages have no `.html` ending, which GitHub Pages understands but this simple server doesn't. To click through the whole site locally, use `npx serve`.

Tests for the prices, opening hours, MOT dates, car matching and calendar file (needs Node.js):

```bash
node --test tests/*.test.mjs
```

## Where things are

| File | What it does |
|---|---|
| `logic.js` | Prices, opening hours, MOT dates and the calendar file |
| `cars.js` | Car makes and models, and how a typed car is matched |
| `book.js`, `services.js`, `prices.js`, `workshop.js` | One script for each page |
| `script.js` | Things every page shares, like the menu and opening hours |

## What a real version needs

A small server to receive bookings and send confirmations. Here, no booking reaches anyone.

## Licence

The code is under the [MIT licence](LICENSE). The photos are free stock photos (CC0 and Pexels), and the fonts, Anton and Barlow, are under the SIL Open Font License in `fonts/`.
