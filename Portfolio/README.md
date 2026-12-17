# Hasaan Ali — Interactive Sketchbook Portfolio

A no-build Three.js portfolio starter. It uses vanilla HTML/CSS/JS and loads Three.js from jsDelivr.

## Run locally
1. Extract the ZIP.
2. Open this folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.

## Deploy to GitHub Pages
Upload the contents of this folder to your repository (not the outer folder). In Settings → Pages, select Deploy from a branch, `main`, and `/(root)`.

## Customize
- Edit text and links in `index.html`.
- Edit colors and layout in `style.css`.
- Edit the 3D island, exhibits and interactions in `main.js`.

## Notes
- Internet is required for the Three.js CDN and Google Fonts.
- This is an initial procedural 3D build, not a recreation of ITom's original portfolio.
- The world uses orbit controls and keyboard camera movement. Mobile users can drag to orbit and pinch/scroll to zoom.


## Phase 2 upgrades
- Animated torn-paper opening transition.
- A simple sketchbook explorer character.
- WASD / arrow-key movement around the island.
- Double-click nearby exhibits to open their notes.


## Phase 3 additions
- GLSL picture studies that gradually reveal colour as the explorer approaches.
- An animated procedural code display on the workstation monitor.
- Camera follow while walking, with mouse orbit and scroll zoom retained.
- Proximity interaction: walk close to an exhibit and press **E** to open its field note.

The project uses Three.js from a CDN and needs an internet connection. Open `index.html` with VS Code Live Server or publish the folder contents to GitHub Pages. This phase has not been browser-tested, so check desktop and mobile behaviour before publishing.


## Phase 4 additions
- Touch movement pad for phones and tablets, using the same movement controls as WASD.
- Replay Intro button to replay the torn-paper opening at any time.
- Reduced-motion support for visitors who prefer fewer animations.
- Updated responsive layout for the new controls.

For mobile testing, open the published page on a phone and use the on-screen arrow pad inside the 3D world. Desktop movement remains WASD / arrow keys; approach an exhibit and press E. This build has not been browser-tested, so verify the interaction on your target devices before publishing.


## Phase 4 audit / fixes
- Corrected the explorer camera-follow logic so it follows movement without forcing the camera back to one fixed angle; orbit controls remain usable.
- Added a mobile **E / OPEN** touch action so nearby exhibits can be opened without a keyboard.
- Confirmed the ZIP archive integrity, JavaScript syntax, HTML parsing, CSS parsing, and JavaScript-to-HTML selector references.
- Browser rendering and real-device touch behaviour still need a final check in the user's browser. Three.js and Google Fonts load from external CDNs, so the page requires an internet connection.
