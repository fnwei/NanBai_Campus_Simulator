# NZ Simulator · NZ模拟器

**[Play in your browser](https://fnwei.github.io/NanBai_Campus_Simulator/)** · [Download for Windows](https://github.com/fnwei/NanBai_Campus_Simulator/releases/download/v1.2.10/NZ-Simulator-v1.2.10-Windows.zip) · [Release notes](https://github.com/fnwei/NanBai_Campus_Simulator/releases/tag/v1.2.10) · [Report a bug or suggest an idea](https://github.com/fnwei/NanBai_Campus_Simulator/issues/new/choose)

NZ Simulator is an unofficial, single-player recreation of **Zunyi Nanbai High School**. Walk through the front gate, follow the flowering trees up to Qilin Square, or take the long way around the lake. The campus is built in a low-poly style with TypeScript and Cocos Creator.

[![Looking through the green front gate toward the flags and the glass building](docs/screenshots/school-gate.png)](https://fnwei.github.io/NanBai_Campus_Simulator/)

## Play in your browser

[Open NZ Simulator](https://fnwei.github.io/NanBai_Campus_Simulator/) on a phone or computer. The game starts at the school gate on your first visit. No account or installation is required. The interface, dialogue and campus signs are in **Simplified Chinese**.

On a phone, move with the stick on the left and drag the view to look around. Tap **地图** to pick a landmark. On a computer, use **W A S D** to walk and **M** for the map. If a chat app's built-in browser blocks WebGL, open the link in your phone's browser from the chat app's menu.

Your progress and photos stay in the browser you use to play. The online and offline versions keep separate saves.

## Play offline on Windows

1. Download **NZ-Simulator-v1.2.10-Windows.zip** from [Releases](https://github.com/fnwei/NanBai_Campus_Simulator/releases/tag/v1.2.10). The *Source code* archives are for developers.
2. Extract the entire ZIP. Keep `NZ模拟器.exe` next to the `web` folder.
3. Double-click `NZ模拟器.exe`. If your browser does not open, copy the local address printed in the launcher into Chrome or Edge with WebGL enabled.
4. Leave the launcher open while you play. Close both the game tab and the launcher when you finish.

Your position, uniform, records and album stay in your browser. To continue a saved walk, use the same browser profile and local address, including the port. Close any older launcher before starting a new version.

## A first walk

Follow the stairs to the flags. From there, turn left for Guihua Bridge or right for the track. Press **M** to jump to any of 16 landmarks. Try a timed lap, shoot a few baskets, or open the album with **J** and follow the clues to collect five campus postcards.

| The athletics track | Longdongwan Waterfall |
| --- | --- |
| ![Running past the blue-roofed grandstand](docs/screenshots/track.png) | ![The falls and the curved steps leading to the pavilion](docs/screenshots/longdongwan.png) |

### Controls

| Input | Action |
| --- | --- |
| W A S D · Shift | Walk · Hold Shift to run |
| Drag or arrow keys · Mouse wheel | Look around · Zoom |
| V · H | Switch first- and third-person views · Toggle the interface and signs |
| M | Open the campus map and select a destination |
| E | Talk to a nearby student, start a lap, or take a basketball shot |
| C · J | Take a photo · Open the album to start the photo hunt or export a JPEG |
| Esc | Pause, change your autumn uniform, or toggle sound |
| R | Return to the front gate |

The album holds up to 12 photos. Save your favorites to your computer before clearing browser data.

## Which canteen did you mean?

When a friend says “Meet me outside the canteen,” which of these two entrances comes to mind?

| Guangjie Dining Hall, across the court | The ground-floor canteen under the dorms |
| --- | --- |
| ![The curved glass facade of Guangjie Dining Hall](docs/screenshots/guangjie.png) | ![The blue canopy between the two canteen signs](docs/screenshots/dorm-canteen.png) |

This reconstruction is a work in progress. Distances are compressed, some slopes and entrances are approximate, and most buildings are exterior models. The project is independent of the school.

If a shortcut is missing or a staircase feels wrong, [open an issue](https://github.com/fnwei/NanBai_Campus_Simulator/issues/new?template=campus-report.md). Tell us where you stood, which way you faced and what you expected to see. An in-game screenshot helps. You can write in English or Chinese. Please leave out real names, contact details and identifiable photos of students.

Have a story idea or want to help with modeling, sound, UI, testing or code? [Suggest an idea](https://github.com/fnwei/NanBai_Campus_Simulator/issues/new?template=idea.md) or send a focused pull request.

## Build from source

Use **Cocos Creator 3.8.8** and **Node.js 24**. The scripts use Node's built-in modules and the TypeScript compiler bundled with Creator. The Windows build also uses Windows PowerShell and the .NET Framework 4.x compiler.

From the repository root, set `COCOS_CREATOR` to the full path of your editor executable if it is outside the default installation directory. Open `game/` in Creator once and let it generate the project types. The entry scene is `assets/scenes/CampusWalk.scene`. Most geometry is generated at runtime, so start the preview to see the campus.

Run the following commands in PowerShell with the editor closed.

```powershell
node tools/creator.mjs check
node --test tools/test-walk.mjs tools/test-campus.mjs
node tools/creator.mjs build
node tools/preview.mjs
```

Visit the address printed by the preview server. Press Ctrl+C to stop it. To package the built game for Windows, run `node tools/package.mjs --release`. The resulting ZIP is written to `dist/`.

### GitHub Pages

After building the game, run `node tools/pages.mjs` to prepare the static site in `dist/gh-pages/`. The script adds the mobile layout, loading messages and link preview image. GitHub Pages serves the root of the `gh-pages` branch. Include the hidden `.nojekyll` file so the engine's modules with leading underscores are served. The staging command does not publish changes.

### Where to start in the code

- [CampusWalk.ts](game/assets/scripts/CampusWalk.ts) handles input, movement and the camera.
- [CampusMap.ts](game/assets/scripts/CampusMap.ts) builds the scenery. [WalkPhysics.ts](game/assets/scripts/WalkPhysics.ts) handles terrain and collision.
- [Guide.ts](game/assets/scripts/Guide.ts) defines landmarks and photo clues. [CampusPlan.ts](game/assets/scripts/CampusPlan.ts) draws the map.
- [SchoolLife.ts](game/assets/scripts/SchoolLife.ts) runs encounters and sports. [Journal.ts](game/assets/scripts/Journal.ts) stores progress and photos.
