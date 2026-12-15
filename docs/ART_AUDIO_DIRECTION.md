# Art and Audio Direction

## Visual statement

The game should look like a lovingly crafted late 16-bit or early 32-bit winter adventure, not a web dashboard wearing pixel-art decoration. The canvas is the product. Interface elements feel like school stationery, stitched fabric, painted signs and frosted glass while remaining visually quiet.

The image is colourful despite the snow: cool blue-violet shadows contrast with amber windows, coral fabric, teal accents and warm character skin tones.

## Rendering grid

- Reference logical composition: 480×270 landscape and a responsive 270×480 portrait layout.
- World tile: 24×24 native pixels.
- Typical board: 6×6 through 9×9 cells.
- Mika base sprite: 24×32, allowed to extend beyond the tile for hat and scarf.
- UI icons: designed on 16×16 or 24×24 grids.
- Nearest-neighbour texture sampling.
- Pixel-aligned camera and transforms.
- Integer scaling whenever the viewport permits; controlled letterboxing or decorated safe margins otherwise.
- No subpixel resting positions for sprites.

The portrait layout reflows the HUD instead of shrinking the landscape composition into unreadability.

## Palette and lighting

- Master palette target: 40–56 colours including UI.
- Each chapter uses a focused subset of approximately 18–28 colours.
- Light direction: upper-left across all world assets.
- Shadows: blue-violet, never neutral black.
- Outlines: coloured dark tones; pure black reserved for the strongest contrast points.
- Ice has readable specular streaks but no smooth web-style gradients.
- Interactive surfaces keep stable hue families across chapters.

An asset palette file and swatch image are required before final production assets begin.

## Readability grammar

| Element | Visual language |
| --- | --- |
| Normal ice | Pale cyan, diagonal glints, continuous surface. |
| Solid blocker | Snow cap, dark body and a footprint larger than decorative props. |
| Packed snow stop tile | Soft matte white, granular edge and no ice glint. |
| Wind tile | Repeating directional ribbon plus animated snow streak. |
| Switch | Circular brass plate with a clear raised/depressed state. |
| Gate | Strong vertical silhouette with matching switch colour and symbol. |
| School goal | Warm doorway, flag and animated welcome light. |
| Suggested hint | Amber pulse and footprint marker, not a permanent path overlay. |

Every mechanic must remain identifiable in a still screenshot and in reduced-motion mode.

## Mika animation set

Required release animations:

| State | Target frames | Notes |
| --- | ---: | --- |
| Directional idle | 2–4 | Breathing and scarf settle; occasional blink is layered. |
| Anticipation | 2 | Very short lean, skipped or reduced in reduced-motion mode. |
| Slide, four directions | 4 each | Loop rate responds to speed; scarf leads the silhouette. |
| Long-slide wobble | 2–3 | Rare overlay that adds humour without changing timing. |
| Stop | 3 | Skid, settle and backpack bounce. |
| Bump | 3–4 | Clear squash and recovery, no long control lock. |
| Hint reaction | 4 | Look, idea spark and return. |
| Victory | 6–8 | Relief followed by a compact celebration. |

Animation frame counts are targets, not quotas. Fewer excellent frames are preferred to padded motion.

## Environment animation

Falling snow, chimney smoke, flags, birds, water edges and warm window flicker are layered by priority. A maximum particle budget is enforced. Decorative motion pauses when the tab is hidden and scales down with reduced motion or low-power detection.

The first vertical slice must include one finished representative scene containing final-quality ice, snow, blockers, school entrance, Mika, particles and UI. Asset mass production begins only after that scene passes visual review.

## UI direction

- Pixel-art typography with excellent accented-character coverage at display sizes.
- A readable system or bitmap companion font for longer settings text.
- Minimal panels and no generic floating-card dashboard.
- Warm paper labels, stitched tabs and school-stamp motifs.
- Animated selection feedback that remains understandable without motion.
- French strings are allowed more horizontal space than English during layout tests.

## Asset production strategy

The pipeline is hybrid and free:

1. Use built-in image generation for mood studies, composition exploration and selected transparent source material.
2. Convert approved concepts into a strict pixel grid and limited palette.
3. Author or clean tiles and animation frames so pixel size, edges and lighting are consistent.
4. Inspect every sprite sheet at native scale and integer zoom.
5. Pack production textures into chapter atlases.
6. Record origin, authoring method, dimensions, palette and licence in an asset inventory.

Generated raster output is never accepted solely because it looks attractive at large scale. It must survive transparency checks, frame-to-frame continuity, native-resolution inspection and in-game readability.

Third-party packs are avoided unless they solve a narrow production problem and have a clear licence compatible with redistribution. No asset is added with an unknown source.

## Audio identity

Audio combines cosy winter ambience with restrained chiptune and toy-instrument colours. The score should feel melodic and warm rather than aggressively retro.

Planned music:

- title theme;
- two related exploration loops that evolve across chapters;
- final-school variation;
- short victory and campaign-complete jingles.

Planned effects:

- slide start, sustained ice movement and distance-aware stop;
- snow stop;
- blocker impact;
- switch and gate;
- UI focus, accept, back and disabled action;
- hint reaction;
- school bell victory;
- light wind, birds and neighbourhood ambience.

The preferred free approach is original tracker-like music data and procedural Web Audio synthesis, optionally rendered to compact distributable files if browser consistency requires it. Audio starts only after user interaction, supports independent volume buses and releases nodes cleanly during scene changes.

## Asset acceptance

An asset is production-ready only when:

- its source and licence are recorded;
- it uses the approved palette or an explicit exception;
- it has correct transparent edges;
- it is sharp at all supported scales;
- animations loop or terminate cleanly;
- the silhouette remains readable against every intended tile;
- it introduces no missing-file or texture warnings;
- it has been inspected inside the running game, not only in isolation.

