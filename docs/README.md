# School is Cool V2 — Design and production

Status: **Phase 2 authorized · playable local build · public release pending**

Product name: **School is Cool**  
Target release: **V2 web release**  
Last updated: **2026-12-17**

The owner authorized Phase 2 on 2026-12-15. See [the production report](VALIDATION.md) for measured results and outstanding checks. The [repository guide](../README.md) covers installation, controls and builds.

## Approved direction captured so far

- Preserve the existing game as a playable `v1/` archive.
- Build V2 beside it and publish V2 at the GitHub Pages root.
- Use French and English from the first release.
- Spend no money and depend on no paid service.
- Prioritize fun, polish and coherence over feature count.
- Create a charming top-down pixel-art winter puzzle game for desktop and mobile.
- Preserve the forced ice-slide rule as the heart of the game.

## Document map

### Refonte de la campagne · Conception

**[Ouvrir le dashboard local](game-design/dashboard/index.html)** · Depuis le dépôt téléchargé, ouvrir ce fichier dans un navigateur. Sur GitHub, le lien affiche le fichier source.

La [campagne B jouable](CAMPAGNE-B.md) comprend 180 niveaux. Avec `npm start`, ouvrir [l’atlas du jeu](http://127.0.0.1:4173/atlas.html?level=65) pour voir les tracés réels. Le dashboard conserve les simulations A et B et la référence historique à 150 niveaux.

- [01 · Le chemin de Mika](game-design/01-VISION.md)
- [02 · Catalogue après audit](game-design/02-MECANIQUES.md)
- [03 · Mesurer le défi, la richesse et la longueur](game-design/03-DIFFICULTE.md)
- [04 · Simulation de la campagne de 180 niveaux](game-design/04-CAMPAGNE.md)
- [05 · Les matins de Mika](game-design/05-AVENTURE.md)
- [06 · Registre des décisions](game-design/06-DECISIONS.md)
- [07 · Guide du dashboard](game-design/07-DASHBOARD.md)
- [08 · Matrice des interactions](game-design/08-INTERACTIONS.md)

### Jeu existant et historique de production

| Document | Purpose |
| --- | --- |
| [CAMPAGNE.md](CAMPAGNE.md) | Archive de la campagne à 150 niveaux, avant la refonte B. |
| [DISCOVERY.md](DISCOVERY.md) | Repository findings, strengths, defects and V2 opportunities. |
| [GAME_DESIGN.md](GAME_DESIGN.md) | Product vision, player experience, rules, progression and release scope. |
| [ART_AUDIO_DIRECTION.md](ART_AUDIO_DIRECTION.md) | Visual identity, mascot, asset pipeline, animation and audio direction. |
| [ASSET_INVENTORY.md](ASSET_INVENTORY.md) | Asset provenance, licence and production-readiness register. |
| [LEVEL_DESIGN.md](LEVEL_DESIGN.md) | Campaign structure, puzzle metrics, mechanics, hints and level validation. |
| [TECHNICAL_DESIGN.md](TECHNICAL_DESIGN.md) | Technology choice, architecture, data contracts, persistence and deployment. |
| [ROADMAP.md](ROADMAP.md) | Phase 2 milestones, review gates and release sequence. |
| [TEST_STRATEGY.md](TEST_STRATEGY.md) | Automated, visual, algorithmic, compatibility and performance testing. |
| [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) | Measurable release gates and definition of done. |
| [AGENT_COORDINATION.md](AGENT_COORDINATION.md) | Multi-agent waves, ownership boundaries and integration rules. |
| [DECISIONS.md](DECISIONS.md) | Decisions, exclusions, assumptions and deferred ideas. |

## Approval model

The owner is not expected to choose every design detail. Approval means accepting the experience, scope, constraints and measurable quality bar defined here while delegating routine creative and technical decisions to the game director.

Any material change to campaign size, public game modes, core mechanics, technology, monetization, hosting or release criteria requires a decision-record update. Small balancing, presentation and implementation choices do not.
