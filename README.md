# HALE — Kenya edition

Next.js 16 + gsap. Run locally:

    npm install
    npm run dev      # http://localhost:3000

Deploy: push to GitHub, import the repo in Netlify (build command `npm run build`).

## What is different from the original template
- Prices are in KSh (see `src/config.ts`). They are placeholders: set your real ones.
- Two pieces added at the END of the rail (the hero rail's first eight are unchanged):
  `09` Westlands Suit and `10` Palm Camp Shirt, cut from your model photos.
- The lookbook uses the model in the black suit (`public/img/model.webp`).
- "Try it on" only uses pieces with `tryOn: true` in `src/config.ts` (09 and 10 for now).

## Pictures that are still the demo's
Any picture not listed in `LOCAL_IMAGES` (src/config.ts) loads from smartduke.studio:
the eight original garments, the street, workshop and strip photos.
To replace one: put your file in `public/img/` with the same name and add the name to `LOCAL_IMAGES`.

## Placeholders to replace for 09 and 10
- `09-front/back/flat.webp`, `10-front/back/flat.webp` are torso crops of the model photos on the
  760x917 frame. Front, back and flat are the same picture, so "Back" shows the front.
  Replace with proper garment cut-outs (front and back) when you have them.

## Adding the model in another piece
1. `public/img/wear-<id>.webp`: the model wearing it, 500x1402, cut out.
2. `public/img/<id>-flat.webp`: the garment alone, 760x917.
3. Add both names to `LOCAL_IMAGES` and set `tryOn: true` on the piece.
