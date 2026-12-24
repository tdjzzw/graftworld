# GRAFTWORLD

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/tdjzzw/graftworld/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/tdjzzw/graftworld/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Every tree you graft fruits on another island. The blight travels your grafts.**

**24 islands × 18 species × 36 grafts × 12 seasons = 186,624 possible orchards**

You connect the islands. The blight follows those connections. Gather a scion from a native tree, ferry it to a different island, and graft it onto the local orchard. The source flowers and the receiving orchard grows fruit. Several incoming grafts raise the receiving orchard’s yield. The blight targets the most connected island and moves faster through a dense graph. Prune an infected route to save the other end before the violet front arrives.

## Play offline

Open [game/index.html](game/index.html) directly in a desktop browser. The file contains the complete game. Its Canvas art and short WebAudio sound effects are generated locally.

| Input | Action |
| --- | --- |
| Click a point on the chart or use the arrow keys | Sail or walk. Click an island’s orchard to land there. |
| E / Gather, G / Graft, H / Pick, D / Deliver | Complete the harvest loop near orchards and delivery docks. |
| X / Prune, Z / Undo | Cut the marked or most infected root at your orchard. Undo immediately to restore the root and its tide. |
| Shift-click an island | Mark a neighbor for pruning or treatment. The atlas offers the same selection. |
| T / Treat, P / Kit | Apply a tool or choose a tool and graft method. Delivered orders provide treatment kits. |
| Space / Wait | Advance one field turn. Other successful field actions also advance the tide. |
| Tab / Shift+Tab, Enter | Focus the next or previous on-screen control and activate it. |
| M / Atlas, O / Orders, ? / Rules | Read the harvest ladder, inspect the recipe space, set a course or open the field guide. |

Start by gathering a Moonpear scion on Crownroot. Graft it at Saffron Steps, wait for its gold harvest marker, then deliver four Moonpears to Lantern Quay. The charter renews when you complete three orders and the next season bell rings. Choose **Sail Next Season** to continue through the remaining orders. Extensive rot or the last season’s missed charter ends the voyage.

## Data ledger

| Axis | Count | Definition and effect |
| --- | ---: | --- |
| Islands | 24 | [world.js](game/src/world.js) places the islands and defines native species, geology and shelter. |
| Species | 18 | [orchards.js](game/src/data/orchards.js) defines base yield, resistance, peak season and bloom color. |
| Graft recipes | 36 | Six cuts × six bindings in [orchards.js](game/src/data/orchards.js). Each pair sets the yield bonus, permeability and ripening delay. |
| Seasons | 12 | [orchards.js](game/src/data/orchards.js) sets seasonal yield and disease velocity. The tide changes every 12 field turns. |
| Council orders | 24 | [contracts.js](game/src/data/contracts.js) defines each species, quantity, dock and kit reward. |
| Blight strains | 24 | [contracts.js](game/src/data/contracts.js) defines seeding interval, dose, transit velocity and degree tiebreak. |
| Tools | 12 | [orchards.js](game/src/data/orchards.js) sets strain removal, root resistance and yield cost. |

The title multiplies the four table lengths at runtime. In **Atlas**, the four selectors run the same orchard calculator the simulation uses. An orchard combination is an island, a scion, a technique and a season. The 186,624 figure counts that space. In play, bring the appropriate scion from its native island and wait for the relevant season.

## Build the entry

```sh
/opt/homebrew/bin/node scripts/build.mjs
MAKEFUN_OUTPUT_DIR=/tmp/graftworld-output /opt/homebrew/bin/node main.ts
```

`scripts/build.mjs` bundles the tracked source into the offline HTML. The Node entry validates that bundle and the four images, then copies the game and screenshots and writes `dossier.json` via the vendored SDK. Inside the grader the default destination is `/output`.

The four screenshots are [cover](screenshots/01-cover.jpg), [title](screenshots/02-title.jpg), [win](screenshots/03-win.jpg) and [loss](screenshots/04-lose.jpg). The same screens open with `?scene=cover`, `?scene=title`, `?scene=win` and `?scene=lose`. The win and loss staging paths replay field actions through the same simulation that handles live input.
