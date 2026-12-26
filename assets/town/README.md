# Pictures of the town

Original pixel art for Imminent. `draw.js` in this folder draws every picture, so change that file and not the PNG files.

## Draw again

    node assets/town/draw.js            draw everything, save it, then check it
    node assets/town/draw.js --check    only check the saved files

It needs Node and nothing else. The same script always gives the same pictures.
The check fails if a size is wrong, if all files together are over 200 KB, or if a colour is not allowed (see “Colours”).

## Files

Sizes are in pixels at 1x. Show them at 3x with `image-rendering: pixelated`.

| File | Size | What |
| --- | --- | --- |
| `building-<id>.png` | 112 × 80 | nine buildings. The door is at the bottom, in the middle |
| `room-<id>.png` | 160 × 112 | nine rooms, without Imi |
| `imi.png` | 64 × 24 | Imi, a small round blue bird with a heart on top of the head. 4 frames of 16 × 24, left to right: 1 stands, 2 and 3 wave the left wing, 4 waves the right wing. To wave: 2, 3, 2, 4 |
| `imi-face.png` | 24 × 24 | Imi, the whole bird, for everything Imi says |
| `icon-plan.png`, `icon-town.png` | 24 × 24 | a list and a small house, for “How it works” on Home |
| `avatar.png` | 64 × 64 | the player: a round blue marker with two little feet. It has no face, skin, hair or clothes. 16 × 16 frames. Rows: down, left, right, up. Each row: stand, step, stand, other step. Use the first frame when the avatar stands still |
| `ground.png` | 1173 × 660 | the ground of the whole town and the land around it: grass, roads, the square with its fountain and gardens, trees. No buildings |
| `grass.png` | 16 × 16 | one tile of grass. It repeats without a seam. For screens that are larger than `ground.png` |
| `lamp.png`, `lamp-banner.png` | 22 × 36 | a street lamp, and the same lamp with a banner. They come next to a building when its stamps grow |
| `stamp.png` | 32 × 32 | the stamp for a finished quest |
| `home-scene.png` | 227 × 116 | the wide picture on Home: a house, the Welcome Hall with Imi at the door, a school, and the avatar on the path |

The ids are `welcome` `home` `rights` `workshop` `school` `clinic` `market` `cafe` `center`.

- **Ground.** The roads, the doors and the square come from `data/town.js`. Change them there, then draw again. The top left corner of the picture is at x -960, y -480 of the world (`TOWN.ground`). What nobody can walk through is in `TOWN.solid`.
- **Lamps.** The post is at x 5. The banner hangs at its right side: turn the picture for the other side.
- **Rooms.** Imi stands behind the desk: put the top left corner of the 16 × 24 picture at x 72, y 38. The quest board on the wall is always at x 108, y 7, and is 36 × 23. The way out is the mat, at x 66, y 101, 28 × 9.

## How to draw something new

- **Imi is the only character with a face.** There are no people in the pictures.
- Every new shape is rounded. No pointed spikes.
- Each character is 1 or 2 basic shapes, plus a few details. Imi and the avatar are a circle with two feet.
- Pixel art only. No line drawings.

## Colours

They are all at the top of `draw.js`, in lists from dark to light.

| Name | Colours | For |
| --- | --- | --- |
| `INK` | `#12294f` | every outline, never black |
| `ROOF1` | `#0f3f7d` `#1857a4` `#2566b5` `#4d8ad0` | roofs, doors of cupboards, awnings |
| `ROOF2` | `#0b2f5f` `#103f7a` `#1b4e8d` `#3a6fae` | dark roofs |
| `ROOF3` | `#3a6ca9` `#4f86c6` `#6296d2` `#94bdea` | light roofs, desks |
| `WALL` | `#a9bdd4` `#ccdaea` `#e8f0f8` `#ffffff` | walls |
| `STONE`, `SLATE` | blue greys | steps, metal, tree trunks |
| `SKY` | `#6a9fd6` `#a1cdfb` `#c3e0fd` `#e9f4ff` | doors |
| `GLASS` | `#1d4f8c` `#3b78b8` `#6ba6df` `#d6ebff` | windows |
| `LEAF`, `GRASS` | greens | plants only |
| `HEART` | `#b64646` `#e0635d` `#f2958f` | the heart only |
| `IMI` | `#1857a4` `#2f78c9` `#d6455d` `#ffffff` `#103f7a` `#f6b8c4` | Imi only: the bird. The red heart and the pink cheeks are for nothing else |

The light comes from the top left. There are no words, flags of places, gradients or blur.
