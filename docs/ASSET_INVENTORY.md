# Asset Inventory

## Act II · 2026-12-16

- Original pixel art for this repository lives in [landmarks.ts](../v2/src/art/landmarks.ts), [transit.ts](../v2/src/art/transit.ts) and [landscape.ts](../v2/src/art/landscape.ts). This includes the bus, tunnels, bridges, errands, street signals and cars. [Scenery](../v2/src/ui/scenery.ts) draws the new biome backgrounds locally.
- The [audio module](../v2/src/audio/index.ts) synthesizes the four new chapter melodies and cues for the bus, tunnels and pickups. This act adds no external media, fonts, paid services or remote requests.

## Policy

Every production asset must have a traceable origin and redistribution right. Unknown provenance blocks release. This register is updated as soon as an asset enters the repository, not at the end of production.

Allowed origins:

- original hand-authored work created for this repository;
- original procedural output created for this repository;
- built-in image-generation output created for this repository and subsequently validated;
- third-party work with an explicit compatible licence and attribution record.

Disallowed origins:

- copied commercial-game sprites, music or UI;
- search-result images without a licence;
- assets whose generator or pack terms cannot be documented;
- generated output imitating a named living artist or protected game identity;
- temporary placeholders remaining in the release build.

## Inventory fields

Each row added during Phase 2 records:

- stable asset ID;
- repository path;
- asset type and purpose;
- dimensions, frame grid and format;
- authoring method and tool;
- creator or source URL;
- licence and required attribution;
- palette/atlas membership;
- status: concept, draft, approved or retired;
- review notes and approval date.

## V1 reference assets

V1 uses emoji rendered by the operating system and CSS-generated surfaces. They remain part of the archived V1 only and are not production assets for V2.

## V2 inventory · 2026-12-15

All entries below ship in the local V2 build. The original art, melodies, effects, interfaces and character poses were created specifically for this project. The repository owner controls distribution of original project materials. No third-party game packs, commercial music or remote fonts are used.

| ID | Source in v2 | Format and production notes | Provenance and terms |
| --- | --- | --- | --- |
| title-town | public/title.png | 1672 × 941 opaque PNG, landscape title and cropped gameplay backdrop. | OpenAI built-in image generation, new opaque image from text, no reference image, credited in the game. Prompt below. |
| title-portrait | public/title-portrait.png | 941 × 1672 opaque PNG. Dedicated portrait scene with clear space for controls, logo and menu. | OpenAI built-in image generation using the original title-town as reference. Prompt below. |
| char-mika | src/art/mika.ts | Four directions × 33 frames in 40 px cells. Idle, blink, anticipate, slide, wobble, stop, collision, hint and celebration. | Original pixel patterns and procedural poses. |
| tile-ch1…4 | src/art/{landscape,pixels,tiles}.ts | 24 px tiles, 19 px rim, shared swatches. Snow, pine, ice, rocks, houses, wind and two switch symbols. | Original TypeScript pixel art and deterministic decoration. |
| fx-rink | src/game/presentation.ts | Canvas path interpolation, snow spray, trail and ghost hints. | Original procedural animation. |
| ui-menu | src/ui/{art,views}.ts, src/ui/style.css, public/bell.svg | Pixel lettering, pictograms, bell, responsive CSS panels, snow. | Original SVG and CSS. |
| music, sfx | src/audio/index.ts and src/audio/foley.ts | Five themes, interface cues, school bell and celebration. Three synthesized takes each for slides, impacts, snow, wind, switches and blocked moves. | Original compositions and Web Audio synthesis. No samples. Headphone and physical phone checks pending. |
| font-display | @fontsource/press-start-2p 5.2.5 | Latin 400 WOFF and WOFF2 | [Press Start 2P](https://fontsource.org/fonts/press-start-2p), SIL OFL 1.1. |
| font-ui | @fontsource/nunito 5.2.5 | Latin 800 and 900 WOFF and WOFF2 | [Nunito](https://fontsource.org/fonts/nunito), SIL OFL 1.1. |
| renderer | phaser 4.3.0 | Phaser renderer and scale management | [Phaser](https://github.com/phaserjs/phaser), MIT. |

The locked packages provide the original attribution and copyright notices. `tools/archive.mjs` copies all three runtime licence texts into `licenses.txt`, accessible from Credits. Build and test dependency versions and licences are recorded in `package-lock.json`. The asset register describes the local build, with public release subject to owner approval.

### Portrait adaptation prompt

Recompose the supplied original School is Cool artwork into a fresh, exquisitely detailed, full bleed VERTICAL 9:16 phone wallpaper for the same game's mobile title scene. NO lettering, logos, badges, icons or buttons whatsoever. Keep precisely the reference character design and facial proportions, joyful expression, graphic crisp pixel art technique with pixel clusters, winter sunrise palette, little Japanese school clock tower, small calico cat, and Japanese snowy village. Extremely important: zoom OUT, show more world and keep the full figure small. Design the composition as three bands blending naturally. Upper 30% of the image is open bright turquoise blue sky with just a few peach-pink pixel clouds along edges, suitable for a logo to be added later. The middle band is where ALL the story is. At about x=33% and y=39%, the lovely school stands clearly against the sky on a snowy hill, red roof, lit windows, clock tower, steps. Below, across the ice, full-body Mika joyfully skids to the left, arms wide, positioned x=57%, from y=43% to y=69% (ONLY ONE QUARTER of the image height, include hat pompom, both boots, teal backpack and red scarf tips entirely). Small calico cat on snowbank to left looking at her. Distant lavender mountains, luminous glow low sun, scattered falling snow and curved sparkling boot trace. Keep all important content within the central 74% of the width. Bottom 29% of picture is just uninterrupted quiet blue and peach shimmering ice reflections stretching towards the viewer for future menu controls, no objects here. Pixelated edges, vivid gold and teal, no bloom blur. This is a wide environmental shot in a tall portrait canvas.

### Portrait refinement prompt

The second pass used the portrait from commit c1147d8 as its reference in OpenAI image generation.

Edit the supplied 9:16 portrait pixel art game background. Single targeted change: make the girl in the gold hat, Mika, 35 percent LARGER in both dimensions, more prominent and a little toward the center of the ice, without changing the scale of the environment. She should be a big readable, joyful full-body hero, still in the exact same dynamic slipping pose, one foot forward, from y=43% (top of the yellow pompom) to y=67% (bottom of boots), x=30% to x=84% including flowing red scarf. Ensure her adorable original eyes, joyful smile, teal backpack, navy coat and mittens are faithful to this reference, with crisp pixelated outlines. Enlarge the calico kitten just 10%, a little nearer to Mika. Repaint the curving skid trail and the reflections on the ice to match. Keep the visible school with clocktower in the same place and size at the left, the sunrise on the right, and the same clouds, winter town, snow, bottom third of open ice and top third completely empty blue sky exactly as in the reference. Absolutely no zoom on the background. Keep the gorgeous pixel art aesthetic, composition, colors, tall 9:16 canvas. No text, no logo, no UI.

### Title generation prompt

Create an exquisite, lively title-screen BACKGROUND illustration for an original indie retro pixel-art game. Wide landscape 16:9, FULL BLEED artwork. No words, no typography, no logo, no game UI, no frame. Authentic expertly hand-pixeled 32-bit JRPG title illustration at an implied 480x270 resolution. Visible crispy square pixels, intentional stepped edges, clustered shapes, limited nuanced color ramps, no smooth painted brushes. Bright sparkling winter sunrise in a charming Japanese town under snow, turquoise-blue sky and peach pink clouds, soft lavender distant mountains, a charming small school with red roof, classic clock tower on hill in the distance at x=61%, a few snowy roofs, warm glowing windows, snowbanks and fences. Ice-blue frozen lane with gorgeous long reflections and white sparkling skidding trail curves into foreground. IMPORTANT composition: one single lovable original chibi Japanese student Mika fills the RIGHT THIRD ONLY from x=60% to x=90% and y=30% to y=86%. Full body mid slide TOWARDS the left, comically losing balance on the ice, arms spread, one boot forward, one behind, face delighted, excited open mouth, two big dark pixel eyes, blush, short dark hair wisps under sunny amber yellow chunky pompom hat, navy blue duffle coat, small boxy teal school backpack, cosy mittens, very long vivid scarlet red scarf streaming behind to right. Strong silhouette and reflected figure. A tiny fluffy calico cat looks on amused on snowbank at lower RIGHT. Dark pine boughs framing far right, occasional large flecks snow. Keep entire LEFT 48% serene open sky and calm ice with very little detail, reserved for later menu overlay. Strong art direction, charming storytelling, dynamic, memorable iconic hero, gorgeous highlights, saturated clean colors, nostalgic and cheerful.
