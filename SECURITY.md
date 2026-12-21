# Security

## Report a problem

Please don't open a public issue. Use the [private report form](https://github.com/Transcendo/vibe-motion/security/advisories/new) and include the steps, your system and the commit you are on. If the form isn't available, open an issue that says only that you have a security report, and a maintainer will arrange a private way to send it.

Fixes go onto `main`. There are no older versions to maintain yet.

## What runs on your machine

- `lint`, `sheet` and `render` serve the scene's folder on `127.0.0.1` at a random port and open it in headless Chrome with a temporary profile. The scene's JavaScript runs in that browser and can reach the network, as any web page can.
- `mix --scene file.js` and a template's own `export.mjs` run as Node programs with your permissions.
- `render`, `sheet`, `mix` and `verify` start `ffmpeg` or `ffprobe` on files you name.
- There are no accounts, API keys or telemetry.

So treat a scene or a `skeleton.js` from someone you don't know the way you would treat any other script: read it before you run it.

Reports we especially want: a scene that reads files outside its own folder, a file name or score that runs a command, or anything in the skill that could make an agent act without the user's yes.
