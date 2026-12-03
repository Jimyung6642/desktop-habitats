# Water Lily

A plant layout draft based on the supplied aquarium photograph. Six rooted crowns
carry 28 submerged green and bronze lily leaves and three floating pads. A larger
left bank and smaller, receding crowns on the right frame an open diagonal channel.
Leaf size, height and orientation vary through the planting. Hairgrass clusters
around the banks over dark, individually modelled aquasoil grains.
This draft contains no fish or shrimp.

Each blade has a real basal cleft, arched midrib, uneven lobes, torsion, curled
margins and a drooping tip. Young leaves are partly furled. These are curved mesh
surfaces that cast their own shadows, with matte tissue and transmitted light.
Locally generated 2048² pigment maps contain subtle chlorophyll variation and
connected primary and fine branching veins; a shared bump map adds small vein
relief. Leaf surfaces have no dark spots. Smooth petioles and side lighting reveal
the folds. The reference photograph is not loaded by the wallpaper.

The scene shares the established tank's submerged foliage lighting and current,
animated shadow geometry, HDR rendering, 4× multisampling, contact shading and
cached water reflection. Rear leaves lose contrast gradually through the water.
Ultra defaults to the same 30 fps target, supersampling and 4K pixel budget;
battery power retains Ultra's selection while using Balanced's resolution and
20 fps cap. Plant geometry stays fixed across quality and power changes.

The macOS **Environment** menu offers **Water Lily** and **Neon Tetra with Cherry**.
**Quality** applies to the selected wallpaper. Water Lily has no Feed action.
Its browser quality selection is remembered independently.

Run `npm start` and open `/scenes/water-lily/` for the browser preview. Space pauses,
F enters fullscreen and H hides controls. Use
`/scenes/water-lily/?capture=1&time=18&quality=ultra` for a reproducible still.
Run `npm run check` and `npm test` for syntax, geometry and existing tank checks.
