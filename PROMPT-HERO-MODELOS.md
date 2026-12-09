# Prompts para los modelos del hero (De sol e Infantiles)

El hero ya tiene el selector **Ópticos · De sol · Infantiles**. Aparece solo cuando hay
más de una foto. Hoy existe solo la de ópticos, así que el selector está oculto.

Para que el cambio entre modelos se vea fluido, las fotos nuevas tienen que **calzar con
la actual**: mismo ángulo, misma luz, mismo encuadre. Por eso conviene **adjuntar a
ChatGPT la foto actual como referencia**: `originales/anteojos-frente.png`.

Pega cada prompt en ChatGPT tal cual, en una conversación nueva, con la foto adjunta.
Está en inglés porque el generador sigue mejor así las instrucciones técnicas.

---

## 1. Gafas de sol → `originales/anteojos-sol.png`

```
I'm attaching a reference product photo of black acetate eyeglasses. Create a NEW product
photo that matches it exactly in camera angle, framing, lighting and style, so both images
can be swapped on a website without any jump.

MATCH THE REFERENCE:
- Same camera: almost straight front view, the glasses turned slightly so the LEFT temple
  is visible receding back into depth on the left side of the image, camera slightly below
  eye level.
- Same size and position: the frame fills about 95% of the image width, centered, with the
  same proportions as the reference.
- Same bright high-key studio lighting with long crisp white specular highlights along the
  glossy acetate.

NEW PRODUCT: a pair of sunglasses.
- Frame: thick glossy acetate in dark tortoiseshell (havana brown with amber spots), rounded
  panto shape similar to the reference, keyhole bridge, small silver hinge pins.
- Lenses: dark smoky gray-brown gradient sun lenses, darker at the top, slightly lighter at
  the bottom, with soft window-like reflections. NOT mirrored.

TRANSPARENT BACKGROUND (PNG with alpha). Only the glasses are visible. No shadow, no floor,
no text, no logos, no brand marks, no people, no props.
Photorealistic, razor sharp, landscape format, maximum resolution.
```

## 2. Infantiles → `originales/anteojos-infantiles.png`

```
I'm attaching a reference product photo of black acetate eyeglasses. Create a NEW product
photo that matches it exactly in camera angle, framing, lighting and style, so both images
can be swapped on a website without any jump.

MATCH THE REFERENCE:
- Same camera: almost straight front view, the glasses turned slightly so the LEFT temple
  is visible receding back into depth on the left side of the image, camera slightly below
  eye level.
- Same size and position: the frame fills about 95% of the image width, centered, with the
  same proportions as the reference.
- Same bright high-key studio lighting with long crisp white specular highlights.

NEW PRODUCT: children's eyeglasses.
- Frame: smaller, softer and rounder kids' frame in flexible glossy acetate, two-tone:
  navy blue front with a light sky-blue inner side and temples. Slightly thicker rims,
  friendly rounded shape, small silver hinge pins.
- Lenses: clear optical lenses, semi-transparent, with soft natural reflections. NOT sun
  lenses, NOT mirrored.

TRANSPARENT BACKGROUND (PNG with alpha). Only the glasses are visible. No shadow, no floor,
no text, no logos, no brand marks, no people, no props, no toys.
Photorealistic, razor sharp, landscape format, maximum resolution.
```

---

## Si ChatGPT no entrega fondo transparente

Cambia el párrafo `TRANSPARENT BACKGROUND…` por:

```
Pure white seamless background (#FFFFFF), perfectly even, no gradient, no floor line,
no shadow.
```

Con fondo blanco parejo igual sirve: yo le quito el fondo.

## Variantes si quieres probar

- **Sol con marco negro:** cambia `dark tortoiseshell (havana brown with amber spots)` por
  `deep glossy black`. Se parece más a la foto actual, pero se distingue menos al cambiar.
- **Sol con cristal verde clásico:** cambia `dark smoky gray-brown gradient` por
  `classic dark green G-15`.
- **Infantiles en otro color:** cambia `navy blue … light sky-blue` por
  `translucent coral red front with soft pink temples`.

## Qué revisar antes de pasármelas

1. Que la **patilla izquierda** se vea igual que en la foto actual, hacia atrás.
2. Que el marco ocupe **casi todo el ancho**, como la actual.
3. Que el fondo sea **transparente** o **blanco puro y parejo**.
4. En las de sol, que el cristal sea **oscuro pero no espejado**.

Guárdalas con estos nombres en `originales/` y avísame:

- `originales/anteojos-sol.png`
- `originales/anteojos-infantiles.png`

Después basta correr `python scripts/preparar-anteojos.py`. El script las recorta, genera
los tamaños para móvil, tablet y escritorio, y el selector aparece solo en el hero.
