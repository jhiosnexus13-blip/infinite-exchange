# Infinite Exchange 3D Great Yarmouth — Full Map Audit (v173, 14 Dec 2026)

## Current State Summary
- Latest modular version: world-v173.js (CC0 asphalt/concrete textures on v121 carriageway/pavement via ambientCG Asphalt010 + Concrete034).
- Preview branch stack: up to v172-bus; local has v173 textures + manhunt spatial grid improvements.
- Core: Three.js r160+, OSM-derived road graph (gy-roads-v121.json), presence system, modular world-v*.js.
- Key systems live: Arena Tower viewpoint (opaque interior), greens, murals (as new paintings), North Gate, marram, Wherry line (OSM), buses on real paths (v170), Manhunt (v168), footways, rideables.
- Cache: world.html uses ?v=173 for latest.

## Manhunt (world-v168.js) — Status & Fixes Needed
**Working:**
- Market Place board (e=-640, n=610), F prompt, Classic/Infection modes.
- Scram rules: 60s head start, 90s delayed pings, 2.4m tag, 8min round.
- Multiplayer via presence `g` field (mode encoded), bots if alone.
- Spatial 20m grid + roadStep for bots (avoids cutting blocks).
- Zone edge visible only when near; ping rings cleaned on stop().
- Camera copy after FX; __trainRiding flag respected.

**Remaining issues (from feedback & code):**
- Bots still somewhat schematic (capsule-like people with legs/arms); need better walk cycles or GLB characters.
- Full multiplayer reliability (invite/join via presence) needs live testing with multiple clients.
- Zone edge rendering and visibility logic can clip or lag on large map.
- Board interaction and "people walking streets" visual density low when not in game.
- No persistent "deployed in world" ambient walkers outside active game.
- Tag feedback and HUD could be more polished (minimap or better ping visualization).

**Recommended next Manhunt pass:** Integrate low-poly CC0 character models (e.g. from Kenney or Quaternius), improve road-snapping with A* lookahead, add ambient NPC walkers on footways even outside rounds.

## Full Map Audit — Schematic vs Real

### Roads & Paths (strong)
- v121 carriageway/pavement: OSM centrelines, accurate topology.
- v170 bus paths: 7 routes (1,1A,1C,2,3,7,8) following real roads, stops with boards, alight to pavement.
- Footways: 258 OSM ways, named (Kitty Witches Row etc.).
- Wherry line: OSM geometry, not chord through town.
- Textures: v173 CC0 asphalt/concrete applied with world-space UVs.

**Gaps:** Terrain blending still has hard cuts in places; no full PBR roughness/normal maps yet; kerb heights approximate; some bridges schematic.

### Buildings & Landmarks
- Arena Tower viewpoint: restored, opaque windows from inside, gold carpet, furniture, frames. **Keep as-is.**
- Minster, North Gate, Ocean Rooms (curved on OSM), murals (new paintings matching real walls/colours/subjects — do not paste photos).
- Most ordinary buildings: ExtrudeGeometry from OSM footprints + procedural facades (doors/windows via InstancedMesh). Schematic but enterable (shared interior).
- Heritage: some specific (Minster interior, North Gate).

**Gaps:** Exact real-life ratios/layouts for individual buildings incomplete; many are blocky extrusions. Need higher-fidelity models or better procedural detail for key streets.

### Transport
- Buses (v163): Hollow shell ~10.8×2.47×2.86m, seats, windows, floor/ceiling, localToWorld seat, 8m lookahead yaw, follows v170 paths, bell, First-style. Interior exists; alight steps to side.
- Train: Solid shuttle on Wherry; needs better model.
- Joyland/Pleasure Beach rides: rideable but physics/models basic.
- Bus stops: flags with services.

**Gaps:** Bus proportions close but not exact real First/other models; interior basic (no detailed seats/handrails); train schematic; no full ride physics.

### Terrain, Greens, Atmosphere
- Greens pass, marram tufts (blades east of e200, fade at edges), dune grass.
- Terrain: OSM + procedural; some straight cuts remain.
- Night readability improved; ACES exposure handled.

**Gaps:** Full terrain blending (no hard cuts), better vegetation density, accurate seafront/beach geometry.

### Other Systems
- Presence, chat, music placements, arcade, Operator lore, plaza globe — functional but varying polish.
- Collision, player controller solid.

## Free Public Assets — Recommended Sources (CC0 / permissive, real-scale or scalable)

**Textures (PBR, seamless):**
- ambientCG (CC0): Asphalt, concrete, brick, wood, grass — already using Asphalt010/Concrete034. Expand to normals/roughness.
- Poly Haven (CC0): HDRIs, bricks, roads, vegetation. Excellent for lighting.
- Texture Haven / ambientCG mirrors.

**3D Models (GLB preferred, real meters):**
- vinish.dev (CC BY 4.0 — credit required): Excellent real-scale buses, trains, stations, bus stops, low-poly vehicles. Direct GLB downloads, Three.js ready. **Priority for bus/train replacement.**
- Quaternius (CC0): Public Transport Pack, low-poly vehicles, characters. Great for buses, trams, NPCs.
- Kenney.nl (CC0): City kits, vehicles, characters, furniture.
- Poly Haven: Some models + excellent HDRIs.
- Innerscene / 3D Valley / mint.gg catalogs: Many CC0 low-poly buses, buildings, props.
- Sketchfab: Filter CC0 or CC-BY; many free buses (note licenses carefully).
- OpenGameArt, itch.io CC0 packs.

**Specific high-value:**
- vinish.dev City Bus / Train models (real gauge/scale).
- Quaternius Public Transport Pack (CC0 buses, shelters).
- ambientCG + Poly Haven for all ground/building surfaces.
- Low-poly character packs for Manhunt NPCs (Kenney or Quaternius people).

**OSM / Data:**
- Continue using Geofabrik/Overpass for any missing footprints, bus stops, POIs.
- No need for proprietary Shapefiles unless free ones match exactly.

## Utilization Plan Before Next Build Beta
1. **Immediate (this expert pass):** Document above. Optionally drop in 1-2 vinish.dev or Quaternius bus GLBs as test replacements (scale check).
2. **Texture expansion:** Add normal/roughness maps from ambientCG to roads/buildings.
3. **Manhunt polish:** Better bot models + ambient street walkers.
4. **Transport:** Swap bus shell for real-scale GLB (vinish or Innerscene 12m bus), keep pathing/yaw logic.
5. **Buildings:** Prioritize key streets (Market Place, seafront, Newtown) with better extrusions or selective GLB props.
6. **Terrain:** Blend passes on remaining cuts; more marram/vegetation instances.
7. **Full realism is multi-pass:** Next Build Beta should focus on integrating 5-10 highest-impact free assets + systematic UV/material upgrade rather than one-shot photoreal.

## Open Issues for Next Pass
- Exact real-life building ratios/layouts across entire map (impractical in one go; prioritize landmarks + main roads).
- Bus interior detail and exact proportions.
- Manhunt multiplayer edge cases + better visuals.
- Terrain hard cuts, Ocean Rooms curve polish.
- Performance: InstancedMesh already used; watch draw calls with new models.
- Credit: Track CC-BY (vinish) in about/credits.

**Preview:** Use latest deploy-preview with ?v=173&gfx=real.
**Do not merge to main until explicit "live".**

Audit complete. Ready for next full-fat Build Beta pass using these assets.
