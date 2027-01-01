# Kaja

A comic character who follows your face through the camera: head turns and tilts, gaze, blinks, brows, smiles and the shape of your mouth when you speak. Her shoulders follow yours. Without a camera she moves on her own.

## Privacy

Camera video stays on your device. The page never sends or records it.

- Face and shoulder tracking runs in your browser, on your own phone or computer. After the page has loaded it needs no internet connection.
- The page blocks connections to any address other than its own (Content-Security-Policy in `index.html`).
- There are no cookies and no analytics.
- The server that hosts the page sees that it was opened, as with any website.

## Kaja instead of your camera in a call

Turn on the camera and leave the mouse still for a moment: the bar disappears and only Kaja stays. OBS Studio can capture that window (Window Capture) and pass it on as the OBS Virtual Camera, which you then choose as your camera in the call.

Keep the window open and at least partly visible. When it is minimized or fully covered, the browser stops the movement.

## Running it

Open the page over `https`, for example with GitHub Pages: Settings, Pages, Branch: main, Save. Opening `index.html` directly from disk does not work.

## Third-party parts

- Face and shoulder tracking: MediaPipe Tasks Vision 0.10.21, Google, Apache License 2.0 (`licencje/`).
- Alegreya font, SIL Open Font License 1.1 (`licencje/`).
