# Mathclass

A small space-themed web app for practising addition of one-digit numbers and the
multiplication table up to 10 × 10. It notices which problems are difficult and asks them
more often. The interface is in Polish.

It is a static site with no runtime libraries and no build step. Progress stays in the
browser and is never sent anywhere. See [BRIEF.md](BRIEF.md) for the design and the
learning rules.

## Run it

With Python 3, which most Linux systems already have:

```sh
scripts/dev.py --open
```

This serves <http://localhost:8080> on this computer only. Add `--lan` to let other devices
on the home network open it, or `--port 8090` to use another port.

Any other static web server works too. Opening `index.html` directly from disk does not,
because browsers block JavaScript modules there.

Progress belongs to the exact address, so `localhost:8080` and the published site each
have their own. Use the backup in the parent view (*Dla rodzica*) to move it.

## Test it

With Docker only:

```sh
scripts/docker.sh npm ci
scripts/docker.sh npm test
```

With Node 22 or newer, run `npm ci`, `npx playwright install chromium` and `npm test`.

- `tests/unit` covers the learning rules, rewards, statistics and storage.
- `tests/e2e` covers complete scenarios in a browser, written as Given/When/Then.

## Branches

The project uses git-flow. `main` holds what is published, `develop` holds work in
progress, and new work starts with `git flow feature start <name>`. After cloning, run
`git flow init` once and choose `main` as the production branch.

## Publish it

`.github/workflows/ci.yml` tests every push and publishes `main` to GitHub Pages. In the
repository, set **Settings → Pages → Source** to **GitHub Actions** once. To publish again
without a push, use **Run workflow** on the Actions tab with the `main` branch.

## Forgotten PIN

The PIN only keeps a child out of the settings. To choose a new one, open the browser
console on the page, run this and reload:

```js
const key = 'mathclass:progress';
const data = JSON.parse(localStorage.getItem(key));
data.settings.pin = null;
localStorage.setItem(key, JSON.stringify(data));
```

## Add more problems

Facts and their order live in `src/core/facts.js`, texts in `src/i18n/pl.js`.

## Licence

[GPL-3.0-or-later](LICENSE)
