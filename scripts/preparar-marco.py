"""Adapta la imagen de anteojos generada con ChatGPT para el hero.

Uso:  python scripts/preparar-marco.py ruta/a/la/imagen.png

Hace lo siguiente:
1. Si la imagen no trae transparencia, quita el fondo verde croma (#00FF00).
2. Recorta el espacio vacío alrededor del marco.
3. Detecta los dos huecos de los cristales y genera la máscara por donde se ve el local.
4. Guarda public/img/marco.webp, public/img/marco-mascara.png y actualiza src/data/marco.json.
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
SALIDA_IMG = RAIZ / 'public' / 'img'
DATOS = RAIZ / 'src' / 'data' / 'marco.json'


def quitar_verde(img: Image.Image) -> Image.Image:
    a = np.asarray(img.convert('RGB')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    verdor = g - np.maximum(r, b)
    alfa = np.clip(255 - (verdor - 40) * 4, 0, 255).astype(np.uint8)
    # Quita el reflejo verde de los bordes
    g2 = np.where(verdor > 0, np.maximum(r, b), g)
    rgb = np.stack([r, g2, b], axis=-1).clip(0, 255).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb, alfa]), 'RGBA')


def main(ruta: str) -> None:
    img = Image.open(ruta).convert('RGBA')
    alfa = np.asarray(img)[..., 3]
    if (alfa < 128).mean() < 0.05:
        print('La imagen no trae transparencia: quitando fondo verde croma.')
        img = quitar_verde(img)

    # Recorte con un pequeño margen
    caja = img.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if not caja:
        sys.exit('No se encontró el marco en la imagen.')
    m = int(0.02 * img.width)
    caja = (max(0, caja[0] - m), max(0, caja[1] - m), min(img.width, caja[2] + m), min(img.height, caja[3] + m))
    img = img.crop(caja)
    ancho, alto = img.size

    # Zonas transparentes: lo que toca el borde es fondo; lo que queda encerrado son los cristales
    zonas = img.getchannel('A').point(lambda v: 0 if v < 128 else 255)
    for x in range(ancho):
        for y in (0, alto - 1):
            if zonas.getpixel((x, y)) == 0:
                ImageDraw.floodfill(zonas, (x, y), 100)
    for y in range(alto):
        for x in (0, ancho - 1):
            if zonas.getpixel((x, y)) == 0:
                ImageDraw.floodfill(zonas, (x, y), 100)

    huecos = []
    arr = np.asarray(zonas).copy()
    valor = 1
    while True:
        ys, xs = np.nonzero(arr == 0)
        if len(xs) == 0:
            break
        semilla = (int(xs[0]), int(ys[0]))
        ImageDraw.floodfill(zonas, semilla, valor)
        arr = np.asarray(zonas).copy()
        sel = arr == valor
        yy, xx = np.nonzero(sel)
        huecos.append({'valor': valor, 'area': len(xx), 'caja': (xx.min(), yy.min(), xx.max(), yy.max())})
        valor += 1
        if valor > 99:
            break

    huecos = sorted(huecos, key=lambda h: h['area'], reverse=True)[:2]
    if len(huecos) < 2 or huecos[1]['area'] < 0.02 * ancho * alto:
        sys.exit('No encontré dos cristales vacíos. Revisa que los huecos de los lentes sean transparentes o verdes.')
    huecos.sort(key=lambda h: h['caja'][0])

    mascara = np.zeros((alto, ancho), np.uint8)
    for h in huecos:
        mascara[arr == h['valor']] = 255
    # Se agranda unos píxeles para que la foto quede bajo el borde interior del marco
    mascara_img = Image.fromarray(mascara, 'L').filter(ImageFilter.MaxFilter(7))
    blanco = Image.new('RGBA', (ancho, alto), (255, 255, 255, 0))
    blanco.putalpha(mascara_img)

    SALIDA_IMG.mkdir(parents=True, exist_ok=True)
    img.save(SALIDA_IMG / 'marco.webp', 'WEBP', quality=92, method=6)
    blanco.save(SALIDA_IMG / 'marco-mascara.png', optimize=True)

    x0, y0, x1, y1 = huecos[0]['caja']
    datos = {
        'marco': '/img/marco.webp',
        'mascara': '/img/marco-mascara.png',
        'ancho': ancho,
        'alto': alto,
        'lente': {
            'cx': round(float((x0 + x1) / 2 / ancho), 4),
            'cy': round(float((y0 + y1) / 2 / alto), 4),
            'w': round(float((x1 - x0) / ancho), 4),
            'h': round(float((y1 - y0) / alto), 4),
        },
    }
    DATOS.write_text(json.dumps(datos, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Listo: marco {ancho}x{alto}, cristal izquierdo {datos["lente"]}')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
