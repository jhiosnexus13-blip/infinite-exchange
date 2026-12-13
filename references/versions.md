# Versions

Live (`main`, sunny-froyo-1f7d52): **v140** `ffff2e0`, ChatGPT accuracy patch (belfry, Town Hall elevations, Star gables, market canopy, heritage materials) + review fixes.

Preview (`v131-preview`, PR #21, https://deploy-preview-21--sunny-froyo-1f7d52.netlify.app/world?v=157). v141 to v150 also sit on the preview (see `docs/WORLD-CHANGELOG.md`).

| Ver | Commit | What changed | Kill switch | Known caveats |
|---|---|---|---|---|
| v158 | this pass | Viewpoint room windows opaque again. v152 interior kept: gold carpet, round tables, wooden-armed chairs, white frames, portals | IE_V158 | `IE_V158=false` restores the v152 see-through panes |
| v151 | e1bc84c | Ramp holds at run speed + parapets with coping; Atlantis Tower glazing + viewpoint room; Wellington Pier arcade (OSM 175660991) and Bowl (OSM 175661506) on real footprints; Market Gates lane mouths opened | IE_V151 | Lift pads replaced by v152 portals |
| v152 | cf64edf | Tower viewpoint redo: 2 entry portals (seafront e -3.2 n 109.2, car park deck), 2 return pads, see-through windows, interior; Victorian gasholder No.172 (Historic England 1096789, OSM 201986059) | IE_V152 | Gasholder column count 14 from listing (Joe's photo read ~16) |
| v153 | 9ac2879 / 2f4627a | Sturdee terrace extended to the Beatty Close mouth (17 houses); rear of the mid-terrace; 521 Newtown rear gardens + 1,301 fence runs with gate gaps | IE_V153 | Ground assumed flat; fence posts only at ends/gates |
| v154 | c73f352 | Bollards/centre wing/wall/bungalow row attempt; Sturdee rear boundary to timber | IE_V154 | Mostly superseded by v155/v156 (wing, wall, row and bollards off) |
| v155 | 8805bd8 | Tall Beatty Close brick L-wall (v109 facade skins) removed; centre back on OSM footprint; first low bay wall | IE_V155 | Bay wall/bollards superseded by v156 |
| v156 | 767f074 | Satellite-measured low curved bay wall (1.25 m), 2 concrete bollards (0.9 m), two bungalow rows (row 2 faces Bill's flats), lawn north of the centre. Joe: "much better, will do for now" | IE_V156 | Row 2 north-south position is a ~6 m Esri/OSM compromise; bollard spots from 1-px satellite dots |
| v157 | see git log | North Denes airfield (OSM runways/taxiways/apron/helipads) + procedural light aircraft and helicopter: FREE FLIGHT or AIR TOUR, auto-landing; references pack | IE_V157 | Grass runway widths from satellite (09/27 ~30 m, 18/36 25 m assumed); aircraft have no collision; flight floor fixed at 50 m AGL |
