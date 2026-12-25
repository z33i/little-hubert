# Helping with Little Hubert

Ideas, drawings, new favours and bug fixes are all welcome.

## Try the game while you work on it

You need a browser and a text editor, on any computer. Open `web/index.html` in the browser, change something in `web/`, and reload the page. The browser keeps its own save, separate from the installed game.

The table in the [README](README.md) says which file does what, and [docs/STRUCTURE.md](docs/STRUCTURE.md) explains how the code fits together and how to add a new region. The game is plain JavaScript with no libraries, and please keep it that way.

## Send a change

1. Press **Fork** on the [repository page](https://github.com/z33i/little-hubert). That makes your own copy on GitHub.
2. Clone your copy and make a branch, for example `new-fish`.
3. Commit your change and push the branch to your copy.
4. Open a pull request. A sentence about what is new and a screenshot are plenty.

Collaborators can skip the fork and push a branch here directly. If you have an idea or found a bug but have no code, open an [issue](https://github.com/z33i/little-hubert/issues).

## What fits the game

- Cozy: no losing, no time pressure, nobody gets hurt.
- Small rewards for small things.
- Short, warm, slightly dry dialogue.
- Saves from older versions must keep working. New things to remember go into `freshState()` in `web/main.js` with a default value.
- New text is written in English in the code. If you speak German, add the German to `web/de.js`; if not, someone else can. [docs/STRUCTURE.md](docs/STRUCTURE.md#languages) explains how.

## Build the apps

- Mac: `./build.sh` (needs Apple's Command Line Tools)
- Windows: `windows/build.sh` (runs on a Mac and needs Node.js; downloads Electron into `windows/`)

Built files do not go into the repository. They belong on the Releases page.
