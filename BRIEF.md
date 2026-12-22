# Mathclass: project brief

Status: **agreed** (2026-12-22)

## 1. Goal

A small web app that helps children become quick and confident with:

- **addition of one-digit numbers** (`3 + 4`, `8 + 7`, up to `9 + 9`)
- **multiplication up to 10 × 10**

It should be useful within a couple of weeks, so simple beats complete. More kinds of
problems can be added later. It should be fun enough to come back to, and it should notice
which problems are hard for the player and practise those more often. A parent can see how
it is going.

**It works if** children play short rounds willingly, and the number of mastered facts
grows from week to week.

**Out of scope:** accounts, multiple players, a server, sync between devices,
subtraction and division, ads, tracking or analytics.

## 2. How it plays

1. The player picks **Addition**, **Multiplication** or **Mix**.
2. A round is **10 questions**, which takes a few minutes.
3. Answers are clicked on a big on-screen number pad, or typed. There is no
   multiple choice, because lucky guesses would spoil the statistics.
4. **Right answer:** a short animation, a sound and stars.
5. **Wrong answer:** no penalty. The app shows the solution as a picture (dots grouped
   in tens, or a rows × columns grid) but never the result in digits, so the dots have to
   be counted. The player enters the correct answer, and the problem comes back a few questions later.
6. The round ends with a summary: stars earned, new rewards, facts newly mastered.

There is no visible countdown. Answer time is measured quietly and used only to
judge how well a fact is known.

### Rewards

| Element | Rule |
| --- | --- |
| Stars | Earned for every correct answer, with a bonus for fixing a fact that used to be missed |
| Levels | Reached by collecting stars |
| Sticker album | A new sticker for each level and for mastering a group, such as "all × 5" |
| Days played | Counts up only. Missing a day never takes anything away |

The bonus for fixed facts matters: it makes the hard problems the most rewarding ones.

## 3. How it learns what is difficult

A **fact** is one problem regardless of order, so `3 × 7` and `7 × 3` are the same fact,
shown either way round. That gives 45 addition facts and 55 multiplication facts.

Each fact sits in a **box from 1 (hard or new) to 5 (mastered)**:

| Answer | Effect |
| --- | --- |
| Correct and fast (8 s or less including clicking, adjustable) | Up one box. A brand-new fact goes straight to box 3 |
| Correct but slow | Up one box, but no higher than box 3 |
| Wrong | Down two boxes (never below 1), and asked again after about 3 questions |

A fact enters box 5 only on a later day than its previous move up, so one good session
is not mistaken for lasting knowledge.

Choosing the next question:

- The lower the box, the more often a fact is picked. Mastered facts still return
  occasionally, so they are not forgotten.
- About a quarter of each round is well-known facts, to build confidence.
- The same fact is never asked twice in a row.
- New facts arrive in small groups, easy to hard, once the current ones are going well.
  Addition: sums up to 6, up to 10, up to 13, then up to 18.
  Multiplication: 2, 1, 10, 5, then 3 and 4, then 6 to 9.

These are simple rules on purpose: easy to explain, easy to test, easy to tune.

## 4. Parent view

- **Heatmap** of all addition and multiplication facts, coloured by box
- **Hardest facts**, with accuracy and typical answer time
- **Activity by day**: questions answered and accuracy
- **Settings**: fast-answer limit, questions per round, sound, which topics are enabled
- **Backup**: export and import progress as a file, and reset

It opens with a PIN, chosen on the first visit. This keeps a child out, but it is **not real security**, since
everything runs in the browser.

## 5. Technology

**A static site in plain HTML, CSS and JavaScript, hosted on GitHub Pages.** No backend,
no framework, no build step: what is in the repository is what runs.

| Area | Choice |
| --- | --- |
| Runtime libraries | **None** |
| Code | Native ES modules, with types in JSDoc comments where useful |
| Storage | `localStorage`, behind a small module so it can be replaced |
| Graphics and sound | CSS, inline SVG, emoji, and sounds generated with Web Audio |
| Unit tests | Node's built-in test runner |
| Browser tests | Playwright (Apache-2.0), the **only** development dependency |
| CI | GitHub Actions: run the tests, then deploy if they pass |
| Language | Polish, with all text in one file |
| Licence | GPL-3.0-or-later |

Node is not installed on this machine but Docker is, so tests can run in the official
Playwright image with nothing else to install.

### Limits to know about

- **Progress lives in one browser on one device.** Another browser or laptop would
  have its own progress. Export and import can move it.
- **Browsers can delete it.** Clearing site data removes it, and Safari can do so after
  about a week without visits unless the app is added to the home screen. Hence the backup.
- **The site is public, the player's data is not.** Nothing leaves the browser, and no name or
  personal detail goes into the repository.

If sharing progress between devices becomes important, a small service on the NAS could
replace the storage module without touching the rest.

### Structure

```text
index.html
src/core/     facts, boxes, question picking, rewards (no DOM, clock and randomness passed in)
src/storage/  save, load, export, import
src/ui/       screens: home, round, summary, album, parent
tests/unit/   tests/e2e/
```

## 6. How we build it

- **Outside in.** Each feature starts as a Given/When/Then scenario written as a browser
  test. The logic underneath is then built test first with unit tests.
- **Repeatable.** The clock and random numbers are passed in, so tests of the learning
  rules give the same result every time.
- **No Cucumber.** Scenarios are ordinary tests with Given/When/Then steps, which avoids
  another dependency.

Example scenarios:

```gherkin
Scenario: A wrong answer comes back soon
  Given a round is in progress
  When 7 × 8 is answered incorrectly
  Then the solution is shown as dots to count, without the result in digits
  And 7 × 8 is asked again later in the same round

Scenario: Difficult facts appear more often
  Given 6 × 7 is in box 1 and 2 × 2 is in box 5
  When 1000 questions are picked
  Then 6 × 7 is picked clearly more often than 2 × 2
  And 2 × 2 is still picked sometimes

Scenario: Progress survives a restart
  Given the player has earned 25 stars
  When the app is closed and opened again
  Then the player still has 25 stars
```

## 7. Milestones

Each one ends with something usable.

1. **Playable round:** both topics, number pad, right and wrong feedback, saved progress,
   tests, CI and deployment
2. **Learning engine:** boxes, question picking, gradual introduction of new facts
3. **Rewards:** stars, levels, sticker album, animations, sound
4. **Parent view:** heatmap, hardest facts, activity, settings, backup
5. **Polish:** offline use and home-screen install, accessibility, tuning after watching
   real use

## 8. Decisions

- Addition uses one-digit numbers only, 1 to 9. Larger numbers come later.
- The app is in Polish and uses the school multiplication sign: `7 · 8`.
- It is made for a laptop with a mouse. The keyboard works too.
- Progress stays in one browser. Export and import cover backups.
- The theme is space.
- Milestones 1 to 4 are built together, because the app is needed soon.
