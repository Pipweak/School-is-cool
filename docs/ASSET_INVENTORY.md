# Asset Inventory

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
| title-town | public/title.png | 1672 × 941 opaque PNG, title and cropped backdrop. Desktop and portrait compositions inspected. | OpenAI built-in image generation, new opaque image from text, no reference image, credited in the game. Prompt below. |
| char-mika | src/art/mika.ts | Four directions × 33 frames in 36 px cells. Idle, blink, anticipate, slide, wobble, stop, collision, hint and celebration. | Original pixel patterns and procedural poses. |
| tile-ch1…4 | src/art/{landscape,pixels,tiles}.ts | 24 px tiles, 19 px rim, shared swatches. Snow, pine, ice, rocks, houses, wind and two switch symbols. | Original TypeScript pixel art and deterministic decoration. |
| fx-rink | src/game/presentation.ts | Canvas path interpolation, snow spray, trail and ghost hints. | Original procedural animation. |
| ui-menu | src/ui/{art,views}.ts, src/ui/style.css, public/bell.svg | Pixel lettering, pictograms, bell, responsive CSS panels, snow. | Original SVG and CSS. |
| music, sfx | src/audio/index.ts | Five themes, chords, filtered noise, movement, UI, switches and win cues generated live by Web Audio. | Original compositions and synthesis. No samples. Headphone and physical phone checks pending. |
| font-display | @fontsource/press-start-2p 5.2.5 | Latin 400 WOFF and WOFF2 | [Press Start 2P](https://fontsource.org/fonts/press-start-2p), SIL OFL 1.1. |
| font-ui | @fontsource/nunito 5.2.5 | Latin 800 and 900 WOFF and WOFF2 | [Nunito](https://fontsource.org/fonts/nunito), SIL OFL 1.1. |
| renderer | phaser 4.3.0 | Phaser renderer and scale management | [Phaser](https://github.com/phaserjs/phaser), MIT. |

The locked packages provide the original attribution and copyright notices. `tools/archive.mjs` copies all three runtime licence texts into `licenses.txt`, accessible from Credits. Build and test dependency versions and licences are recorded in `package-lock.json`. The asset register describes the local build, with public release subject to owner approval.

### Title generation prompt

Create an exquisite, lively title-screen BACKGROUND illustration for an original indie retro pixel-art game. Wide landscape 16:9, FULL BLEED artwork. No words, no typography, no logo, no game UI, no frame. Authentic expertly hand-pixeled 32-bit JRPG title illustration at an implied 480x270 resolution. Visible crispy square pixels, intentional stepped edges, clustered shapes, limited nuanced color ramps, no smooth painted brushes. Bright sparkling winter sunrise in a charming Japanese town under snow, turquoise-blue sky and peach pink clouds, soft lavender distant mountains, a charming small school with red roof, classic clock tower on hill in the distance at x=61%, a few snowy roofs, warm glowing windows, snowbanks and fences. Ice-blue frozen lane with gorgeous long reflections and white sparkling skidding trail curves into foreground. IMPORTANT composition: one single lovable original chibi Japanese student Mika fills the RIGHT THIRD ONLY from x=60% to x=90% and y=30% to y=86%. Full body mid slide TOWARDS the left, comically losing balance on the ice, arms spread, one boot forward, one behind, face delighted, excited open mouth, two big dark pixel eyes, blush, short dark hair wisps under sunny amber yellow chunky pompom hat, navy blue duffle coat, small boxy teal school backpack, cosy mittens, very long vivid scarlet red scarf streaming behind to right. Strong silhouette and reflected figure. A tiny fluffy calico cat looks on amused on snowbank at lower RIGHT. Dark pine boughs framing far right, occasional large flecks snow. Keep entire LEFT 48% serene open sky and calm ice with very little detail, reserved for later menu overlay. Strong art direction, charming storytelling, dynamic, memorable iconic hero, gorgeous highlights, saturated clean colors, nostalgic and cheerful.

