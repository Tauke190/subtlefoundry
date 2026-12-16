# SubtleFoundry

Run npm install and npm run dev in SubtleFoundry/viewer. Use npm run build for a production build and npm run preview to serve it. Use a current Node 22 LTS or newer. The standalone SubtleFoundry.html also opens directly from disk. It loads Three.js 0.177.0 from jsDelivr and falls back to software rendering when offline. The Vite build uses the installed Three.js module.

## Staircase

Open `/?view=stairs` for a close look from the rear corner. The four lower treads lead away from the street to a steel-framed landing. Turn right through 180° and follow the seven upper treads beside the gallery toward the front mezzanine. The landing and the mezzanine each provide the final rise of their flight.

Stairs.jpg shows the steelwork before decking. The September 13 overhead view (100926) and reverse view (144828) show the deck and painted rails. The step counts are inferred from those views. The widths, heights and tread depth in src/dimensions.ts are estimates.

## Construction

Choose **Construction** in the bottom bar or open `/?construction=1`. The model opens at the brickwork stage. Use the arrows to jump between seven milestones, drag the slider for smaller changes, or press **Play** to continue the build. At the end, **Replay** starts from the footings. Orbit and zoom remain available throughout. Select **Orbit** to return to the finished building.

The sequence is a visual interpretation of the construction photos. The footings, positions of temporary platforms and materials, and order of individual operations are estimates. The **Site** layer includes the temporary equipment.

## Walkthrough

Select **Walkthrough** beside **Walk** in the bottom bar or open `/?tour=1` on the local server. The 45-second route enters the gate, crosses the ground floor, climbs the stairs and follows the gallery to the rear mezzanine.

Pause or scrub to inspect a detail. Drag to pause and look around. Resume returns the camera to the route. Choose **Walk freely** or use WASD to take over at that spot. The × button or Escape returns to the previous view.

## Controls

Drag to orbit. Right-drag or Shift-drag to pan. Scroll or pinch to zoom. Ground and Upper start with interior views. In Walk use WASD or arrow keys and drag to look. Enter through the right gate, move left toward the centre of the building and approach the short flight facing the rear. Cross the landing to your right and turn back toward the street to finish the climb. Walk is a floor-height camera with simple boundaries, not full collision physics. Layers affects the current view. More contains the four schematic drawings and a local image overlay. Pick Front.jpg to fit a portrait camera, then pan and zoom to refine the alignment. Images remain in the browser.

## Geometry

Edit src/dimensions.ts and reload. One unit equals one estimated metre. +X is street right, +Y up, -Z into the lot. The July replica indicates the main pitch and placement. August 28 and 30 show steel and brick. September 8 (133807) and September 13 (100902, 100926, 144828) establish the side gallery, stairs and central void. The October 12 photo informs the rear and interior joinery. Front.jpg sets the gabion, pedestrian gate, cladding and evening lighting. No photos are bundled.

This is a visual reconstruction. The overall size, frame spacing, tread count, wall thicknesses, roof sheet boundaries, railing details, rear infill, joinery and lighting are inferred. The neighbouring buildings are optional simple masses. The section and elevations are schematic. The drawings are unsuitable for fabrication or engineering. Calibrate width, depth and heights with field measurements before relying on them. Smaller details such as shelving and hardware have fixed sizes.
