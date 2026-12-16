# Athens Garden 🌱

A spaced-repetition app for Ancient Greek vocabulary. Cards you recall easily
come back in weeks; cards you forget come back tomorrow. A streak counter and a
growing olive tree make the habit visible.

**📌 Live demo:** https://athens-garden.vercel.app

**📝 API:** https://athens-garden.onrender.com

> The API runs on Render's free tier and sleeps after 15 minutes of inactivity.
> The first request can take up to a minute to wake it up.

## What it does 👩🏽‍💻

- Shows the cards that are due today, most overdue first.
- You reveal the answer when you're ready, then grade yourself:
  **again**, **hard**, **good**, **easy**.
- Reschedules the card based on that grade, using a simplified version of SM-2.
- Keeps a daily streak that forgives one missed day a week.
- Grows an olive tree through five stages as your review count goes up.

![A review card with the answer revealed and the olive tree grown from the streak](docs/screenshot.png)

## How the scheduling works 📅

Every card stores three numbers: an **ease** factor (how well you know it), an
**interval** in days, and a count of **reps** (how many times in a row you've 
gotten it right). Grading a card updates all three

| Grade | Interval | Ease |
|---|---|---|
| again | back to 1 day, reps reset to 0 | −0.20 |
| hard | previous interval × 1.2 | −0.15 |
| good | 1 day, then 6 days, then interval × ease | unchanged |
| easy | the good interval × 1.3 | +0.15 |

Ease never drops below 1.3. Without that floor, a word you keep forgetting 
would come back every few minutes forever.

## The streak rule ⭐️

The streak counts backwards from today over days where you reviewed at least
one card. You get one free miss per 7 days. Miss twice inside that window and
the streak resets.

I built it that way because one bad day shouldn't wipe out three weeks. That's
exactly the moment I give up on streak apps, so I didn't want mine to work like
that.

If you haven't studied yet today, the count starts at yesterday. Otherwise your 
streak would look broken every single morning before you'd had a chance to study.

## Design decisions 🎨

**Scheduling logic is pure.** `nextReview(card, grade, now)` gets the current time passed in as an argument.
It never reads the clock itself, and it returns a new card instead of changing
the one you gave it. That's what lets my tests hand it a fixed date and check
exact intervals, with no mocking anywhere. Honestly the best decision I made in
this project — the Hard bug above only got caught because testing the scheduler
is this easy.

**Dates are stored as ISO strings, not as dates.** In ISO format the year comes
first, then the month, then the day. So alphabetical order and chronological
order are the same thing, and SQLite can compare and sort them with `<=` and
`ORDER BY` without a real date type.


**`createApp(db)` takes the database as an argument.** Tests pass `:memory:`,
the real server passes a file. Every test starts with a clean schema and I
never have to delete data between runs.

**better-sqlite3 is synchronous.** For a single-user app, synchronous queries
remove a whole class of async bugs and keep the route handlers readable.

**The database seeds itself on boot.** Render's free tier wipes the disk on
every deploy. `seedIfEmpty` inserts ten Greek words only when the table is
empty, so the demo link always works and restarts never duplicate rows.

## Project structure 🧱

```
server/
  src/
    logic/scheduler.js   SM-2 variant: newCard, nextReview, dueDate
    logic/streak.js      streak with the grace-day rule
    db.js                schema and connection
    app.js               Express routes
    seed.js              initial cards
    server.js            entry point
  test/                  27 tests, node:test only
client/
  src/App.jsx            review flow
  src/Plant.jsx          the olive tree, drawn from the review count
```

## API 💻

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/cards` | create a card from `front` and `back` |
| `GET` | `/cards/due` | cards whose due date has passed, most overdue first |
| `POST` | `/cards/:id/review` | grade a card and reschedule it |
| `GET` | `/streak` | current streak and total reviews |

## Running locally 🏡

```bash
# backend, on port 3001
cd server
npm install
npm run dev

# frontend, on port 5173
cd client
npm install
npm run dev
```

Vite proxies `/cards` and `/streak` to the backend in development, so no
environment variable is needed locally. In production the frontend reads
`VITE_API_URL` at build time.

## Tests 🗂️

```bash
cd server
npm test
```

27 tests covering the scheduler's four grades and its ease floor, the streak's
grace-day rule, the schema, and every route. No test framework beyond Node's
built-in runner.

## Final Project Objective 🏅

I want this to work for any language, not just the one I'm studying. Curated
decks in at least five languages, and people able to build their own.

**Decks and languages.** A `deck` column on cards, a picker in the UI, and
progress tracked per deck. The decks I want to build first are Ancient Greek
(already here), Latin, Japanese, Russian and Arabic, since those are the ones
where drilling recognition helps most.

**Cards you make yourself.** A form for adding cards and creating your own
deck, so the app is useful even if I never get around to your language.

**Accounts.** Right now everyone who opens the demo shares one garden, which
means a stranger can mess up my streak. Accounts would give each person their
own streak, their own tree and their own schedule.

**Storage that survives.** SQLite on Render's free plan gets wiped on every
deploy, which is why the database reseeds itself. Moving to Postgres would let
real progress stick around.

**Polish.** A loading state, because right now it flashes "nothing to review"
for a second while the first request is still going. And keyboard shortcuts for
the four grades, since clicking fifty times is annoying.