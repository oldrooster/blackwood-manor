# The look

A stop-motion puppet theatre at midnight: hand-painted surfaces, crooked frames, soft fabric, a face you can read from across the room.
Warm fire on one side, cold moon on the other, and plenty of dark between.

## Light

Most of the look is light, not detail. Each room has:

- a dim, cool `HemisphereLight`, so black never goes completely dead;
- **one** strong cold beam (moonlight, a stairwell) that casts shadows across the floor, with dust in it;
- warm `lamp`s beside every visible flame. Something that glows but lights nothing looks fake;
- one place the eye goes first. Leave the rest darker than feels right.

The hero carries a lantern and a soft light that follows them, so they stay readable everywhere. Shadow-casting lights are the main cost on phones: two a room at most.

`shade()` under every piece of furniture, or it floats. Something large and black near the camera (`M.fore`) adds depth, but keep it away from things to click.

## Finish

Set in `main.js`: exposure, gentle bloom, then a grade with grain and a vignette. When the ghost is near, `chill` turns flames and lamps cold.
Changing three.js versions has shifted bloom and shadows before. Compare `npm run shots` before and after.

## Texture and art

Painted in code in `textures.js` where possible: wood, stone, brick, marble, carpets, small landscapes. `wallpaper(…, tint)` gives each room its own colour for free.

Generated with Gemini (`gemini-3.1-flash-image`) where a painter's hand matters: the two portraits, damask, rug, floorboards, icons. Six images in all.
To add a picture, put it in `assets/` as a JPEG around 800–1500 px and add its name to `loadArt` in `textures.js`.

Prompts that matched the style:

- **Portrait** (3:4): "Antique oil painting portrait filling the whole image edge to edge, painting surface only, no frame, no canvas edge, no wall. *[Who, clothes, mood]* with exaggerated stylised gothic features like a stop-motion puppet film character: long narrow face… Head centred in upper half. *[Background colour]*, visible brushwork, cracked varnish, candlelit palette. No text, no signature."
- **Surface** (1:1): "Seamless tileable texture, flat orthographic scan of *[material]*, hand-painted stylised look. Perfectly even flat lighting, no shadows, no vignette, no border, no text."
- **Icons** (3:2, six at once, then cut up): "Sprite sheet of six game icons in an exact 3 columns by 2 rows grid, each centred and filling about 70 percent of its cell, on a perfectly uniform pure black background, no grid lines, no text, no frames. Hand-painted stylised gothic adventure game style, warm candlelit rim light, aged brass and ivory palette, bold readable silhouettes. *[The six things]*."

**Keeping a face the same:** `rose.jpg` and `ice.jpg` were made by sending Gemini a screenshot of the heroine along with the prompt, so the portrait and the picture are plainly her.
`ice.jpg` is shown full screen with `card()`: one painting costs less than modelling a scene that is seen once.

**Dark rooms:** keep the fill light very low, let her lantern cast the shadows, and leave one other light at the way out so there is always somewhere to head for.
**Outdoors:** blue snow, one hard moon from the side, black trees in two layers. The only warm colours are her and the lit window.

## On screen

IM Fell English, warm ivory on near-black, brass edges. Few words. Controls sit in the corners and stay out of the room.
Finger targets are at least 54 px, and the text option must not push anything off a 390 px wide screen.
