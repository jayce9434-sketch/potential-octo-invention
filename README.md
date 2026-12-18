# Ant Gore

A 3D gore game in the browser. Pull bugs apart piece by piece: ants, beetles and mosquitoes. Each one has a skull, brain, spine, ribs, heart, stomach and a venom or blood sac inside.

It runs on WebGL 2 and needs no build step and no libraries. It works on desktop and on phones.

## Run it

Open `index.html` in a browser. It also works straight from GitHub Pages: push these files to a repository, then turn on Pages for the main branch.

The game is three files:

| File | What it is |
| --- | --- |
| `index.html` | Page, layout and menus |
| `game.js` | Renderer, physics, gore, AI and game modes |
| `assets.js` | The three bug rigs (`.glb`) and the sound effects, embedded as base64 |

## Modes

- **Playground**: 10 ants to take apart, plus beetles, mosquitoes, soldiers and queens you can spawn in. Choose from four maps: sandbox, bathtub, cellar and lab.
- **Swarm**: waves march on a sugar cube. Beetles and mosquitoes join from the later waves.
- **Geography**: ants, beetles and mosquitoes each have a nest on one big meadow. Colonies gather food, grow, push out their borders and go to war. You lead one colony. Bugs near the centre of the screen turn into full ragdolls that you can tear apart in the middle of a battle.

## Tools

| Key | Tool | What it does |
| --- | --- | --- |
| 1 | Rip | Drag a part to pull it off. Hold two parts of the same bug to split it, for example the two halves of the head. |
| 2 | Slice | Swipe fast across legs, feelers or necks. |
| 3 | Pin | Pins a part down. A pinned bug will tear itself free. |
| 4 | Crush | Drops a rock, brick or weight. |
| 5 | Flick | Sends a bug flying into a wall. |

Other keys: N, G, H, J and K spawn a worker, soldier, queen, beetle or mosquito. B bursts a bug, T turns on slow motion, C cleans up and M mutes the sound. In Geography, W A S D move the camera.

## Gore

- Pull a head off a living ant and the spine comes out with it, one vertebra at a time, ribs and all.
- Cut or crush the neck and the head comes off clean.
- Organs only show once a bug is opened up. You can grab them and tear them out. A torn-out heart keeps beating for a while.
- Bugs die easily, but not right away. They walk headless, crawl on stumps and bleed out.

## Credits

The bug rigs and sound effects are the uploaded assets, embedded without changes.
