# Helping with Little Hubert

Ideas, drawings, new favours and bug fixes are all welcome.

## Try the game while you work on it

You need a browser and a text editor, on any computer. Open `web/index.html` in the browser, change something in `web/`, and reload the page. The browser keeps its own save, separate from the installed game.

The table in the [README](README.md) says which file does what. The game is plain JavaScript with no libraries, and please keep it that way.

## Send a change

1. Make a branch, for example `new-fish`.
2. Commit your change and push the branch.
3. Open a pull request. A sentence about what is new and a screenshot are plenty.

If you are not a collaborator, fork the repository first. If you have an idea but no code, open an issue.

## What fits the game

- Cozy: no losing, no time pressure, nobody gets hurt.
- Small rewards for small things.
- Short, warm, slightly dry dialogue.
- Saves from older versions must keep working. New things to remember go into `freshState()` in `web/main.js` with a default value.

## Build the apps

- Mac: `./build.sh` (needs Apple's Command Line Tools)
- Windows: `windows/build.sh` (runs on a Mac and needs Node.js; downloads Electron into `windows/`)

Built files do not go into the repository. They belong on the Releases page.
