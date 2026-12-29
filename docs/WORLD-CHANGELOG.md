## v195g (preview only, 29 Dec 2026, 1Bot V2) — DO NOT MERGE until Joseph says live
- Arcade (/arcade/, cache-bust v195g): after a round, a tap, Space or pad press starts a new play through the same path as Play again (one play, one debit, one result); taps within 0.8 s of the end and the second press of a double tap are ignored, and the old in-game free resets are removed. Pier Derby card no longer calls a lane the favourite. The in-game Sound button listener is removed when the game closes or restarts. Shared stage lighting, exposure, bloom and emissive glow toned down across all arcade games so shapes and labels stay readable; the win/loss banner sits above the end-of-round message instead of overlapping it.

## v195f (preview only, 29 Dec 2026, 1Bot V2) — DO NOT MERGE until Joseph says live
- Arcade (/arcade/, cache-bust v195f): fixed shapes vanishing across all arcade games when a reused shape changed kind; Neon Runner token is now round and rolls.

## v195e (preview only, 29 Dec 2026, 1Bot V2) — DO NOT MERGE until Joseph says live
- Arcade (/arcade/, cache-bust v195e): Neon Runner now uses a side-on view instead of the old chase camera, so the rolling gold-and-pink token and the crates are visible and the token hops upward over crates coming from the right, fitted to the visible width on portrait phones. Jump control and sound unchanged.

## v195d (preview only, 29 Dec 2026, 1Bot V2) — DO NOT MERGE until Joseph says live
- Arcade (/arcade/, cache-bust v195d): Pier Derby no longer favours Bay; every horse draws its own pace and surges each race, odds and payouts unchanged, and the track, horses and lane names are fitted to the visible width on portrait phones.
- Prize Wheel: scoring and the value plate now share one wedge function, floor(mod(-rot, 2pi)/(pi/4)), matching the drawn labels; the 3D disc turns the same way as the labels.
- Neon Runner: the person model is replaced by a rolling neon token; the Character model is no longer loaded. Jump control unchanged.
- Sound: original Web Audio effects (taps, starts, coins, wins, losses, wheel ticks, derby off/gallop/finish, runner jump) and a quiet ambience, started only after a tap or key. Sound on/off toggle in the header and in each game remembers its setting. Audio stops and closes when leaving the arcade or going back to the world.
- Arcade buttons and controls no longer select text or open the copy menu on hold.
- Preview only.

## v195c (preview only, 29 Dec 2026, 1Bot V2) — DO NOT MERGE until Joseph says live
- One shared rule (world-v115-ui.js) for every world button, prompt, HUD and panel: no text selection or copy menu on hold (inputs and chat fields stay selectable), and on touch any fixed control that overlaps the MOVE / LOOK joysticks is lifted above them using the sticks' real rectangles. Fishing buttons stay in one row.
- Grey sky circle: the v190 cloud veil cloned the sky material, which dropped the v188b far-plane pin. The veil now uses the sky dome's own far-plane pin and night shading. No extra layer.
- Cache-bust v195c. Preview only.

## v195b (preview only, 29 Dec 2026, 1Bot V2) — DO NOT MERGE until Joseph says live
- Evans'tree lake: the older v118 inland water copies that duplicate the newer v188 OSM water are removed from the v118 group (world-wide, only where v188 water covers them). On desktop the v118 group is lifted to 4 cm, which put the old lake copy above the v188 lake. Venetian Waterways and v118-only ponds stay.
- Old green OSM neon slabs and roof edges (osm-buildings): distance culling in world-fx and v116 switched them back on outside NEON, which is desktop-only for the edges (full detail). They now stay off in LITE, SOLID and REAL, and NEON keeps them.
- Fishing: the "Go fishing" prompt now hides when you go more than 260 m from the spot.
- Cache-bust v195b. Preview only.

# Infinite Exchange 3D world — changelog and decision log (expansion-pack protocols)

Live is v130 on main (merged PR #20). Work for this pass lives on branch `v181-vehicles` (preview only, never merged without Joseph saying "live").

## v195 (preview only, 29 Dec 2026, 1Bot V2; kill switch IE_V195_FISHING) — DO NOT MERGE until Joseph says live
- Message-in-a-bottle fishing on the grass bank of the Bure Park ornamental lake, straight north of the Evans'tree (rod stand at e -784, n 2854.6, on the bank just south of the water edge at n ≈ 2856.4). The tree, bench and plaque are unchanged.
- A rod on a small stand with a tackle box and bucket. Near it (within 5.5 m) the prompt "Go fishing" appears. Six glass bottles with corks and a rolled note drift and bob on the lake.
- Play: Cast, wait for the float to dip, Strike within about 3 s, then hold to reel (the line slips slowly if you let go). The caught bottle opens a scroll card with one of 40 original warm messages (intent, belief, kind self-talk, resilience, music and sound, growth). Uncaught messages come first.
- Collection "My bottles" with a count, saved in localStorage (ie-v195-bottles). Panels scroll and close with ✕, Close, Esc or controller B.
- Controls: touch buttons; keyboard F (or Space) to start, cast, strike and hold to reel; controller A via the universal __ieInput layer, B to leave.
- Gentle synthesised splash, bite, reel click and catch chime, silent when the music is muted or at 0 volume or ambience is off.
- Built only when the player is within 220 m of the spot. Procedural props only, no external assets.
- Jump straight there: /world?at=evanstree . IE_V195_FISHING=false or ?fishing=0 turns it off. Cache-bust v195; version badge reads v195.
- Preview only. Do not merge until Joseph says live.

## v186 (preview only, 17 Dec 2026; kill switch IE_V186) — DO NOT MERGE until Joseph says live
- The whole built town, not a second map and not only the REAL button. LITE, SOLID and REAL: every solid surface that was flat unlit paint now takes the sun and the sky. That is the Derby way of modelling, on the buildings, piers, bridges and streets that are already here. NEON stays holographic.
- Window panes on the mapped building skins catch the sky. Mapped streets and pavements get a thin wet film. The sheen moves. The road picture does not slide. The sky reflection (already used on REAL) is now on LITE and SOLID too.
- Footprints and measured heights stay. No new walls, no black surfaces with orange dots, no Google 3D Tiles. This is not a photograph of every individual facade. IE_V186=false puts the flat paint back.

## v185 (preview only, 15 Dec 2026, 1Bot V2; kill switch IE_V185)
- Giant Wheel (Sea Life Centre Gardens): you can now ride it. The wheel, its 18 hanging v143 cabs, position, size and existing slow turn (0.08 rad/s, about 79 s per revolution) are unchanged.
- Stand by the boarding deck at the base (within 16 m of the hub) to get the prompt "RIDE THE GIANT WHEEL (F)", or "(tap)" on touch. Pressing F or tapping it seats you in the lowest cab.
- While riding, that cab is swapped for an open carriage of thin bars of the same size and colour, and the camera sits at seat eye height inside it. Look around with the existing drag, mouse or stick look. On boarding the view faces east, out of the wheel plane. The carriage side rails sit low (knee height) and high, clear of eye height, so they frame the view without crossing it. Slim vertical window bars on each side frame the view, and the carriage floor is an open edge frame with the bench against the back, so looking down shows the ground below. The player position follows the carriage and __trainRiding stops the ground snap, so movement keys cannot walk you out.
- Exit with the "GET OFF THE WHEEL" button (44 px), or Esc or F on desktop. You are always put back at the base boarding spot. Opening the map also ends the ride there.
- Existing look limit: pitch stays within ±1.3 rad (about ±74°), as everywhere in the world. Yaw is free all round.

## v184 (preview only, 15 Dec 2026, kill switch IE_V184)
- Boat bows follow the drift. In the files the propeller, rudder and thrusters are at −Z, so the bow is +Z. v182 already turns that to the group's −Z (north at yaw 0). v80 moves the boats north and south and never yaws them, so the bow was backwards on the way south. v184 sets the group yaw from the movement. The people in the boats stay and turn with the hull.
- The modelled keel is the draught again. v182 had dropped the hull onto its lowest point and then sunk it 15 cm, which cancelled the keel already in the file. The file origin sits on the boat group. The river surface is y=0.08.
- The Market Gates parked bus at e −494.5, n 452 faces along the bay. The old box was 11 m north–south. The GLB is 12.2 m along Z and had been given yaw π/2, so the front (steering wheel at +Z) pointed east. Yaw 0 points that front south, at the dark end slab 5.5 m south of the old centre.
- Not done here: walking the Barnard east ramp, and watching the rotors on a GPU. v183's code for both is unchanged.


## v182 (preview only, 14 Dec 2026, kill switch IE_V182)
The flyable North Denes plane and helicopter keep their places and their flight. On a successful load their procedural meshes hide and a checked GLB is shown instead. The people in the existing river boats stay. The white box hulls of the first three are replaced.

- Light plane: vinish.dev, CC BY 4.0, 11,588 triangles, 295 KB, about 8.3 m long and 11.1 m span. File `assets/models/v182-light-plane.glb`.
- Light helicopter: vinish.dev, CC BY 4.0, 11,752 triangles, 271 KB, about 10–12 m. This is the size of the flyable helicopter, not an AW139 or an S-92. File `assets/models/v182-light-heli.glb`. The 16–19 m utility helicopter was not placed. Helipad 200291206 is a 6.8 m ring, and there is no surveyed offshore pad in the model.
- Fishing boat 11.9 m, speedboat 6.8 m, rescue boat 6.5 m, on the river cells v80 already uses. The rescue boat is an inshore RIB, not a Shannon (13.6 m) or a Trent (14.3 m).
- Harbour tug 29.7 m, only if `fx.waterHit` finds a stretch at least 40 m long and 16 m wide on those same river scans. Which cell it picks is UNCERTAIN. It does not move.
- Not placed, because there is no honest file or place: a Norfolk wherry, a steam drifter, and the wind-farm crew boat (the Outer Harbour is not in the model).
- Facing of every GLB (turned 180° so a +Z nose matches the v157 −Z nose) is UNCERTAIN. The boat waterline is UNCERTAIN.


## v178 (preview only, 14 Dec 2026, kill switch IE_V178)
Most mapped buildings had no height and stood at a flat 6 m. Newtown's gap-fill houses were identical blocks.

- Building height, where OpenStreetMap had none, is the Environment Agency 2022 last-return surface scan minus the bare-earth scan, 2 m tiles TG50nw, TG50sw and TG51sw (Open Government Licence). 8,193 footprints got a measured height. A house roof is a little under that scan so the ridge is not stacked on top of it. Anything OpenStreetMap already gave a height is left alone.
- The 300 guessed Newtown plots are not built. In their place are 432 building outlines from OS OpenMap Local (October 2026, square TG, Open Government Licence), only where the middle of the outline is not already an OpenStreetMap building. No names and no door numbers. 23 Sturdee and the Sturdee curve stay the hand-built terrace. The repeated blocks along those Newtown streets are not drawn on top. Jellicoe Road keeps the measured carriageway; the repeated terrace row there is replaced by those outlines.
- Ordinary house ridges follow the nearest street, so a row runs along the road instead of front to back. Roofs are slate grey, with some pantile, not a darker copy of the wall.
- The five walkers stay. They walk the pavement side of the mapped bus route, and step further out if a bus is on them.
- Street-name plates alternate between Newtown and the rest of the town, so the cap is not spent on Newtown first. The back of a plate reads the right way round. Plates and the letters on 23 Sturdee follow the ground height.
- The stop list says Fishermen's Hospital. The building is the mapped U, filled in as a low brick range with a red roof, not a thin red ring. The eaves height is still uncertain.
- Not in this pass, because they would be guesses: the Hippodrome, Merrivale Model Village, Wellington Arch, the town-wall towers, the Outer Harbour, and the Market Place wooden canopy. The bus and train models are unchanged.

## v177 (preview only, 14 Dec 2026, kill switch IE_V177)


## v183 (preview only, 15 Dec 2026, 1Bot V2; kill switch IE_V183)
- Rotor/propeller spin: v182 returned from its update once its clock passed 40 s, which also stopped the GLB propeller and rotor spins. world-v183.js keeps turning the v182 GLB propeller/rotors and the v157 procedural ones whenever nothing else turned them that frame, and never adds a second turn. Parts that never turned (parked procedural craft) stay still.
- Barnard east ramp walk surface: v181's delayed mesh shift is deferred (small hook in world-v181.js) and v183 applies the mesh shift and the matching walk-surface shift in the same frame. The walk query is moved back by the same 0..2.41 m lateral shift on the east ramp only (along > HALF). Deck, west ramp and underpass unchanged.
- Facing, checked from the GLB files: the plane propeller/nose gear are at +Z, the heli tail rotor at -Z (nose +Z), the boat propellers at -Z (bow +Z). v182 turns all of them by π, so the plane and heli noses point to local -Z like v157, and the boat bows point to -Z. The boats drift north-south with no heading, so bow direction is UNCERTAIN. The city bus nose is +Z (steering wheel, front wheels, front door); the Market Gates replacement kept the old ry π/2, so it lies east-west like the old 11 m block. Which end was the front of the old block is UNCERTAIN.
- Waterline: v182 seats each boat with its lowest point at the parent origin, then drops it 0.15 m. The hull bottoms are 0.44–1.2 m below y=0 in the files, so the hulls sit slightly in the water. The real draught is UNCERTAIN.

## v181 (preview only, 14 Dec 2026, 1Bot V2; kill switch IE_V181)
- Vehicles on phone and desktop: v175 only swaps a bus or the train to its GLB when the model loads with real meshes at a sane size (2–80 m), and keeps the procedural vehicle to fall back to. It reads the graphics level from the URL/saved setting before v116 sets it, so buses and train always get the same choice (on LITE the train used to get the GLB while buses stayed procedural). world-v181.js sets frustumCulled=false on every bus and the DMU, recomputes bounds after scale, and restores the procedural vehicle if a GLB turns out empty. Checked headless at 1280 px gfx=real (14 GLB buses + GLB train) and 390 px phone at gfx=real (same) and gfx=lite (14 procedural buses + procedural train). The real-device cause is UNCERTAIN.
- Barnard Bridge moved onto its real OSM way 36856986 (Barnard Avenue, bridge=yes, e-117.9..-92.7), over the old railway footway 156142990 at e≈-101. The e-63 siting was a guess about 40 m east. Deck 5.5 m over the path from the EA DTM 1 m (road 9.3–9.5 m AOD at both ends, cutting floor 4.0 m; UNCERTAIN because the DTM interpolates under the deck), 25.4 m level span, thinner slab and girders (soffit about 4.2 m). The stepped ramp slabs and per-step beige parapet blocks are replaced with one smooth embankment ramp each side. Deck yaw sign fixed (it was mirrored about 6°). The deck ground is ignored when you are below it, so you can walk the path underneath; draping callers that pass y=2 (track ribbons) stay on the ground.
- Underpass path, grass and palisade follow OSM 156142990; murals moved onto the two abutment faces (about 24.7 m apart, not two skins 6 m apart); the two extra concrete skins removed; palisade posts halved.
- Dirt track to the High School end now follows OSM 156142990 (old M&GN line, no surface tag, so dirt is UNCERTAIN) instead of a guessed line through houses.
- Airfield map stop (Airfield, heli + plane) beside the v157 helicopter on OSM helipad 200291206. The v157 heli and plane were still built at v180; there was just no stop to reach them.
- Checked, no change: the Barnard Field rider keeps his colours and sits on the ground (headless desktop); Barnard Field ground is flat (-0.08 everywhere sampled); Haven and Breydon decks are level from the side.

- v181 follow-up (14 Dec, preview only, IE_V181):
  - Vehicles: once v175 swaps in a GLB, the procedural bus or train is put back on show until the GLB has actually drawn (its meshes' onAfterRender on two rendered frames, with renderer.debug.onShaderError counted). Only then is the procedural one removed. If a shader error happens, or the GLB is in view but never draws within 5 s, the GLB is hidden, the procedural one stays, and the reason is written to window.__fx181.reasons. If it is off screen, both stay until it draws. Same on phone and desktop.
  - Barnard Bridge east ramp: it follows OSM 36856986 but the yellow approach follows 36856983, so the ramp end sat 2.41 m sideways off the approach. The east ramp pieces (embankment, tarmac, pavements, parapets) are now sheared sideways by up to 2.41 m, so the end meets the approach. The deck end is unchanged.
  - Static bus blocks: the v139 parked double-decker at Market Gates (e-494.5 n452, instanced) is hidden and replaced with the city-bus GLB, with a procedural fallback until the GLB draws. The v65 single-decker there is no longer in the scene, so nothing was added. The moving v138 buses under Market Gates are untouched.
  - The red double-decker at the bottom of Beatty Road (v69, e-224.5 n2638, merged by colour) is removed by collapsing its vertices.
  - Controls and hints: on touch devices, "(F)" and "[F]" hints read "(tap)" / "[tap]". Touch already has MOVE and LOOK sticks plus drag-to-look; desktop has keys plus drag.
  - Panels: the STOPS menu gets a 44 px × and closes on Esc, and scrolls with a max height. A HUD button under the minimap hides or shows the HUD panels.

## v180 (preview only, 14 Dec 2026, 1Bot V2; kill switch IE_V180)
Regression fix on v179 (Joe: v179 broke The Avenues pub and 26 Sturdee). Audit: gy-real-refs/regression-v179/REGRESSIONS.md, each claim checked in code first.

- OS outlines (v178) skip hand-built sites. 17 dropped by a baked list (assets/data/v180-drop.json, shapely): #65/#66 pub and forecourt, #11 palm terrace (west Sturdee, where 26 is), #9 Sturdee curve, #55/#61 Beatty Road east (v63 semis and mock-Tudor pair), #59 Beatty Close, #69/#70 Beatty Close row 1 (Esri z19: the v156 rows sit on the roofs, the OS outlines on the gardens), #194 reserved house, #21/#332 Cunningham flats, and #8, #269, #270, #337, #385 for overlapping OSM footprints by more than 20%. At run time, world-v180.js also drops any outline covering more than 10% of its area with those zones (pub, Beatty Close, curve, Cunningham, palm terrace, v63, v156 rows, community centre, reserved house, Jellicoe yard) or with a restored Sturdee/Chaucer plot (window.__handBuilt).
- The Street View Sturdee Avenue dressing and the v141 Chaucer Road houses are back, along with the Chaucer wall sign spot. v178's world-streets line-46 cut now skips only the plain filler blocks.
- Phone heights: phones load yarmouth-geo-lite.json (3,331 buildings) but the heights were numbered for the full 10,567. assets/data/v180-heights-lite.json re-keys them to the lite order by footprint: exact coordinates (1,853), else centroid within 1.5 m and area within 30% (561 more). Unmatched buildings use the default height. Footprints under 200 m² above 15 m fall back to the default (no towers). The geo files have no ids, so the footprint is the key.
- Flat roofs (|normal.y| > 0.97) are grey felt; only slopes get slate or pantile.
- v69 sets __v69Done in its catch too, so v115 roofs never wait 40 s.
- Kept: LiDAR heights, gap outlines, street-parallel ridges, lit slate/pantile, one roof per house, walkers giving way to buses, the Iron Duke prompt, CSP blob:, plates, Fishermen's Hospital, the Jellicoe rebuild, the double-tap fix.

## v179 (preview only, 14 Dec 2026, 1Bot V2; kill switch IE_V179)
Built on v178-heights (PR #42). Carries 1Bot's v177 (renamed world-v177r.js, IE_V177R: airfield grass, the v175 PBR shader fix, the Drive patches).

- Jellicoe Road re-measured on Esri z19 with the OSM centreline over it: the asphalt is about 13 m (n 2663–2676), not 30 m. The 2646–2663 strip is the south houses' front gardens, which v178's OS outlines now stand behind. The north street-front terrace is single storey, cream render under orange pantiles (Joe). Markings fit the real width: centre dashes, kerb zigzags and the zebra, no cycle lanes.
- One roof system: v115-solid no longer roofs the houses v69 already pitched (ridge along the street), nor the Jellicoe yard v177 roofs. Elsewhere in the centre (flat-capped town blocks) v115's tiled gable/hip roof stays, now sitting on the same LiDAR wall height as v69 instead of a generic 6/9 m, so it no longer floats or sinks. Its slate is mid blue-grey and lit, not near-black and unlit. UNCERTAIN: LiDAR is the top of the building, so those town roofs are about one roof-rise taller than real.
- v175's update was never called from world-fx, so the walkers (and v178's step-aside for buses) and the Iron Duke prompt never ran. Now wired.
- CSP: `blob:` added to img-src and connect-src. GLTFLoader reads embedded textures through blob: URLs, so the bus and train GLBs lost their textures on Netlify. The LITE graphics level keeps the light procedural bus and train (each GLB is about 5 MB); SOLID and REAL still swap.
- Ground: world-v179.js seats v178's Newtown outlines and any v130 fill or signs on the DTM (fx.earth.heightAt). v178 already grounds the v141 plates, posts and the 23 Sturdee graffiti.
- Debug camera hooks (`__fx177r.shot`, `__fx156.top`) exist only with `?dbg=1`.
- Not done (v180): Marine Parade and North Drive facades, greens re-check.

## v177 (preview only, 14 Dec 2026, kill switch IE_V177)


## v178 (preview only, 14 Dec 2026, 1Bot V2; kill switch IE_V178)
Built on v177-realism with Grok Build's v177-jellicoe (PR #40) merged in. 1Bot's own v177 module is renamed world-v177r.js (IE_V177R) so both v177s load; Grok's owns Jellicoe Road.

- Jellicoe Road re-measured on Esri z19 (OSM centreline overlay): asphalt is ~13 m, n 2663–2676, not 30 m. The old 2646–2663 strip is the south houses' front gardens. South house fronts now sit at n≈2647 behind ~11.6 m gardens. Street-front terrace on the north side is cream render under orange pantiles (Joe), single storey. Markings for the real width: centre dashes, kerb zigzags, the zebra; no cycle lanes. v115 no longer adds a second roof over the Jellicoe yard.
- Roofs (audit 2a): ridges run parallel to the nearest OSM street (street-dir.js, from gy-roads-v121), not along the longest wall. One roof system: inside the core, v115's tiled roofs cover houses and v69 keeps a flat cap under them; outside the core v69's pitched roof carries the ridge. v69 roofs are slate/pantile coloured, not wall coloured. v115 slate is mid blue-grey and lit (Standard, Lambert on lite), not black and unlit.
- Walkers (2b): v175's six walkers use OSM footways (v170-footways.json), back and forth, not the bus centreline. v175's update was never called from world-fx, so walkers stood at the origin and the Iron Duke prompt never ran; it is wired now. Clothes cover arms (no tattoos shown).
- CSP (2c): `blob:` added to img-src and connect-src so the GLB bus/train textures load. Lite gfx keeps the light procedural bus and train (each GLB is ~5 MB).
- Ground (2d): world-v178.js seats v141 street signs, the 23 Sturdee graffiti and v130 fill on the DTM ground (per vertex for merged batches, per position or instance otherwise). In town the DTM is ~-0.08 m, so the change is small; v69 skins were left as they are (shifting them would split them from v115 roofs).
- Jump list (2e): "Fishermen's Hospital".
- Debug camera hooks (`__fx177r.shot`, `__fx156.top`) only exist with `?dbg=1`.
- Not done (v179): Marine Parade and North Drive facades, greens re-check.

## v177 (preview only, 14 Dec 2026, kill switch IE_V177)
Jellicoe Road by the racecourse was a 7 m grey strip. The drone photo is a 30 m road.

- Asphalt runs n 2646 to 2676, from e -530 to e -90. Cycle lanes both sides, a hatched centre, zigzags, and a zebra at e -248 with belisha beacons and red blister paving. Markings sit on the asphalt texture, not on a flat grey box.
- The gap-fill houses that were standing in that carriageway are not built. The OSM yard north of the kerb is single-storey: pantile gables on the front row, barns behind, grey roofs further back. They are the mapped footprints, not new invented blocks.
- South of the kerb, unlabelled brick terraces with slate ridges, garden walls and a parking bay, broken at Hawkins Avenue, Cradock Avenue and Beatty Road. No house numbers.
- Jump: Jellicoe Road. Stands on the south lane looking west.

## v177r (1Bot's v177, renamed world-v177r.js in v178; kill switch IE_V177R)
Jellicoe Road looks like the road, and the houses are no longer black. (From v178 its Jellicoe road part only runs if Grok Build's v177 is switched off.)

- Jellicoe Road (OSM ways 1328334015, 458706433, 29992269, 1327498331; Esri z19; Joe's drone photo, looking west): 12.8 m asphalt carriageway with a hatched central median (chevrons, solid edges), one lane each way, dashed advisory cycle lanes with bike symbols, kerbs, 2.2 m concrete pavements, tall grey lamp columns on the south side, low red-brick garden walls with coping on the south side, green railing in front of the single-storey terrace on the north side (e -350..-280), zebra crossing with Belisha beacons and a buff block-paved apron. ambientCG CC0 asphalt/concrete/brick.
- North Denes airfield infield: mown grass over the satellite-visible grassland (no more blurry aerial ground between the runways).
- Fix (map-wide): the v175 world-space PBR shader used `worldPosition`, which three.js only declares with shadows or env maps, so it failed to compile on many devices (seen in SwiftShader). It now computes its own world position. Meshes dressed by v175 also get vertex normals, which turned houses black.
- Drive patches: jhios-v151-wellington-pier-compat.patch applied (SHA256 b22b07dd... verified). infinite-exchange-v144-residual-usability-policy.patch (bf8593bb... verified) applied apart from its IE_ALLOW_PEOPLE hunks, which would have hidden dancers, crowds and presence avatars and broken Manhunt multiplayer, against Joe's 14 Dec rule that people are allowed.
- Uncertain: OSM tags Jellicoe Road `cycleway=no`, but Joe's photo shows cycle lanes, so the photo wins. The zebra position (e -262) is taken from the photo, not OSM (OSM only has the pelican at the Caister Road end). Garden wall gate gaps are evenly spaced, not surveyed.

## v172 (preview only, 14 Dec 2026)
The bus you board is a hollow single-decker, not a solid red box.

- Size is an Enviro200: 10.8 m long, 2.47 m wide, 2.86 m high. Floor, seats, roof, windows, a door and a destination blind. The open-top 1C has no roof.
- You sit in a nearside seat and look forward. Drag still looks around the cabin. The wheels stay under the bus. Get off steps you onto the pavement side.
- It points along the road eight metres ahead, on the same mapped street centrelines as before.

## v171 (preview only, 13 Dec 2026)
Manhunt is in the town, not only a button.

- A board stands in the Market Place. Walk up to it and press F, or use STOPS. The button is still there.
- Hunters and runners are people on the streets. They walk the road centrelines. Hunters wait out the head start, then go to the last ping, not a live dot. Runners do not see the hunters.
- The town is the zone. The edge is only drawn when you are standing on it.
- Anyone else here is still asked. If nobody joins, the people on the streets are the other side.

## v170 (preview only, 13 Dec 2026)
The borough services that were still missing, on the same street graph. No straight lines through the blocks.

- 1 and 1A: Caister Road, Fuller's Hill, Market Gates, Southtown, Gorleston High Street, Lowestoft Road. They share that spine inside the model. 1A's Hemsby and Martham loop, and the run on to Lowestoft, are past the edge. The board there says so.
- 2: Market Gates, King Street, Barrack Road, Peggotty Road, Gorleston, Burgh Road. It carries on to Bradwell and the James Paget Hospital off the model.
- 3: the same way as far as Burgh Road, then on to Burgh Castle, which is also off the model.
- 7: Market Gates, Fuller's Hill, Caister Road, the Caister bypass. Then Filby, Acle and Norwich, off the model.
- 8: Caister Road, Newtown, Northgate, Market Gates, Southtown, Gorleston High Street, the Magdalen estate. Then the James Paget Hospital.
- 1C stays the open-top seafront bus.
- Each flag names the stop and lists every service that calls. The blind on the bus is the route number.
- The Rows and the other town-centre footways (OSM, 258 ways) are drawn and named: Kitty Witches Row, Market Row, the Victoria Arcade, and the rest. The big pedestrian areas that are already streets were not painted over.

## v169 (preview only, 13 Dec 2026)
The buses were straight lines between stops, so route 8 went through the buildings. They now follow the road centrelines already in the map (the v121 street graph). 1C stays on the seafront roads. 8 goes through the streets from Chaucer Road to Gorleston, including the long way round rather than across the blocks. The stop flags moved onto the road. The Iron Duke flag is on North Drive.

Nothing else was rebuilt. The viewpoint room, the murals, the Ocean Room curve, the Wherry line, the dunes and the earlier buildings are the same ones.

Other bus services are not in the road file as routes. They are not guessed.


The Wherry train was a straight line through the town. It now follows the real Wherry Lines from the station west across the north Breydon marshes (OSM), and stops near e=-2600 where the modelled ground runs out. It still goes on to Acle in real life.

- Drag to look on the train, the buses and the rides. The ride no longer turns your head every frame.
- Manhunt is in the world. Button at the bottom left. Classic or Infection, same rules as Scram: a minute to hide, a ping every 90 seconds of where runners were, a tag is getting close, 8 minutes. Other visitors are asked. If you are alone, bots play. No fee.
- A handoff note for the next session is in `references/HANDOFF.md`.
- Buses are still stop to stop, not every real kerb. That is the next routes pass.

## v167 (preview only, 13 Dec 2026)
The shot at the Iron Duke was preview 29. Each preview includes the one before it. This one is on top of that.

- The dune grass and the sand fade out at the edges. They no longer meet the promenade as a straight cut.
- Marram was a cone, and the size was also shoving it sideways onto the path. It is grass blades now, and it stays east of e 200, on the dune.
- Ocean Room is a smooth curve on the real footprint (OSM way 182377167, Pier Gardens), with a rounded top. The plain box stays gone.
- STOPS now lists the Iron Duke bus, Market Gates bus, the national rail station and Joyland. Stand at the flag and press F. The bus comes to that stop. You do not have to catch it driving past. B rings the bell.
- The 1C stop is on the promenade by the Iron Duke. The train is two white carriages with red doors. The tubs are round.

## v166 (preview only, 13 Dec 2026)
Murals faced the wrong way, and the Joyland one was off the promenade wall.

- They now face the street. East walls face east. The Joyland painting sits on the east edge of the park, from the corner at n 487 up to n 504, not at the south end.
- Each painting is new. It follows the real wall: the same words, the same colours, the same subjects (Temple Road gable, Snails, Northgate panels, Gorleston postcard, town-wall underpass, Pleasure Beach run). The press photographs are not used as textures.

## v165 (preview only, 13 Dec 2026)
Audit against the placements from before this session, and against the real ground.

- Ocean Rooms: the plain box, the arcade box, the Cliff Hotel box and the stair slabs are gone. They were sitting on top of the curved building that was already there.
- Community centre: route 8 was stopping at e -80, n 2400, which is the south wall of the centre. That bus was the block. The stop is now on Chaucer Road at e -40, n 2488, clear of the building. The centre's own brick and pitched roof are untouched.
- Marram: only east of e 178, which is the dune side of North Drive and the waterways. It no longer grows on the road, the pavements, Jellicoe, or the Iron Duke. The Iron Duke brick, the tarmac and the dune texture are not replaced.
- Pleasure Beach: the row of grey shed blocks is gone. The roller coaster, Big Apple, Gallopers and Sky Drop stay.
- Town Hall: the extra pots are gone. The planted bed and shelter from the earlier front stay.
- The guessed North Gate arch and the four figures in the street are gone. The King's Arms mural still shows the gate and the nurses.

## v164 (preview only, 13 Dec 2026, kill switch IE_V164)
- Joyland rides are no longer fixed-speed loops.
- Tyrolean Tubs: Horace Cole's powered Virginia Reel. The motor holds about 2 m/s on the metal climb. On the drops the tub freewheels under gravity, capped so it stays a children's ride. Curvature of the trough kicks a loose tub into a spin, and the spin reverses when the bend reverses. A tub behind another one will not run into it.
- Spook Express: chain lift, then it coasts. Speed comes from height.
- Snails: slow electric scenic on a path through the park. They bank into the bends. They do not spin. The old circle of snails is hidden.
- Pirate ship: a driven pendulum (about a 4 second swing), not a sine wave.
- Jet cars: powered circle inside the mountain. The lean is v²/rg.
- F beside a tub, a snail or the Spook Express car to ride it. F to get off.

## v163 (preview only, 13 Dec 2026, kill switch IE_V163)
- Seafront land train is solid now (cream carriages, red engine), and it turns at Pleasure Beach instead of running out to the harbour mouth. Stops: North Drive, Venetian Waterways, Britannia Pier, Joyland, Tower, Wellington Pier, Pleasure Beach. Board it the same way as before.
- National railway: a Greater Anglia unit shuttles the Wherry line from the station throat west, then south toward Breydon, as far as the map goes. The line to Norwich continues off the map. F at the platform to board, F to get off.
- First buses, two on each route, running back and forth. 1C open-top along the seafront. 8 from Newtown via Salisbury Road, Northgate, Market Gates, the Town Hall, Southtown and Gorleston High Street. They pause at the stops. F to board when one is there. B, or the BELL button, rings and puts you off at the next stop.
- Giant Wheel checked: the disk faces the beach and Marine Parade. Left that way.
- Town Hall: eight planted pots along the Hall Plain front. The route 8 stop is the Hall Quay stop.
- Joyland: Tyrolean Tubs and the Spook Express can be ridden (F). Balloon wheel faces the beach. Pirate ship, Neptune's Kingdom front.
- Pleasure Beach: wooden Roller Coaster, Big Apple, Gallopers and Sky Drop can be ridden. The other current rides are on the lot as working models (Dodgems, Cups, Dumbo, Family Star, Whirlwind, Disko, Lightning 360, Yo-Yo, Pendulum, Haunted Hotel, Ghost Ship, Fun Factory, Floaty Boaty, Raft, Reverse Time, Twister, Polar Express, Snails and Fairy Tales, Bonanza, 4D cinema, Monorail). The log flume is not there. It has gone.
- Gorleston: Cliff Hotel on the cliff, steps down to Ocean Rooms and the amusement arcade on the lower ground.
- Dirt track, unpaved, from the south side of Barnard Bridge across the field to Great Yarmouth High School (now Charter Academy), passing behind the Morrisons opposite the Golfers Arms.
- Routes are stop to stop. They do not yet follow every side street. The whole town is not finished in this pass.

## v162 (preview only, 13 Dec 2026, kill switch IE_V162)
- Station portrait is back on the concourse front, even though it was painted over in April 2026.
- Fire station, Friars Lane (v139 footprint): walk up and press F for the mess room. The mural is on the inside wall, motto AESTIMEMUR AGENDO, old engine and new engine. F again to leave.
- Minster: F at the west end. Nave, columns, pews, and the community fabric hanging on the north wall. F to leave.
- Marram: thick on the dunes from the Newtown end down to halfway along the Venetian Waterways (about n 1424). South of that, the main beach is left almost bare. The Pleasure Beach wall tufts from v161 stay.
- Mowing stripes drawn only on the soccer pitches. Racecourse turf and infield stay two different solid greens. Cemetery spacing and garden fences are unchanged.
- South Quay underpass: grass banks either side, not paved.
- Portuguese pavement: about 30 m2 of black and white calçada on the Christchurch piazza, King Street, with the 1386 alliance date.
- North Gate: a flint arch across Northgate Street just north of the King's Arms. The exact old footing is UNCERTAIN.
- Four plain nurse figures (no faces) on a plinth in front of the King's Arms mural.
- Joyland Snails: five shells circling the green mountain, the 1949 ride, separate from the promenade mural.

## v161 (preview only, 13 Dec 2026, kill switch IE_V161)
- Reprezent Project murals, redrawn from the published paintings and put on the walls they belong to. Press photos are not stored in the repo.
- Temple Road gable (Welcome to Great Yarmouth), east face of the building beside Market Gates (OSM 175506390). Exact house end UNCERTAIN by a few metres.
- Joyland promenade wall, east face of way 175853187 (I heart Great Yarmouth / Snails).
- King's Arms, 229 Northgate Street (way 233704862), south wall: Welcome to Northgate, three panels.
- Seabreeze Cafe, Pier Gardens, Gorleston, east side of the corner house.
- South Quay underpass at Nottingham Way (bus stop 52.602753, 1.726544). OSM has no tunnel way, so the mouth is UNCERTAIN by metres. Banner plus the town-wall painting inside.
- Pleasure Beach east wall (way 179321094, beach side, about 446 m; the jam was reported as 500 m). Six redrawn panels at the south end. The rest of the wall is the dark wall, not invented copies of the other artists. Marram tufts on the dune side.
- Not placed: the Queen portrait at the railway station (painted over, April 2026), the fire-station mural (indoors, mess room), the Minster fabric hanging (indoors).

## v160 (preview only, 13 Dec 2026, kill switch IE_V160)
- Joe: brand logos, names, private homes and people are allowed from this point. This pass does not add logos or people. Gravestones are not given invented names.
- Racecourse (OSM relation 3118342, rings already in newtown-extra.json): the turf between the rails and the infield are now solid grass. The old green was a 22% transparent sheet under the ground texture, so it did not show. Rails and the Lord Nelson Stand are untouched.
- Cemeteries: the v147 grid (a stone about every 4.3 x 2.7 m) is hidden. The same three OSM yards are grassed and relaid much thinner (about 14-20 m apart, more than half the slots left empty) with mixed stones: headstone, cross, ledger slab, box tomb, round-top. More yews. Paths, buildings and the yard edge stay clear.
- Bure Park (way 200289880) and its pitch-and-putt (way 200290435).
- Bure Academy field: unnamed recreation_ground 232263537 immediately beside the school (way 36884473). The school outline itself is not painted, so the building stays visible. Identity of the field UNCERTAIN (OSM has no name).
- The small park on the Fisher Avenue side of that field: playground way 231889431.
- Viewpoint room untouched.

## v159 (preview only, 13 Dec 2026, kill switch IE_V159)
- Greens pass, from OSM footprints only (api.openstreetmap.org, 13 Dec 2026). No standard-size template laid over a different field.
- Beaconsfield Recreation Ground (way 175892879) and its four soccer pitches (175892875, 175892877, 175892878, 175892887): mown fill, touchline on the mapped edge, halfway line and a 9.15 m centre circle only where the pitch is a clean four-sided ring wide enough. Penalty boxes not drawn (not measured).
- Wellesley cluster: Great Yarmouth Town FC pitch (423113523) the same way; OSM calls the surrounding grass Sandown Recreation Ground (179575394). Athletics runways and sand pits that OSM maps here are drawn (tartan / sand). East Stand building left to the existing mesh.
- Barnard Bridge playing field: unnamed recreation_ground 231992912, about 70 m north of Barnard Avenue. Grass only. Identity UNCERTAIN (OSM has no name and no pitch ways, so no lines).
- Charter Academy fields (175893140, 175894701) and the soccer pitches on them.
- Yarmouth Stadium: grass inside the mapped greyhound inner rail (1232404809) plus that rail. Stands and the motor track are not in this pass.
- Bure Academy: not painted. OSM has the school outline and no pitch polygon; filling the outline would cover the building.
- Viewpoint room, Newtown, the airstrip surfaces and the piers are untouched.

## v158 (preview only, 13 Dec 2026, kill switch IE_V158)
- Arena Tower viewpoint room: windows are opaque again (solid blue glazing, same blue as the tower). The v152 interior is unchanged: dark carpet with the gold pattern, round wooden tables on dark pedestals, wooden-armed chairs, white frames, dark-red skirting, cream band, both entry portals and both return pads.
- Frame outside the panes (white surround, blue mullions, cream sill, head rail) is opaque from inside the room only. The street side of the tower is unchanged.
- v151's simpler bench room stays off. Newtown, the airstrip, Wellington Pier and the gasholder are untouched. `IE_V158=false` puts the see-through panes (opacity 0.1) back.

## v157 (preview only, 12 Dec 2026, kill switch IE_V157)
- North Denes airfield (Caister Road) from OSM: grass runways 09/27 (way 36365401, 30 m from Esri z18) and 18/36 (way 36365285, 25 m), grass + concrete taxiways, apron 200291793 (concrete), three helipads with yellow rings and H; white threshold marks at both 09/27 ends (seen on the satellite). Surfaces follow the terrain; no collision added; existing OSM hangars untouched.
- Procedural light aircraft (Cessna-size, parked on the apron) and helicopter (on helipad 200291206). Walk up, F / tap: FREE FLIGHT (W/S speed, A/D turn, R/F or arrows climb; on-screen pad on touch) or AIR TOUR (racecourse, Newtown, seafront, Britannia + Wellington piers, river at Haven Bridge, Market Place, Minster). Esc / button = auto return, landing, taxi back, player set down beside the aircraft.
- Flight never below 50 m above ground (Nelson's Monument ~44 m), soft ceiling 400 m, map edges steer back. Uses the train's riding flag, so walking/ramps/portals are untouched when not flying.
- New `references/` pack (rules, versions, roadmap, area notes, arcade doc list).

## v156 (preview only, kill switch IE_V156)
- Community centre bay: low curved brick wall (1.13 m brick + coping = 1.25 m, car-scaled) measured from Esri z19 + Joe's satellite; west leg e -112.3, run along n 2405 to the centre's original OSM west wall (OOPS! kept). Paved one-car bay, small green west of centre, lawn north of centre.
- Two grey concrete bollards (0.9 m) in the west alley at the satellite white-dot spots.
- Bungalows rebuilt: row 1 (two blocks, south of centre, back gardens) and row 2 (two blocks + angled west wing facing Bill's flats across Beatty Close). Old v154/v155 guesses and the world-streets Beatty bungalows switched off under IE_V156.
- Tall Beatty flats brick L-wall (v109 skins) stays removed.

## v155 (preview only, 12 Dec 2026) — Joe's v154 review
- Kill switch `IE_V155=false`.
- Beatty Close tall L-shaped brick wall: two misplaced v109 facade skins hidden (material kept).
- Community centre back on its OSM footprint; grass west of it where the v154 wing was; OOPS! back on the original west wall.
- v154 40 m wall replaced by a low (1.1 m) curved brick wall around the small paved bay south of the centre's east half.
- v154 3 bollards removed; 2 low pale concrete bollards on the alley west of the parked white van (estimated).
- Bungalows: v154 row kept; second row is the existing Beatty Close north-side bungalows.

## v154 (preview only, 12 Dec 2026) — Joe's v153 review: bollards, wall joining the community centre, bungalow plot, Beatty Close brick wall
- Kill switch `IE_V154=false` (new `world-v154.js`; gated edits in `world-v153.js`).
- **Bollards:** the guessed v153 pair flanking 23's rear gate is removed. Placed 3 posts (0.9 m, dark steel with white band) on OSM bollard node 9066153701 (e -117.1, n 2405.3) on the alley beside the west end of the community centre. Count, spacing and colour are an estimate.
- **Community centre west wing:** Google satellite shows the centre running west to about e -111.5 (OSM footprint stops at -95). Added e -111.5..-95, same brick and roof; OOPS! and the grated window move to the new west wall.
- **Wall joining the centre:** 1.2 m brick wall along the north side of the elderly bungalow plot, from the centre's new south-west corner east to e -71.
- **Bungalow plot:** single-storey row e -124.5..-81.5, n 2384.5..2394.5 from satellite proportions (not in OSM), with gardens; no labels or numbers.
- **Beatty Close brick wall:** the v153 Sturdee rear boundary (17 brick segments down to n 2368) is now brown close-board timber.

## v153 (preview only, 12 Dec 2026) — Sturdee terrace extended to the pub alley, rear of the mid-terrace, Newtown gardens + fences
- Kill switch `IE_V153=false` (new `world-v153.js`, baked data `assets/data/newtown-gardens-v153.json`; gated edits in `world-v131.js`).
- **Missing Sturdee houses:** the v131 row now runs SW along the OSM Sturdee Avenue way (nodes -174,2396 and -191,2388) down to the Beatty Close mouth (the alley beside The Avenue pub): 8 more houses (17 in all), same 5.9 x 8.1 m footprint and 5.9 m spacing as the existing row, nothing stretched. UNCERTAIN: OSM has no building outlines or housenumbers on the Sturdee curve (re-fetched Dec 2026), so the real count/width cannot be read from OSM; the row's own proportions are used. All 17 footprints tested against every OSM/baked footprint and road: 0 overlaps. The two stray approximate Beatty Close blocks (already hidden in the world) are ignored.
- **Rear of the mid-terrace:** the old 5 m rear plot is replaced by a full-depth garden (to the OSM service lane behind the row, minus a 2.4 m walkway), timber party fences, a 1.8 m brick rear wall with a 2.6 m gate gap and brick piers, and two steel bollards flanking the gate. A and J graffiti (v141), the extension and the no-people bedroom are untouched. UNCERTAIN / guesswork: wall height, bollard spots and garden depth come from the OSM lane geometry and the earlier rear notes, not from a survey or the (undelivered) video description.
- **Lore label:** floating "JOE'S OLD BEDROOM" over that house, same label style as the other lore labels; no number, no street. No other house is labelled.
- **Newtown gardens + fences:** 521 rear gardens (patio strip + lawn) behind the OSM semis/houses and the v130 fill plots, 1.8 m brown close-board fences between and behind them (1,301 runs, merged vertex-colour meshes in 160 m cells, distance culled 420 m / 260 m LITE; no per-fence objects). Garden depth stops at the first building, road, lane or path, with a 2.4 m walkway left behind the rear fence. OSM has no garden/fence ways in this area (only barrier=wall on the racecourse edge, left alone).
- **Collision:** fences are 0.7 m thick solids (feet below 2.4 m), with 2.6 m gate gaps (547 gaps, each checked clear of every other fence at the 0.8 m walking radius). A raster flood fill with the 0.8 m walking radius checked that every garden can be walked out of; sealed pockets got extra gaps and 7 that still could not were dropped. Fences cross no building footprint and no carriageway (checked offline).
- Not done / uncertain: back gardens behind buildings that exist only as modelled landmarks are not generated; fence posts are only at ends and gates; ground is assumed flat (y 0).

## v152 (preview only, 12 Dec 2026) — tower viewpoint redo + Victorian gasholder
- Kill switch `IE_V152=false` (new `world-v152.js`; the v151 drum room and lift pads are skipped while v152 is on).
- Exactly two entry portals, both instant: seafront entrance of the tower complex (ground level, seafront side, about e -3.2 n 109.2) and the car park deck (east of the shaft). Each puts the player inside the top room.
- Inside the room two return pads: orange = back to the car park deck, green = back to the seafront entrance. Portals only fire after the player has stepped off them, so arriving never bounces back.
- Windows are see-through (opacity 0.1, depthWrite off, no fog); white frames with 3 panes per side, dark-red skirting, cream band above, dark ceiling, dark carpet with gold pattern, round wooden tables on dark pedestals, wooden-armed chairs, optional CCTV stickers. Collision: window band (octagon clamp) and furniture.
- Gasholder No.172 (Barrack Road, Grade II, Historic England 1096789; listing 52.59433, 1.7303; OSM way 201986059 centre e -418, n -1013): 14 columns (listing; Joe's photo read about 16), 3 tiers of lattice girders, rusty brown, dark tank with pale flat top, fence. Listing: about 29.8 m diameter, about 29 m high. Collision on the base. The OSM silo footprint is hidden.

## v151 (preview only, 12 Dec 2026) — ramp at speed, parapets, tower viewpoint room, Wellington Pier, Market Gates open
- Kill switch `IE_V151=false` (new `world-v151.js` plus small gated edits in v69/v77/v80/v81/v138/v146/v149/world-fx).
- Ramp: ground rule relaxed (foot within 1.5 m of the surface keeps you on it), per-frame snap up to the surface and a region clamp (deck inner edge, ramp strip, landing) so run speed cannot drop you through or off. Deck/ramp parapets get visible concrete coping + posts, plus a landing end wall (the south end of the landing had none).
- Atlantis/Arena Tower: the opaque drum glass is replaced by transparent glazing; enterable viewpoint room (floor, ceiling, rail, benches, binoculars). Lift pads: street front (east of the teal front, about e -6.5 n 109.5), car park deck (east of the shaft) -> room; two down pads inside. Walk on a pad ~0.7 s. Heights unchanged (4-storey block untouched).
- Wellington Pier: arcade (OSM 175660991) and Wellington Bowl (OSM 175661506) rebuilt on their real footprints (cream render, pale-green barrel roofs, twin towers on the Bowl, from the 2026 Wikimedia aerial). The old stand-ins (v69 pavilion, v77 deck/head 100 m east of the real pier, v80 head massing) are off; spawn moved to the real pier neck. UNCERTAIN: wall/roof heights, windows, kiosk colours, sign positions, the walk-through gateway.
- Market Gates: skin walls across the lane mouths and the grey side walls inside the undercroft removed; pillars, lanes, slab and building above unchanged; collision there is still only the real pillars.

## v150 (preview only, 11 Dec 2026) — review fixes + 4-storey block
- Kill switch `IE_V150=false` (fixes live inside `world-v149.js` behind the flag; new `world-v150.js` handles the banner label and lite link).
- Ramp landing walk surface now runs in to the deck edge (d 0 to 0.35 m gap closed) across the 6.5 m opening; render surface extended the same way, no size change.
- Rear brick outer face is at 0.30 m: door panels now 0.31-0.35 m, red fire box 0.31-0.42 m (were behind the brick).
- Hazard stripe loop counted the wrong way (zero segments); now counts up.
- Deck fascia overhang trimmed at the ramp opening (south end of the west edge) to stop z-fighting with the landing.
- Error banner shows the active build (v150); "TRY LITE MODE" keeps existing query params (v, xmas) and adds lite=1.
- Joe: residential block is 4 storeys above the deck, not 5. Same storey height (3.1 m), so top drops from 24.5 m to 21.4 m; one row fewer of windows/doors/balconies. Deck, tower, footprint, fronts and ramp unchanged.

## v149 (preview only, 11 Dec 2026) — rooftop car park deck, rear + ramp, tower recolour, Street View fixes
- New `assets/js/world-v149.js` (kill switch `IE_V149=false`). The Atlantis Tower and its block stand on the flat rooftop car park of the Tower Complex (OSM way 176937085; its east face is the v148 shopfront row). Deck height 9.0 m = ESTIMATE (~2 storeys; the OSM building extrudes at 9 m). Tower unchanged in height (spire tip ~55 m from ground, shaft base at the deck).
- Deck: dark-grey slab with a deep overhanging fascia band on slim round columns, low parapet, white dashed bays, yellow arrows, parked cars, lamp posts. Block rebuilt on the deck: 5 storeys (15.5 m, ESTIMATE), dark grey-blue cladding, glass-balustrade balconies, dark soffit band; charcoal-brick rear with 4 pairs of small square windows per floor, recessed white-door strip, small metal balconies on the north corner; antenna masts. Old v146 block skipped behind the flag.
- Rear (west) face: red/orange brick + grey piers + band, big dark window, hazard stripe, gate with spiky guard, grey box, louvre vent, mesh cage + red fire box, dark double doors. Access ramp (3.6 m wide, ~22% gradient = ESTIMATE, 46 m long) runs along the rear from the north end up to a landing on the deck at the south-west corner, with grey concrete parapet.
- Walkable: ramp + deck via `__groundParts` (ramp/deck only lift you if you are already at that height, so the pocket under the ramp stays at ground level); the deck outline is a collision corridor whose `fx.corrSolid` keeps the building solid at ground level and makes the deck edge a wall (open at the ramp landing). No vehicle engine exists, so "drivable" = vehicle-sized geometry only.
- Street View (Apr 2018) fixes in v148 fronts: Gold Rush is now a low single-storey yellow arcade ("GOLD RUSH" fascia, red/yellow CASINO badge at the north end) with the cream 3-storey Victorian (sash windows, two-storey corner bay + balcony) rising behind; Caesar's Palace is three ornate red-and-white gables with turret pinnacles on a cream front. The v148 12 m gothic/stepped-gable blocks are gone.
- Tower recoloured: cream shaft, blue glazing, tan/gold cap, blue-grey struts. v146 tower, v148 fronts and v149 meshes are re-skinned to baked-shade Basic materials (dimmed at night) so REAL mode no longer turns them black.
- The "VIPER ROOM GY" panel was hanging under the tower-top card; it now sits on the Tower Complex front (south end of the teal frontage) at ~6 m, scaled 0.55; its content, link and tap action are unchanged.

## v148 (preview only, 11 Dec 2026) — Marine Parade ground-floor frontages by Atlantis Tower
- New `assets/js/world-v148.js` (kill switch `IE_V148=false`). Fronts face east to the sea, placed on the OSM east edges; photo left = south, right = north (camera on the seafront looking inland).
- South to north: Victorian red-brick shop with orange awning (no. 24, OSM "Fish & Grill"; identity UNCERTAIN); light-blue 4-storey hotel-style block (unnamed way 176982453; UNCERTAIN); Silver Slipper 26-30 (CONFIRMED) with blue fascia and lit pink SILVER SLIPPER fascia over an open lit arcade; Mission (OSM bar) with blue "SILVER ..." fascia (UNCERTAIN); The Mint 31 as the terracotta windowless block with warm uplights (name CONFIRMED, photo match UNCERTAIN); teal frontage with white stylised strokes sign and lit entrance under the tower complex, 32 (business UNCERTAIN); Caesar's Palace 33 with 5 cream stepped gables and pink/purple neon tubes (name CONFIRMED, match UNCERTAIN); green fascia with red round logo (unnamed strip; UNCERTAIN); Gold Rush 35 as cream ornate gothic with pinnacles (name CONFIRMED, match UNCERTAIN).
- Street furniture: lamp posts with diamond banners, bollards, bins, black info board, Union Jacks on the promenade, a few static cars and pedestrians.
- Seatrax tree (v145): boom tip raised to 41.2 m, star centre 1.9 m above the tip (star top ~43 m, ESTIMATE from Joe's photo: tree ~4-5x the 3-4 storey terraces across the river); crane moved in to ~6.5 m from the centre so the boom is steeper; anchor ring tightened from radius 10.2 m to 6.0 m (base spread ~12 m, ~0.29 of the cone height).
- Old ground-floor fascia boards on the tower's prom face (Buddha Club, Tower Bar, Subway; world-v69 + world-fx sign labels) are hidden while v148 is on; `IE_V148=false` brings them back.
- Viper Room panel untouched. Plain Lambert/Basic + canvas sign boards, so it shows in every graphics layer.

## v147 (preview only, 11 Dec 2026) — real heights, Market Gates, graves, HUD tidy
- Heights (estimates, no published figures found): Atlantis Tower shaft top 34 m, drum 36-41 m, spire tip ~55 m (adjacent hotel block antennas in planning papers used as scale); Seatrax tree star top ~30 m (Mercury: "among the tallest artificial trees in the UK"; Liverpool ONE 30 m, Cheshire Oaks ~27 m). Tower turned to -5 deg (street axis) with the apartment block on the west/inland side.
- Market Gates (`world-v138.js`): three covered OSM lanes (Regent Blvd PSV north, Temple Rd PSV south, Temple Rd general south), 5.05 m ceiling (16'6"). Lanes and footways walkable; only pillars (`fx.corrSolid`) and real walls collide. Buses follow a Catmull-Rom path with heading eased from axle points.
- Graves (`world-v147.js` + `assets/data/v147-graves.json`, baked by `tools/build-v147-graves.py`, OSM ODbL): graves are placed only inside the real OSM cemetery polygons, >= 2.6 m from the edge, clear of footways/roads/buildings/water. Old Cemetery (way 175643707, includes the St Nicholas' Minster churchyard side) replaces v64's rectangular grid that spilled over the housing streets. Gorleston Cemetery (way 219454768) and Gorleston Crematorium grounds (way 219457862, sparser) filled with rows of stones on earth mounds plus a few yews. `IE_V147_GRAVES=false` restores v64's old grid and drops the new graves.
- HUD (touch): header link clipped between PLAYLISTS and the minimap (no overlap), 44 px close button, new always-visible `GFX · <layer>` chip beside MENU that opens the menu on the GRAPHICS switcher. Features unchanged; the graphics switcher already lived inside MENU on phones (it is not removed), the welcome modal covers everything until Start/Enter is tapped.
- Magdalen Way shops: not touched this pass (next pass).

## v146 (preview only, 11 Dec 2026) — Atlantis Tower ("Arena tower") rebuilt
- New `assets/js/world-v146.js` (kill switch `IE_V146=false` restores the old tower). Real name: **Atlantis Tower** (OSM "Oasis Tower", way 176937091; "The Tower Complex", 32 Marine Parade NR30 2EN; built 1965). Sources: Great Yarmouth Mercury Apr 2026, EDP 2016, SIA sale particulars, OSM.
- Position: OSM octagon centre e=-23.5 n=110.5 (old model e=-25 n=107, unrotated). Turned 11 deg to match the octagon edges and the complex outline.
- Built: beige square shaft with vertical dark glazing strips and a big arched window on each face, splayed neck, octagonal glazed observation drum with blue mullions and cream sill, curved teal iron brackets under the drum, broad shallow octagonal roof with thin spire, 6-storey grey/brown block with balconies on the SOUTH side (per Joe's photo), warm night glow on the strips, drum and block windows (follows day/night).
- Old tower shaft/crown (world-v69), old inland flatblock (world-v69) and old stand-in boxes (world-fx) are skipped unless IE_V146=false. Ground-floor fascia boards kept. Label sprite changed to "ATLANTIS TOWER".
- UNCERTAIN: height (no published figure; antennas to 26.3 m on an unknown roof; model spire tip ~50 m, old ~70 m), block extent/height/balconies, teal vs blue brackets (reference frames look blue).
- Cache-bust bumped to ?v=146.

## v145 (preview only, 11 Dec 2026) — Seatrax Christmas tree
- New `assets/js/world-v145.js` (kill switches `IE_V145=false`, `IE_V145_SEATRAX=false`). Seatrax UK yard, Portland Wharf, Southtown Road (NR31 0JJ), west bank of the Yare, south of Haven Bridge. Centred e=-742 n=-457 (~52.5994N 1.7255E), ~23 m inland of the OSM river bank. **Exact spot UNCERTAIN** (postcode centroid only; nudge `SITE`).
- Yard (always shown): yellow/green lattice-boom crawler crane (boom ~24 m, tip 25.4 m, A-frame + pendants, cab, counterweight), six anchor pipes on ballast blocks, 3-2-1 stack of long pipes, flatbed lorry + artic low-loader carrying lattice boom sections, green portacabin. Solids for crane, lorries, cabin, pipe stack.
- Tree (1 Dec - 31 Jan, visitor's local month 12 or 1): six emissive green light ropes from the boom tip to the pipes (bulbs + glow points), spinning gold 8-point star, green glow pool on the quay and shimmering green reflection streaks on the river. Out of season the crane is a plain yard crane (no lights, no star).
- Override for previews: `window.IE_V145_XMAS = true|false` or `?xmas=1` / `?xmas=0`.
- All plain meshes / Points / basic materials (no sprites, no shadows needed) so it shows in every graphics layer. Cache-bust bumped to ?v=145. Source: Great Yarmouth Mercury (six strings from the jib, star on top); lorry/cab colours generic, not livery.

## v144 (preview only, 9 Dec 2026) — Joe's Town Hall / speckle / Haven Bridge report
- Town Hall: clock tower, Dutch gables, pediment and the planted-bed front moved from the SW river face to the NW principal (Hall Plain) elevation P[3]->P[4]. Checked against Joe's east-facing Hall Quay Street View: the tower bearing (~95 deg from the camera) only fits the NW face. Footprint unchanged. IE_V144_TH_OLD=true restores v140.
- Speckled fronts: v127 only swapped v69 facade skins to the brick/plaster shader at 4-28 s after load; skins that streamed in later stayed on the facade69 window shader (the TV-static pattern). The swap now keeps running every 8 s up to 10 min. IE_V144_BRICK=false restores the old cut-off. Cause likely, not walked.
- Bridges: the v114 terrain height was pushed onto __groundParts in load order, so when the DTM images arrived before yarmouth-geo.json it sat ahead of fx.bridgeH and returned the ground under Haven / Herring / Breydon / Vauxhall / Acle decks (also piers). Terrain is now tagged and kept last. IE_V144_GROUND=false restores. Cause likely (load race), not walked.
- People, NPCs and visitors untouched. Star Hotel left as mapped.

## v143 (preview only, 9 Dec 2026) — kill switch IE_V143=false
- JHIOS Office: Enter / F open and exit it (was click only); room widened 40x32 -> 48x40.
- YouTube: new ✕ CLOSE on the panel (and a round ✕ on the minimised panel) stops and clears the video; bottom-bar ✕ now stops too. ▾ MINIMISE unchanged.
- Arc Cinema: door sign reads SHOWTIMES; door prompt = ENTER + SHOWTIMES link (greatyarmouth.arccinema.co.uk/whatson); simple empty interior (foyer, concessions, Screen 1). No film playback.
- Venue links: Joyland (joyland.org.uk) and Pleasure Beach (pleasure-beach.co.uk) proximity buttons. Others skipped (no confirmed URL in repo).
- Market Gates: walk corridor extended through the Regent Road mouth (under the curved glass), the south apron mouth and the north mouth (UNCERTAIN, not walked).
- Giant Wheel: opaque low-poly wheel follows the NEON wheel so it shows on every graphics level.
- Wellington: v69 transparent Winter Gardens glasshouse stand-in (0xbfe4ff, 0.35) hidden.
- CERN + Dance rooms: beam pipe, detector, control desk, cryo tanks, cable trays / sand floor, standing stones, fire-pit rocks, logs, torches, night sky. Figures untouched.
- Disclaimer boards removed ("not a real venue", "not a real fire site", FICTION tags on hatch/portal/game room).
- People figures left exactly as they were.

## v142 — tiny tidy (preview only)
Module `assets/js/world-v142.js`; kill switch `IE_V142=false`. Stale "3D world did not start" banner now clears once the world runs (footer said v40, now v142); graphics panel nudged right of the floating ? button on desktop; duplicate v141 Nelson's Monument off (Britannia version from v85 stays). Skipped as UNCERTAIN: map-jump misfires, Britannia Pier players (v141 already ungated).

## v141 — Joe's v140 walk-through fixes (this pass)
Joseph (7 Dec): "Massive improvement, still lots missing". Preview only; main is still v130. New module `assets/js/world-v141.js`; kill switch `IE_V141=false` restores the old behaviour everywhere.

- **Floating music players on every graphics layer:** v116 hid every cluster/orbit/feature/screen/track panel outside NEON and v116's `catalogNeon` filed them as neon; fx.js also gated them on `__gfx==='neon'`. They now stay visible (and playing, same positions) on LITE/SOLID/REAL and low/auto graphics.
- **Street-name signs, root cause:** v130 picked the first vertex of each name inside a 30 m bucket, so a plate could stand on a different street; v131 and world-streets also hard-coded names. v141 takes the name from the nearest OSM street (`gy-roads-v121.json`) and only places a sign if that street really is the nearest at that spot. Beatty Close flats gable now resolves to Beatty Close (7 m), the N-S flats to Cunningham Avenue (OSM runs Cunningham Avenue right along them).
- **Sign style:** low wide white plaque, black border and lettering, two silver posts in the ground at the kerb, or flat on the wall where a building stands at the corner. Caps 90 phone/LITE, 220 desktop. Colours in one `SIGN` constant at the top of world-v141.js.
- **Graffiti:** A and J removed from the community centre (OOPS! stays) and sprayed around the rear upstairs window of 23 Sturdee Avenue (two plain rear windows added; the left one, over the extension). No text names the room.
- **Houses:** Chaucer Road houses now 2.6 m a storey (5.4 m, was 6.2 m flat slabs) with pitched slate roofs, chimneys and party walls; v130 gap-fill plots get pitched roofs along the long side. "Lewi G's house" could not be isolated in the data (partial).
- **Landmarks (UNCERTAIN heights/roofs):** Fisherman's Hospital (OSM 175649064), Nelson's Monument (OSM 201845724). Custom House skipped: not identifiable in OSM.
- Cache-bust `?v=141`.

## v140 — ChatGPT accuracy patch + review fixes on v139 (this pass)
Joseph (7 Dec): ChatGPT reviewed v139 against Historic England / Geograph / OSM and produced a patch (Drive: infinite-exchange-v139-accuracy.patch) plus a review Doc. Preview only; main is still v130. Only `world-v139.js` and `v139.json` changed (plus cache-bust).

- **Applied from the patch (checked: no network/config/other-file changes):** Minster belfry gets the centre lancet on each face (three per face); Town Hall split into a SW river elevation (two storey rows, ten bays, low segmental pediment) and a NW principal entrance, hipped slate envelope; Star Hotel central gable dominant with smaller flanking gables, tile-coloured roof; Covered Market is an open gabled larch canopy on batched posts with no solid walls/ridge box and no collision; stale 'LIBRARY' sign removed; Tolhouse central door removed and roof colour; Elizabethan House Gault quay face vs red-brick returns; theatre copper roof colour; bank identity comment; `info.instances`/`info.triangles` telemetry.
- **Kept from Joseph's steering despite the patch:** Town Hall Dutch gables (now 62 % scale: the review calls the old ones oversized), flagpoles and flags, and the gold star on the Star Hotel fascia (patch dropped them).
- **Review, cheap items:** fire-station hose tower lowered 18 m to 11 m (no exact height sourced).
- **Skipped (UNCERTAIN / needs survey):** Market Gates bus-lane re-trace, Time and Tide ranges, Greyfriars bays, Rows network, town-wall states, station concourse, seafront/park/Newtown items, missing Custom House / Fishermen's Hospital / Nelson Monument.
- Cache-bust `?v=140`.

## v139 — Minster, Town Hall, Hall Quay row, heritage/civic landmarks, town walls, Regent Road (this pass)
Joseph (7 Dec): "Do those, minister is well off" + steering on Town Hall, Star Hotel row, Regent Road / Market Gates / Troll Cart / KFC-McD. Preview only; main is still v130. New module `assets/js/world-v139.js` + `assets/data/v139.json` (all from OSM via Overpass, ODbL). Toggle: `IE_V139=false`.

- **Great Yarmouth Minster** (OSM way 175607632, ~74 x 46 m): flint walls, stone parapets, buttresses, big traceried pointed windows, pale-green copper roofs on nave, aisles and transepts, central square tower (bands, clock faces, belfry openings, 4 corner pinnacles), slender west turret spires; churchyard with OSM trees, paths, benches, black railings and gates on Church Plain; Fuller's Hill green with trees, low railings, footpath, signals and crossings; plain red-brick Georgian terraces (no names). Old v69 stand-in gated (`IE_V139_MINSTER_OLD=true` restores).
- **Town Hall** (OSM rel 2344635): rebuilt as the 1882 red-brick/terracotta building, front on the quay (west): centred clock tower (clock, belfry, octagonal cupola, lantern, vane, ~40 m), Dutch gables, chimneys, slate roof, white sashes, stone bands, flagpoles; raised planted bed with clipped evergreen, railings, bus shelter, signals, no-entry signs, cobbles and a yellow box. v118 tower and v138 facade gated (`IE_V139_TOWNHALL_OLD=true`).
- **Hall Quay row** (OSM 175552795/97/94/96): cream faience former bank (arched window, balcony, broken pediment), Star Hotel mock-Tudor (three gables with bargeboards, oriel, dark-red ground floor, STAR HOTEL fascia + gold star), 4-storey Georgian block, red-brick gabled building; central reservation grass with blue-grey railings and a blue direction sign; parking strip. Old OSM extrusions (black roof slabs) removed; v138 overlay gated (`IE_V139_STAR_OLD=true`).
- **Landmarks** from OSM footprints: King Henry's Tower, Covered Market, Tolhouse Gaol, Elizabethan House, Time and Tide, Row 111 House, Merchant's House, Old Meeting, Greyfriars Cloister, Library, St George's Theatre, Christchurch, Police Station, Fire Station, railway station, Sainsbury's, Aldi, Lidl (plain signs, no logos); Post Office sign; Beach Coach Station shelter; town walls (14 OSM city_wall ways) with towers.
- **Regent Road** (OSM pedestrian ways): red and grey brick paving, black lampposts on blue bases, advertising pillars, blue tubular railings, grey bins, metal decorations on wires above the street.
- **Market Gates:** bridge over the bus lanes with red-brick upper half + 'market gates' sign, grey vertical panelling and concrete pillars; curved glass entrance over the Regent Road end; a parked double-decker on the apron.
- **Troll Cart** (OSM 175596035) rebuilt: 3 storeys, dark-framed ground windows, planters + seating, orange-red/yellow brick banding, dark-grey first-floor bays, slate mansard with dormers. **KFC/McDonald's** corner (OSM 175506364): red-brick commercial block above the v86 shopfronts.
- Jump stops: new 'Heritage & civic' group (Minster, King Henry's Tower, Covered Market, Tolhouse, Elizabethan House, Time and Tide, St George's Theatre, Station); Town Hall stop moved to the quay front.
- Cache-bust `?v=139`.

## v138 — real-life pass: Havenbridge House, North Quay, Town Hall, Star Hotel, Market Gates buses, KFC/McDonald's, two parks (this pass)
Joseph (7 Dec): base it on real data (OSM/Overpass, Wikipedia, Historic England, Geograph), landmarks in their correct positions. Preview only; main is still v130.

- **Havenbridge House** (OSM way 175551041, North Quay): the baked OSM extract never had it. Built from the real footprint: 7 storeys (3.6 m) = 25.2 m, pale re-clad facade with ribbon glazing (2014-16 refurbishment), plant room and the Coastguard radio mast with a red light. Premise corrected: it is a 1973 office block on the North Quay river bank (north of Haven Bridge), not a 1930s Art Deco block. Solid footprint added.
- **North Quay frontage:** 44 OSM buildings along the quay redrawn as 2-3 storey houses with gabled roofs, sash windows and doors on the quay-facing edge; the five Historic England listed ones use their listing (51 whitewashed 2+attic; 55 red-brick warehouse with the wide shopfront; 56-57 3-storey red brick with slate; 80 painted brick; 81-82 gault brick, parapet) positioned by listing NGR (matched within ~3 m). Bollards and lamps along the quay-side kerb.
- **Town Hall** (Hall Plain, 1882, Grade II*): red-brick skin, terracotta string courses, three window storeys on both street fronts and a porch, under the v118 clock tower. **Star Hotel** (24 Hall Quay, Grade II, mid-C17 raised c1890): flint ground floor, half-timbered upper floors, central canted bay with gable, tiled gabled roof.
- **Market Gates:** Regent Boulevard and Temple Road PSV lanes (OSM `covered=yes`, `psv=yes`) are now a walkable undercroft (ceiling, side walls, strip lights) with a collision corridor (`fx.corr`) through the mall footprints; three First-style buses (no logos) loop the real route: Regent Road, under the centre, Temple Road, back out. The parked bus that sat inside the tunnel is gone.
- **KFC / McDonald's:** KFC is the corner unit (east end), McDonald's directly west of it (OSM nodes 1865800794 / 1865800797). `IE_V138_KFC_OLD=true` restores the v86 order.
- **St George's Park (OSM way 232473635) and Bure Park (way 200289880):** OSM footpaths/cycleways drawn as ribbons; OSM trees, benches and bins kept; plausible scatter (capped, instanced; halved on phones) for the rest.
- **Jump stops:** The Rows (OSM Row 61), South Quay (OSM way 36800070) and Southtown (Bridge Road, west of Haven Bridge) now real; new stops Town Hall, Star Hotel, North Quay, Havenbridge House, St George's Park, Bure Park.
- **Arena tower** = The Tower Complex / Atlantis (Oasis) Tower with the Arena nightclub, 32-33 Marine Parade: already modelled full height since v69-v76 (drum, hex roof, spire); unchanged. **Troll Cart** = Wetherspoon, 7-9 Regent Road (OSM way 175596035): verified in place.
- Flag: `IE_V138=false` disables the module. Cache-bust `?v=138`.

## v137 — town centre and quays, one jump list, clickable bridges, Market Gates, rear extensions
Joseph (7 Dec): get the world pass ready. One lean pass on PR #21; main is still v130, so nothing is live.

- **Jump list:** one deduplicated list grouped Seafront / Town centre & quays / Newtown / More, rebuilt once the list settles (it used to grow from 21 to 41 as modules appended). New stops: Haven Bridge, Herring Bridge, Breydon Bridge, Market Place, The Rows, South Quay, Southtown. Bridge stops land on the deck; The Rows, South Quay and Southtown are approximate (uncertain).
- **2D map:** Haven, Herring and Breydon bridge markers are drawn and tapping one jumps there.
- **Haven Bridge:** double-leaf bascule, two 13.5 m leaves (27 m) between the bascule piers, centre and root joints, leaf plates, footways on deck and landings.
- **Market Gates:** glazing and mullions along the bus-apron face, a kerb and four lamps.
- **Sturdee terrace rears:** single-storey brick extensions, timber fences, lawns and a concrete rear alley (visual; extensions are solid, fences are not).
- **v128 upstairs:** rug, standing lamp (on the shared LIGHTS switch), clutter and a landing door.
- **Barnard:** ramp steps no longer overlap on one plane and the last step clears the approach road (far-end banding).
- Carried from v136 unchanged: speed reset on every exit, stairs visible from upstairs, Lewi G alley, short community-centre canopy, strobe and light switches.
- Cache-bust `?v=137`. Same preview PR (#21), still not merged until Joseph says "live".

## v136 — bedroom detail, indoor speed, lights, Lewi G alley, short canopy
Joseph wanted his old bedroom at 23 Sturdee rebuilt from the photos, the indoor-speed bug fixed on every exit, and a short list of Newtown and lighting fixes, all in one preview pass.

- **Speed:** leaving the mid-terrace (door, EXIT, F/Enter, back door) also clears `__fx128.inside` / `v128.cur`. Jump list and minimap teleports call `resetInside` on v128 and the bedroom so indoor speed cannot stick outdoors.
- **Sturdee Avenue stop:** now warps to the street in front of the mid-terrace (the v135 row used raw northings as +z and missed the street).
- **Stairs:** the shared v128 ground-floor ceiling cap has a stair-well cut, so the flight stays visible from upstairs.
- **Door 23:** the hardcoded mid-terrace plate is removed. OSM still has no `addr:housenumber` on that plot, so the door stays unnumbered (nothing guessed).
- **Bedroom:** west wall from `bedroom-wall-crew.jpg` (cream scrawl, gold JOE tag with a cross in the O, red lower band, socket, corner strobe). North wall from `bedroom-wall-red-white.jpg` (shirt, BOB MARLEY ONE LOVE evocation, dark poster, I H8 SHAVE, socket, red mattress, white clothes). East and south walls are a plausible cream/red continuation — no photos, flagged uncertain. No people.
- **Lights:** a shared LIGHTS switch (wall plate + HUD, L key) in every enterable interior. Bedroom strobe is a whole-room additive wash at 2 Hz (steady glow if reduced-motion), with a STROBE toggle (K). Viper keeps its STROBE toggle and gains a LIGHTS toggle.
- **Lewi G's alley:** kerbs and lamps added along the existing park-to-Beatty / Cunningham back alley behind the reserved house east of the centre. Uncertain: the v121 OSM extract has no footway on that line.
- **Community centre:** the oversized roof overhang over the north door is corrected; a 1.3 m-deep canopy sits just above the door. The floating 'Newtown Youth & Community Centre' label is dropped; the painted sign stays.
- **Cheap extras:** 23 downstairs has a sofa, TV, kitchen and a ceiling light. Rec ground: 2 spring rockers, a blue bench, one swing bay. `bridge-haven` and `bridge-breydon` are on the v121 road skip list.
- **Deferred:** town-centre jump group, Market Gates glazing, 23 back extensions, v128 upstairs clutter, Barnard banding, jump list growing.
- Cache-bust `?v=136`. Same preview PR (#21), still not merged until Joseph says "live".

## v135 — night-readable ground, Newtown/seafront stops, harbour cleanup
Joseph asked to get the world near-complete before the map expands with Shaun. Scout reports on the v134 preview (29 Nov, evening): ground and roads going black, missing stops, Harbour Mouth clutter, and a set of medium/low HUD and map issues.

- **Ground / roads:** the black map-wide ground was not a CORE=5500 warp slip (Tower / Wellington / Pleasure Beach sit well inside the old 4600 m identity radius). MeshStandard terrain and roads were falling to black at night under ACES (exposure ~0.32, sun min 0.04). Night fill, a higher exposure floor, a faint aerial emissive on the terrain, and slightly heavier haze keep the ground readable without forcing daytime. The REAL toggle no longer re-applies the same level (which flashed the ground black) and the graphics chip is only cloned once.
- **Stops:** Sturdee Avenue, Sturdee curve (mid-terrace front door; the stop is unlabelled by house number or 'my house'), Cunningham Avenue, Beatty Road, Joyland, Royal Assembly Rooms, and Wellington Pier (on the deck, facing the pavilion). STOPS > Tower now lands on the prom in front of the shaft, looking at it.
- **Harbour Mouth:** spawn stands on the South Pier facing the lighthouse; a cleanup pass hides huge tilted cream slabs and floating black polygons around the landing. The lighthouse model is kept.
- **Arc Cinema:** the black doorway now has a CLOSED plate and an on-the-spot 'Arc Cinema — closed' prompt (no invented interior).
- **Door numbers:** plates are larger, pushed out from the wall, unfogged and double-sided so they read in REAL. OSM still has no `addr:housenumber` in Newtown (Beatty Close, the park, Cunningham, Sturdee), so those doors stay unnumbered — nothing was guessed.
- **West edge:** heavier fog plus a haze wall and ground skirt so the walkable cutoff fades instead of a hard black plain.
- **HUD:** weather pill and visitor count are stacked, credits sit above the player bar, the plaza globe's 'PLACEHOLDER DATA · REAL ANALYTICS PENDING' world label is hidden until real analytics exist.
- **Other:** Newtown Archive wire cage scaled down to a modest marker (the community centre is the real building); community-centre windows are dark glass; 2D map 'YOU ARE HERE' sits below the arrow, north labels stagger, PLAZA is a ring not a second cyan marker; M (KeyM) is a capture-phase binding with a missing-map guard; Beatty tilted grey slabs and Britannia deck z-fighting get a cleanup pass; Tower magenta missing-texture slabs are retinted (intentional blue glazing is left).
- Cache-bust `?v=135`. Same preview PR (#21), still not merged until Joseph says "live".

## v134 — exits always work, stair well into the bedroom, back doors, OSM door numbers
Joseph could not get back out of the mid-terrace on the Sturdee curve once he was inside, the upstairs bedroom had no open stair well, houses only had a front door, and he then approved real door numbers (29 Nov 16:49 Europe/London).

- **Exits:** ENTER / F at the door still leaves, and an EXIT control stays up from any room (including upstairs). F / Enter also leave from anywhere inside, not only when the prompt is showing or when standing in a tight downstairs door zone. The mid-terrace button sits at z-index 140 so it is not buried under other UI.
- **Stairs:** the existing flight is kept. The downstairs hall no longer has a solid ceiling, and the upstairs floor is four slabs around a real well, so the stair arrives in the bedroom.
- **Back doors:** ordinary enterable houses (and the Sturdee-curve row) get an enterable back door onto the garden/alley where that edge is free. Indoor exit at the back wall leaves through that door.
- **Door numbers:** town-wide plates on or beside front doors only, from OSM `addr:housenumber` in the Norfolk extract (1,957 tagged points; no guessed numbers, and Shaun's Caister set was not waited for). The mid-terrace shows its confirmed number, which is not in the OSM extract. Names and street addresses are still not painted.
- Cache-bust `?v=134`. Same preview PR (#21), still not merged until Joseph says "live".

## v133 — town-wide alignment: true-scale walkable map, v121 roads on the map, fill plots off carriageways
Joseph reported buildings misplaced, misaligned or distorted versus the real road layout across the world map.

An audit (`tools/audit-alignment-v133.py`) of 10,563 OSM footprints, 398 fill plots and the hand-placed Newtown blocks against the v121 road network found no global origin/projection slip (mean OSM-building vs road-centre offset only −0.7 m east, −0.3 m north). The systematic distortion was radial: `CORE` was 4600 m, but the walkable map's north-west corner sits at r≈4965 m, so about 600 buildings from just outside the walkable box were compressed onto the north/west edge of the world map and no longer sat on the real road layout. A second, local cause: the v130 gap-fill baker used a fixed 5 m kerb instead of each road's real width, so 69 fill plots sat in their own carriageway, and more clipped a crossing street at junctions. The 2D map was also still drawing the older 1 m-simplified `G.roads` layer (p95 3 m, outliers up to ~50 m from the live v121 roads).

- **Scale:** `CORE` raised from 4600 m to 5500 m so the whole walkable map (and 3D town inside the existing clamp) is true scale. Far fringe buildings are no longer crushed into the north edge. `FAR` compression still applies past 5500 m.
- **World map:** bakes the v121 OSM road network (same data as the 3D world) once those roads have loaded, and invalidates the previous bitmap so the next open rebakes.
- **Fill plots:** baker now rejects any corner inside `width/2 + 1.6 m` of the road it was placed on (the old baker used a fixed 5 m kerb, which was too tight for wide streets such as Jellicoe), then drops any leftover plot that still clips a *crossing* carriageway at a junction. Also reserves the Sturdee-curve terrace and Cunningham flats. Regenerated: 398 → 300 plots (Jellicoe 52 → 18). No house numbers.
- **Hand-placed snaps:** Iron Duke already matched its OSM way. The community centre's west/north/south edges now follow the OSM footprint (e=−95, n=2403–2411); the east edge stays at e=−70 because the OSM way is only a 12×8 m box and the larger hall south of the park was already confirmed. Sturdee row, Cunningham flats, Barnard west terraces and Beatty Close flats have no matching OSM footprints (they fill gaps) and already clear the carriageway, so they were left in place.
- Audit script lists overlap/rotation counts and top streets; rotation flags on ordinary OSM plots are noisy (corner plots, yards) and were not mass-rotated.
- Cache-bust `?v=133`. Same preview PR (#21), still not merged until Joseph says "live".

## v132 — road-clear fronts, enterable Sturdee row, Cunningham on the N–S avenue, west-wall tags
Joseph walked preview PR #21 (v131) and reported: instanced fronts spawning in the road (Archive / Beatty / Sturdee / Cunningham / Madden and others); roof-sized black rectangles on upper facades; gaps in the Sturdee-curve terrace and houses not enterable; Cunningham flats sitting across roads and other buildings; OOPS! / A / J on the north wall of the community centre instead of the west; visitors and the camera clipping into walls.

- **Front kit:** the large two-tone facade slabs (including the upper instanced layer whose unset instance colours rendered black, and whose 7.2 m boxes read as buildings in the carriageway) are dropped. The kit now only attaches lintels, dog-tooth, and (when the strip is clear) low walls, lawns and bins to existing v128 door footprints. Every placement is tested against the OSM road network with a clearance buffer past the carriageway half-width; anything on a road is skipped. Reserved plots (GYnet palm terrace, one reserved Newtown house, the custom Sturdee-curve row) stay as built. Toggle still `IE_V131_FRONTS`.
- **Sturdee terrace:** a continuous unlabelled cream row now follows the east side of the curve (the streets filler never placed plots on the short curve segments, which left empty plots and exposed party walls). The confirmed mid-terrace on the curve behind the community centre still has the special interior; the rest of the row registers in the collision grid with pinned road-facing doors and polygon (not axis-aligned) solids so the approach stays walkable and the shared v128 interiors hook up. No number, no name.
- **Cunningham flats:** moved off the east–west arm (where they sat in the road and other buildings) onto the east side of the north–south avenue itself (front at e=-90, n=2494–2540), clear of the 5.5 m carriageway. Outside stairs are stepped flights in front of the walkway, not a grey ramp through the wall. The park alley stops south of Cunningham so its brick retaining walls no longer block the road, and a wall-free pavement runs west and around the bend to the south gable. Street-name plaque only.
- **Community centre tags:** OOPS! / A / J (and the grated window) move to the west wall. The north-face sign, windows and door stay put.
- **Minor:** visitor figures keep depth-testing and are not drawn while they sit inside a solid; a cheap camera pull-back stops the near plane sinking into brick.
- Cache-bust `?v=132`. Same preview PR (#21), still not merged until Joseph says "live".

## v131 — visitors in every gfx layer, instanced fronts, park alley, unlabelled Sturdee-curve terrace, Barnard mural, indoor fix

- **Visitors (`world-presence.js`):** other people were only easy to see in NEON. LITE used the same additive glow shader (washed out on the day sky); SOLID/REAL used lit materials that tone-mapped away. LITE/SOLID/REAL now use unlit `MeshBasicMaterial` (`toneMapped: false`, `fog: false`) with per-visitor colour. The cyan glow stays NEON-only. `IE_V120_FIG=false` still forces the old glow everywhere.
- **Indoors:** off-map rooms (v128 + the special interior) were missing from the indoor speed check, so the town distance-boost made walking far too fast, and the 3500–6000 m camera far plane let the town show through thin/BackSide walls. Indoor walk speed is ~45% of the plaza speed; walls and ceilings are opaque and double-sided with a ceiling cap and a dark outer shell; camera far plane tightens to 36 m while inside; the town bounds clamp is skipped so a room past z=−4700 is not pushed back into the world. Toggle: none (bugfix). `window.__ieInside` covers these rooms as well as the existing v87 / office flags.
- **Front kit (`IE_V131_FRONTS`, default on):** shared instanced two-tone fronts (red-brick lower, pastel/cream render upper), grey-roofed plots already in place, white windows via v128, red-brick lintels, dog-tooth above many doors, low yellow or red-brick front walls with pillars, lawns and bins. Streamed (~80–110 m) and capped (220 on phones, 480 otherwise). Applied town-wide on the same street doors as v128. Private reserved plots stay unlabelled; GYnet / Lewi G fronts stay plain.
- **Park and community centre (`IE_V131_PARK`, default on):** centre stays south of Newtown Park. The south path heads east to the back of an unlabelled house, then steps down into a back alley: south to Beatty Close (steps + ramp), north to the Cunningham Avenue flats. Centre trim: grey/brown pitched roof, white/light-grey windows and door, a "NEWTOWN Community Centre" sign on the building, and the existing OOPS! / A / J tags kept on the north wall under the grated window. No names.
- **Cunningham flats (`IE_V131_FLATS`, default on):** a two-storey red-brick block in the same style as the Beatty Close flats (cream walkway, railings, outside stairs, chimneys, bargeboards) on the south side of Cunningham Avenue's east–west arm, with a street-name plaque on the west gable. Unlabelled; no door numbers.
- **Unlabelled Sturdee-curve terrace (`IE_V131_TERRACE`, default on):** a 4-house cream terrace on the east side of the Sturdee Avenue curve, directly north of the community centre (the previous interior target at e≈−124.5, n≈2412 was a guess and has been moved). Mid-terrace (2nd from the south) has the special interior. Fronts: cream render upper, red-brick ground floor, white uPVC door, red-brick zigzag above the door, red-brick lintels, diamond motif on the block's gable ends, grey roof with chimneys, low brick front wall with pillars, lawn, bins. No number, no name, no label.
- **Barnard underpass (`IE_V131_BARNARD`, default on):** dirt track under the real Barnard Bridge, palisade fence, long grass, and a youth-club mural on the inner walls (yellow sun, white smiley outline, green peace sign, yellow pineapple with blue crown, cartoon dog heads, blue train; tags DOPE, MOWN, GOAL!, GRIFF, DON). Unlabelled terraces west of the sports ground with back gardens onto the field; the northernmost end-terrace by the bridge path is off-white render, dark roof, small brick porch, white door, low wall and a driveway — plain, unlabelled.
- Cache-bust `?v=131`. Preview only; do not merge to main until Joseph says "live".

## v130 — Newtown homes, walkable Beatty stairs, UK street signs, Sturdee bedroom (this pass)
Joseph (27 Nov): wants missing Newtown buildings filled so people can visit their own homes, upstairs and downstairs where appropriate, Bill's Beatty flats outside stairs to actually raise and lower the camera, typical UK street-name signs, and his old messy bedroom at 23 Sturdee Avenue (unlabelled), with later room-detail refs (gold JOE tag with a cross in the O, strobe in the ceiling corner).

- **OSM footprints:** a fresh Overpass pull of `building=*` ways over the expanded Newtown bbox (Sturdee / Beatty / Jellicoe / Barnard / Newtown Park, lat 52.6220–52.6295, lon 1.7268–1.7398) found 129 ways. All of them were already in `yarmouth-geo.json` (0 missing outlines). Barnard Avenue / Crescent have essentially no OSM building outlines at all; most individual Newtown houses are also unmapped. Gap reported: homes not in OSM cannot be placed as exact footprints without photos or another address dataset.
- **Gap-fill (`IE_V130_FILL`, default on):** `assets/data/newtown-v130-fill.json`, baked by `tools/build-newtown-v130-fill.py`, places unlabelled generic two-storey terrace plots along OSM road centrelines (from `gy-roads-v121.json`) where no existing footprint, reserved plot, racecourse or seafront is in the way. Roads already handled by the v50/v60 `world-streets.js` fillers are skipped (Sturdee, Beatty Road, Chaucer, etc.). Beatty Close, North Drive and the GYnet / Lewi G / park / pub plots are left alone. Plots are merged into a few solid meshes, registered in `fx.COL` so v128 doors and interiors attach, and never labelled. Count is in the JSON `counts` field.
- **Upstairs / downstairs (`world-v128.js`):** two-storey houses (height 5–10.5 m, not a large shop floor, not the Beatty Close bungalow plots) share one cheap off-map upstairs plus a walkable staircase; bungalows and shops stay single-storey. Same exit door. `window.__groundParts` follows the stair so the POV rises and falls.
- **Beatty flats stairs (`IE_V130_STAIRS`, default on):** two flights at the existing decorative-stair stations on the north face of the flats, plus the first-floor walkway, are walkable. A `__groundParts` ramp (unshift, so it wins over the LIDAR ground) lifts the camera from grade to y=2.9 and back down. Upper landings are reachable.
- **UK street signs (`IE_V130_SIGNS`, default on):** white plate, black lettering, thin black border, grey post, at named-road junctions from `gy-roads-v121.json`. Newtown junctions first, then the rest of town up to a cap (90 on phones, 220 otherwise). No house numbers.
- **23 Sturdee bedroom (`IE_V130_23`, default on, `bedroom-23-sturdee.js`):** the unlabelled east-side house (OSM has no house numbers; placed from street-number order as the 5th odd house from the south, first east-side cluster on the N–S stretch, e≈-124.5 n≈2412) has a dingy downstairs hall, walkable stairs, and the messy bedroom upstairs: west wall off-white/grey floor-to-ceiling scrawl with a gold spray JOE tag (cross inside the O) and a deep-red lower band; north wall off-white scrawl on the top band, evocation poster + striped shirt at the top left, deep-red lower two-thirds with black marker and a few white phrases, double plug on the right, dark poster/flag high right, red mattress on the floor with white clothes piled on it, messy bedding and clothes, music gear, corner cabinet, light switch on the red wall. Dim warm fill plus a small ceiling-corner strobe at 1.5 Hz (short duty cycle, not seizure-fast; `prefers-reduced-motion` keeps a steady glow). No people, no label, no number, no address. Module is isolated so it can be refined when photos arrive.
- Toggles default on: `IE_V130_FILL=false`, `IE_V130_STAIRS=false`, `IE_V130_SIGNS=false`, `IE_V130_23=false`. Cache-bust `?v=130`. Preview only; do not merge to main until Joseph says "live".

## v129 — Newtown doors, full-volume audio, varied interiors (this pass)
Joseph (26 Nov 07:33): "No need for privacy, and what about the audio proximity issues?" plus "also all indoors should be varied".
- **Newtown (`IE_V128_FRONTS` / `IE_V128_ENTER`, still default on):** removed the residential exclusion box. Sturdee Avenue terrace, Lewi G's house and the other Newtown homes now get the same street door, frame, canopy, ground-floor windows and enterable interior as the rest of town. Still no labels, names or addresses on any house.
- **Audio:** the pre-v126 walk-up fade (volume = 25 + 75 * closeness to the playing holo, written every 0.25 s via `JX.setVolume`) was already removed in v126 and was not reintroduced by v127/v128. Audit of every audio path (JX HTMLAudio + YouTube IFrame, Viper CSS3D stage `setVolume(100)`, CERN/Dance room music start/stop which is enter/exit not distance, office, train auto-play, arcade canvas, chat voice notes, beat-analyser MediaElementSource with no panner, no THREE.PositionalAudio anywhere) found no remaining distance fade, rolloff, panning, auto-pause or out-of-range mute on music/video. Two leftovers could still *sound* like proximity: (1) a faded `jx_vol` saved from before v126 was re-applied on load because the v126 one-shot `JX.setVolume(100)` did not persist to localStorage; (2) the one-shot could lose a race with a late YouTube `onReady`. v129 migrates `jx_vol` to 100 once (`jx_vol_v129`) and keeps the one-shot restore. Voice-chat proximity code stays dormant. After the migrate, the visitor's own slider or device volume is the only attenuation.
- **Varied interiors:** the one shared off-map room now swaps one of eight cheap prop-set variants, picked deterministically from the building's footprint (lounge, kitchen, cafe, pub, office, bedroom, arcade, workshop). Different layout, props, wall/floor colour and light. Same door, same exit, same wall clamp plus per-variant blockers. Built lazily, only one variant visible. No labels.
- Toggles unchanged: `IE_V128_FRONTS=false`, `IE_V128_ENTER=false`. No new audio toggle (proximity stays off).

## v128 — fronts and enterable
Joseph (26 Nov 07:20): "buildings seem to be more like open garages now ... we should be able to enter most buildings".
- **Fix (regression from v127):** the v127 brick/plaster wall material was `FrontSide`; OSM wall winding is mixed, so many street faces were culled and you saw the insides. facade69 was always `DoubleSide`. v127 material is now `DoubleSide`, opaque, and roofs are darkened again like facade69. Toggle: `IE_V127_BRICK=false` still reverts to facade69.
- **Fronts (`IE_V128_FRONTS`, default on):** `world-v128.js` picks one street-facing edge per ordinary building (longest, open-air edge; party walls skipped) and draws a door, frame, canopy and up to four ground-floor windows with 4 shared `InstancedMesh`es (frames, doors, glass, canopies), streamed within 110 m (80 m on phones) and capped at 520 (260 phones). Positions account for the v69 skin being scaled 1.025 about the centroid. No facade shader, so no TV static.
- **Enter (`IE_V128_ENTER`, default on):** walk up to a door (prompt "ENTER — tap / F", or walk into it for ~0.4 s) -> fade -> one shared lit room built off-map once (x -1300, z -4600, floor y -230) and re-tinted per building; walls clamp the player, the table is pushed off, the door is the exit ("EXIT — tap / Enter / F" or walk into it) and returns you 1.7 m outside the same door, nudged to open ground via `__collide`. Nothing is labelled.
- **Left alone:** Newtown residential box (e -330..240, n 2060..2760: Sturdee Avenue terrace, Lewi G's house) gets no doors and is not enterable; landmark / plaza clear zones; buildings replaced by landmark models; v87 rooms and the v109 office own their own entrances.
- **Why:** doorless extruded boxes read as "open garages"; one generic interior is the leanest robust way to make most buildings enterable (no per-building geometry, no stuck spots, off-map so no town collision to cut).

## v127
Brick (Poly Haven brick_4) + procedural plaster on ordinary facade69 walls, world-space UVs (`IE_V127_BRICK`); dark north seafront ground and v121 roads lifted (`IE_V127_GROUND`); facade69 window pattern fades out at distance (speckle fix); leftover Barnard Field toy-bridge ground/solids/jump removed (`IE_V127_FIELD=false` restores). No new OSM seafront footprints exist in the Geofabrik extract north of The Avenues.

## v126
Music/YouTube/video always full volume; proximity volume code left dormant for the future live voice-chat relay.

## v125
Walk through parked cars and vans; building collision unchanged.

## v124
Town-wide v123 facade sweep defaulted off (TV static; `IE_V123_FACADES===true` revives it); Arc Cinema keeps its windows; camera roll locked to 0.

## v123
World-wide camera/collision (radius 0.8, near 0.15), detailed instanced parked cars, facade sweep (now off).

## v122
Visitors, jump toast, no-reload gfx chip, self-hosted brick_4, z-fight fix, GoldBot kiosk, hatch labels, first WebXR.

## v173 audit (14 Dec 2026)
Full map audit written to references/AUDIT-v173.md.
- Manhunt status and remaining polish items documented.
- Schematic vs accurate elements across roads, buildings, transport, terrain.
- Curated free CC0/CC-BY asset sources (vinish.dev, ambientCG, Poly Haven, Quaternius, Kenney) for real-scale models and PBR textures.
- Utilization plan before next Build Beta.


## v174 (preview, 14 Dec 2026)
- Real-scale City Bus GLB from vinish.dev (CC BY 4.0, ~12 m low-floor with full interior) replaces the procedural box shell. Pathing, yaw lookahead, seat, alight-to-pavement, and bell logic unchanged.
- Full PBR on v121 roads: ambientCG Asphalt010 + Concrete034 colour + normal + roughness maps.
- Grass001 colour/normal/roughness applied to named green/pitch/park meshes where found.
- Viewpoint room, murals-as-paintings, Wherry geometry, bus routes on real roads, Manhunt rules all untouched.
- Credit: City Bus by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0. Textures ambientCG CC0.

## v175 (preview, 14 Dec 2026)
- Coastal Clipper (1C) uses the vinish Open-Top Tour Bus. Other First routes use the vinish City Bus. Both already face +Z with doors on the left, so they are not spun. Seats: city passenger side about (-0.42, 1.36, 2.15); open-top upper deck about (-0.35, 3.2, 0.2). Path, lookahead yaw, bell and pavement alight stay in v163. v174 no longer swaps buses while v175 is on.
- Wherry shuttle: two scaled vinish Commuter Train cars (~2.70 m wide, ~20 m each) on the existing OSM line. Pantograph hidden (these sets are diesel). The path is still v168-wherry / the v163 rail points. The train still stops near the west edge.
- Joyland/Pleasure Beach cars are a body, two seats and a lap bar on the same loops. v164 still owns the rides it replaces.
- Untextured earth-tone walls, plaster, dark roofs and mapped greens (v159/v160) pick up ambientCG Bricks051, Concrete034 and Grass001 colour and roughness, world-aligned. Façade shader, Iron Duke art, viewpoint, murals, office, Viper, neon and anything already mapped are left alone. No invented penalty boxes.
- Manhunt people have arms. Rules unchanged. Five walkers follow bus route 8 (street graph), whether or not a hunt is on.
- Office fleet board no longer prints demo counts. It says not connected. The room is unchanged.
- One objective: stand outside the Iron Duke and start a playlist track. Saved locally as ie-quest-iron-duke. A sign is on the pavement east of the pub.
- Credits: assets/models/CREDITS.txt and the world footer. Preview only. Do not merge until Joseph says live.

## v176 (preview, 14 Dec 2026)
- Houses with no surveyed OSM height, in the residential zone and narrow enough to be a house, get a ridge along the long wall. Eaves stay where they were. Wide blocks, the seafront and the town centre stay flat. `IE_V176_ROOFS=false` restores the caps. Footprints are still the OSM survey; there is no invented photogrammetry.
- Terrain blend lengthened to about a 3.5% slope, up to 160 m, between the flat town and the LIDAR dunes, beach and river bank (`gy-dtm-v176`). The ground mesh is finer so the slope is walked. `IE_V176_BLEND=false` loads v121.
- Buses wear First purple, with a `first` wordmark drawn in the world (not a copied logo file). The Coastal Clipper stays cream with a red skirt and "Coastal Clipper". Routes unchanged.
- Yarmouth Stadium: the mapped stand (OSM way 207467577) and a 7 m sand surface outside the mapped greyhound inner rail (way 1232404809). No second oval was invented. Jump: Yarmouth Stadium.
- KFC / McDonald's is no longer held. OSM nodes plus the current addresses: McDonald's is 114, the west unit; KFC is 114a, the east corner. `IE_V138_KFC_OLD=true` is only the 2017 Street View order.
- Preview only. Do not merge until Joseph says live.

