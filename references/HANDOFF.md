# Handoff for the next session (Grok, GrokBot, ChatGPT)

Read this before changing the world. Joe asked for it to still be here when usage resets.

## Do not merge
Nothing goes to `main` until Joe says **live**. Previews stack. The latest branch contains the earlier ones. Do not rebuild from an older preview.

## Where the work is
- Repo: `jhiosnexus13-blip/infinite-exchange`
- Latest preview branch: `v168-manhunt` (this note's version). Open the newest deploy-preview, not an older number.
- Cache query on `world.js` is the number in `world.html`. Bump it when you change a module.
- Rules Joe set on 13 Dec 2026, in `references/README.md`: names, private homes, people and brand logos are allowed. Do not invent names of the dead on gravestones. Likenesses only with consent.

## What Joe asked to keep
- Arena Tower viewpoint room: opaque from inside, frames, carpet, tables. He said it was fine. Do not revert it.
- Murals are new paintings of the real walls (same place, words, colours, subjects). The artists' photographs are not textures. Do not paste them.
- Wherry line follows OSM `name=Wherry Lines` from the station west across the north Breydon marshes toward Acle. It must not be a straight chord through the town. Geometry: `assets/data/v168-wherry.json`. The line continues to Acle past the modelled ground; the train stops near e=-2600.
- Buses follow the real street centrelines in `assets/data/gy-roads-v121.json`, baked to `assets/data/v169-bus-paths.json`. 1C uses Marine Parade / North Drive / South Beach Parade. 8 runs Chaucer, Salisbury, Northgate, Market Gates, the Town Hall, Southtown and over to Gorleston on the roads, not through the blocks. Stops sit on the road, not inside a building. Other First services are not in the data. Do not put them in as straight lines.
- Drag to look while riding. Do not write `p.yaw` every frame on a vehicle.
- Manhunt (`world-v168.js`) uses Scram's rules: head start, delayed pings, tag up close, Classic or Infection. Other visitors are invited through the presence tag. Alone, you get bots. No fee.
- Ocean Room is a curve on OSM way 182377167. Dune grass fades at the edges. Marram is blades east of e 200.

## Usage
When a bot's credit or usage resets, start from this file and `docs/WORLD-CHANGELOG.md`, then the latest preview, and carry on. Do not redo a version that is already in the branch.
