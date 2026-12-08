# Portfolio journey artwork

The live story uses an articulated Three.js character in src/lib/journey/character.js and the scene in src/lib/journey/live-scene.js. Facial shape, short textured hair, skin tone and the final dark collared shirt were guided by the owner's supplied portrait. The original photograph is kept outside this repository.

The same character appears throughout the story. Stature, movement timing and posture progress across the chapters. Hands use two-segment inverse kinematics. Feet remain grounded, and the ending performs a single step before settling. The ending is an invitation, separate from employment history.

Regenerate the eleven still images from the same renderer by running node tools/journey-art/capture.mjs from the repository root. Install playwright-core in a separate tooling directory if it is unavailable. JOURNEY_PLAYWRIGHT can point to that installation.

The capture tool requires a Playwright-supported Microsoft Edge installation. Set JOURNEY_RENDER_DIR to export to a different folder. It starts a localhost-only Vite page and exports WebP frames. It does not change portfolio records or contact external application services.

tools/journey-art/render.py is the previous Blender illustration pipeline. The current fallback images come from capture.mjs so live and reduced-motion characters remain consistent.

The laptop mesh is from [Kenney's Furniture Kit](https://kenney.nl/assets/furniture-kit), CC0 1.0. Character geometry and animation are authored in this repository.

The public story now uses only the original SVG notebook artwork in src/lib/journey/StoryIllustration.svelte. It pauses outside the viewport and when the page is hidden, and respects reduced-motion preferences. The earlier 3D renderer and captures remain in the repository for reference and are not mounted by the public story.

Run node tools/journey-art/capture-illustration.mjs to capture all eleven illustrated chapters to a temporary folder for review. It uses the same optional Playwright installation as the 3D capture tool.
