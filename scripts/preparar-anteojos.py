"""Prepara las fotos de anteojos del hero (PNG con fondo transparente).

Uso:  python scripts/preparar-anteojos.py

Por cada modelo de MODELOS cuyo PNG exista en originales/:
1. Recorta el espacio vacío.
2. Guarda hasta tres tamaños en public/img/hero/<id>-<ancho>.webp (móvil, tablet, escritorio).
3. Escribe src/data/hero-imagen.json con la lista de modelos para el hero.

Si hay un solo modelo, el hero no muestra el selector.
"""

import json
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'public/img/hero'
ANCHOS = (800, 1200, 1632)

# id, nombre en el selector, archivo en originales/, texto alternativo
MODELOS = [
    ('opticos', 'Ópticos', 'anteojos-frente.png', 'Anteojos ópticos de acetato negro con cristales transparentes'),
    ('sol', 'De sol', 'anteojos-sol.png', 'Gafas de sol de acetato con cristales oscuros'),
    ('infantiles', 'Infantiles', 'anteojos-infantiles.png', 'Anteojos infantiles de colores con cristales transparentes'),
]


def recortar(ruta: Path) -> Image.Image:
    img = Image.open(ruta).convert('RGBA')
    caja = img.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    pad = 6
    return img.crop((max(0, caja[0] - pad), max(0, caja[1] - pad), min(img.width, caja[2] + pad), min(img.height, caja[3] + pad)))


def main() -> None:
    SALIDA.mkdir(parents=True, exist_ok=True)
    lista = []
    for id_, nombre, archivo, alt in MODELOS:
        ruta = RAIZ / 'originales' / archivo
        if not ruta.exists():
            print('Falta', archivo, '(se omite)')
            continue
        img = recortar(ruta)
        variantes = []
        for ancho in ANCHOS:
            w = min(ancho, img.width)
            if variantes and w <= variantes[-1]['w']:
                continue
            h = round(img.height * w / img.width)
            nombre_archivo = f'{id_}-{w}.webp'
            img.resize((w, h), Image.LANCZOS).save(SALIDA / nombre_archivo, quality=88, method=6)
            variantes.append({'src': f'/img/hero/{nombre_archivo}', 'w': w})
        lista.append(
            {
                'id': id_,
                'nombre': nombre,
                'alt': alt,
                'src': variantes[-1]['src'],
                'srcset': ', '.join(f"{v['src']} {v['w']}w" for v in variantes),
                'ancho': img.width,
                'alto': img.height,
            }
        )
        print('Listo', id_, img.size, [v['w'] for v in variantes])

    datos = RAIZ / 'src/data/hero-imagen.json'
    datos.write_text(json.dumps({'modelos': lista}, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
