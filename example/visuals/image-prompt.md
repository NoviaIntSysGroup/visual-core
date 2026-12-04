# Image Prompt — Core Example

The fixed blocks of every illustration prompt in this project. The method — when to use an
illustration, how to write the SCENE, generating a set, checking the result — is in
`core/skills/illustrations/SKILL.md`. Copy the blocks below verbatim and write only the SCENE
fresh.

A new project copies this file to `visuals/image-prompt.md` and rewrites the blocks for its own
look, taking the hexes from its `brand.css`. The blocks below describe the look of
`visuals/assets/generated/dartmouth-proposal.png` and `bitter-lesson.png`.

## The fixed blocks

```text
A minimal flat vector line illustration in a calm, editorial style.

SCENE: <one sentence naming the subject, the actors, and the viewpoint, then two
to four short sentences of concrete detail — poses, gestures, how objects are
built, and the absences that carry meaning>

STYLE: Bold, even black outlines with rounded ends, the same weight everywhere.
White or unfilled shapes; solid black only for hair and shoes. People are
simplified and faceless: no eyes, nose or mouth, hands drawn as simple mitts.
No gradients, shading, textures, or scenery: one thin ground line under the
scene and nothing behind it. Objects sit side by side, never overlapping a face.
Generous empty margins on every side.

COLOUR: A strictly limited flat palette and nothing else.
  background   off-white  #FAFAFA
  outlines and figures  near-black  #222222
  <focal object> fill   soft blue  #7FA4C9
  one accent detail     warm paper  #F3EBD8
Flat fills only, no tints or blends beyond these colours.

FORMAT: Landscape 4:3, high resolution, plain off-white background, no border
or frame, no text, no lettering, no numerals, no watermark, no logo, no
signature.
```

In the COLOUR block, `<focal object> fill` is the only phrase that adapts: rename it to
whatever the focal object of *this* scene is. The colour, the hex, and every other line stay as
written.

## Colour roles

Each colour in a fixed role. The hexes are the sRGB values of the theme tokens (the example's
`brand.css` overrides none) — if a token changes, update this file, so a generated image still
sits on a slide without a seam.

| Role in the image | Token | Hex |
| --- | --- | --- |
| Background (matches the slide canvas) | `--background` | `#FAFAFA` |
| Every outline, and all people | `--text` | `#222222` |
| The focal object's fill | `--graphic-primary` | `#7FA4C9` |
| One accent detail, such as a sheet of paper | `--paper` | `#F3EBD8` |

## Format

Landscape 4:3 by default, which fills a slide's picture block beside a short caption. Use 1:1
for the small pictures of a row (a timeline's entries). Change only the aspect ratio in the
FORMAT line and leave every other word intact.
