# iseamonkey.github.io

My games, toys and animations: https://iseamonkey.github.io/

Each project lives in its own folder and is served at `iseamonkey.github.io/folder-name/`. Perihelion and Tactful Digits live in their own repositories.

## Adding a project

1. Put it in a new folder with an `index.html`. Prefix its `localStorage` keys with the project's name, because every project here shares one address.
2. Add a cover image to `covers/` (16:10, about 800 px wide).
3. Add an entry to `games.json`: `id` (the folder name), `title`, `group` (`games`, `toys` or `animations`), `text`, `cover` and `colour`. The first entry is the large feature at the top.
4. Run `python3 build.py`, then commit.

## Credits

- Three.js, cannon-es, Planck.js, gifenc and JSMpeg (all MIT).
- Juno Flares uses motion data from mocap.cs.cmu.edu, created with funding from NSF EIA-0196217.
