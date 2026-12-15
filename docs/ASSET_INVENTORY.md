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

## V2 inventory

No V2 assets exist during Phase 1. The initial Phase 2 entries will be:

| Planned ID family | Description | Intended origin | Current status |
| --- | --- | --- | --- |
| `char-mika-*` | Mika concept, sprites and animations | Original hybrid production | Not started |
| `tile-ch1-*` | Residential winter environment | Original | Not started |
| `tile-ch2-*` | Park and packed snow | Original | Not started |
| `tile-ch3-*` | Canal and wind environment | Original | Not started |
| `tile-ch4-*` | Town/school, switches and gates | Original | Not started |
| `ui-*` | Menus, icons, frames and focus states | Original | Not started |
| `fx-*` | Ice, snow, wind and celebration effects | Original/procedural | Not started |
| `music-*` | Themes, loops and jingles | Original procedural/composed | Not started |
| `sfx-*` | Movement, impacts, mechanics and UI | Original procedural/recorded | Not started |
| `font-*` | Bitmap/display and readable UI fonts | Original or compatible open licence | Not selected |

## Approval checklist per asset

- [ ] Provenance and licence recorded.
- [ ] File name and stable ID follow conventions.
- [ ] Native-scale visual or audio inspection completed.
- [ ] Transparent edges or audio loop boundaries verified.
- [ ] Palette, lighting and pixel density match the art bible.
- [ ] Animation continuity verified where applicable.
- [ ] Tested in the running production build.
- [ ] Included in the correct atlas or audio manifest.
- [ ] No unused draft variant ships in the player bundle.

