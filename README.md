# Shikhar XP

[Open the room](https://shikhar-room.vercel.app/) · [Projects](https://shikhar-room.vercel.app/#projects) · [Hackathons](https://shikhar-room.vercel.app/#hackathons) · [Résumé](https://shikhar-room.vercel.app/#resume)

![Shikhar XP on a vintage computer at sunset in Kanpur](assets/preview.jpg)

An interactive developer portfolio built with WebGL, JavaScript and Web Audio. The room links to a separate [one-page portfolio](https://shikhar-yadav.netlify.app/).

## Explore

Click the monitor or press Enter. The question mark reveals interactive objects. On a phone, swipe sideways to see the rest of the desk. Open the cassette player for music, the lamp for lighting, the notebook for the résumé or the trophy for hackathons. Six objects hide small messages.

On the desktop, one click opens an app. Drag a title bar to move a window. The taskbar restores minimized windows. Escape dismisses the Start menu, closes the active window or returns to the room when no windows are open. Type `help` in Terminal for supported commands. The terminal is a local simulation.

## Run locally

The site uses plain HTML, CSS and JavaScript with no build step or API keys. For the full WebGL experience, serve the directory over HTTP.

```sh
python3 -m http.server 8147 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8147/). Opening the HTML directly also works with a static room backdrop. The browser stores only the welcome window preference. There are no tracking scripts.

## Editing the portfolio

- Edit the links, technologies and project descriptions in `js/profile.js`. Each project ID works as a URL fragment, for example [#mirr](https://shikhar-room.vercel.app/#mirr). Add an `event` to include a project in Hackathons.
- Put 16:10 project covers in `assets/work` and add their filenames without the extension to the `art` map in `js/desktop.js`. This file also contains the welcome text, About, and résumé summary.
- Replace the public PDF and profile photo in `assets` using the existing filenames.
- The scene description and camera are in `js/scene.js`. The hit areas in `js/room.js` use coordinates measured on the 1586 × 992 image. Desktop icons and sounds are generated locally in `js/icons.js` and `js/sound.js`.

## How the room works

The design draws inspiration from [Kshitiz Mittal’s room](https://kayzee-room.vercel.app/hi/bio-5ja) and its [desktop](https://kayzee-room.vercel.app/).

Shikhar XP uses an original room texture on a custom WebGL mesh. The camera and the HTML screen share a projection so the desktop stays aligned with the monitor. The camera moves in real time. The room and desktop run in a single document. On small screens the desktop fills the viewport after the camera move. Browsers without WebGL use the same live controls over the room image. Reduced motion skips the camera move.

The texture supports a fixed viewing direction with a short camera move and sideways panning. The original artwork prompts are in [art-direction.md](art-direction.md).

## Test and publish

The optional browser checks require Node.js and Playwright. With the local server running, install the test tools in a temporary directory and run the suite.

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" playwright
"$tools_dir/node_modules/.bin/playwright" install chromium webkit
NODE_PATH="$tools_dir/node_modules" node tests/smoke.cjs
NODE_PATH="$tools_dir/node_modules" ENGINE=webkit node tests/smoke.cjs
```

Set the environment variable `BASE` to `https://shikhar-room.vercel.app/` for production checks. The suite opens apps, tests the download and direct links, and checks six viewport sizes.

To publish a future change from the linked local folder, run `vercel deploy --prod`. If working from the ZIP, link the folder to the existing project with `vercel link --project shikhar-room` first. The ZIP excludes local Vercel credentials and project state.
