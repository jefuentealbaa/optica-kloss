"""Prepara los logos de la marquesina (PNG con fondo transparente).

Uso:  python scripts/preparar-logos.py

Por cada logo de LOGOS en originales/laboratorios/<id>.png:
1. Recorta el espacio vacío.
2. Guarda public/img/labs/<id>.webp a doble del tamaño en que se muestra (nítido en pantallas retina).
3. Calcula una altura de visualización que iguala el peso visual: los logos anchos se muestran
   más bajos y los cuadrados más altos, para que todos ocupen un área parecida.
4. Escribe src/data/labs.json para Laboratorios.astro.
"""

import json
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / 'originales/laboratorios'
SALIDA = RAIZ / 'public/img/labs'

AREA = 92 * 92  # área objetivo en px (alto × ancho) a tamaño de escritorio
ALTO_MAX = 78
# Los logos con bloque de color sólido pesan más a igual área: se achican un poco
AJUSTE = {'zeiss': 0.94, 'essilor': 0.9}

# id, nombre, detalle bajo el logo
LOGOS = [
    ('rodenstock', 'Rodenstock', 'Cristales alemanes'),
    ('zeiss', 'Zeiss', 'Óptica alemana'),
    ('essilor', 'Essilor', 'Cristales franceses'),
    ('hoya', 'Hoya', 'Cristales japoneses'),
    ('varilux', 'Varilux', 'Multifocales de Essilor'),
    ('transitions', 'Transitions', 'Cristales fotocromáticos'),
]


def main() -> None:
    SALIDA.mkdir(parents=True, exist_ok=True)
    lista = []
    for id_, nombre, detalle in LOGOS:
        ruta = ORIGEN / f'{id_}.png'
        if not ruta.exists():
            print('Falta', ruta.name, '(se omite)')
            continue
        img = Image.open(ruta).convert('RGBA')
        caja = img.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
        pad = 4
        img = img.crop((max(0, caja[0] - pad), max(0, caja[1] - pad), min(img.width, caja[2] + pad), min(img.height, caja[3] + pad)))

        proporcion = img.width / img.height
        alto = min(ALTO_MAX, (AREA / proporcion) ** 0.5) * AJUSTE.get(id_, 1)
        alto = round(alto)
        ancho = round(alto * proporcion)

        # Archivo a 2× del tamaño mostrado (sin agrandar el original)
        alto_archivo = min(img.height, alto * 2)
        ancho_archivo = round(alto_archivo * proporcion)
        img.resize((ancho_archivo, alto_archivo), Image.LANCZOS).save(SALIDA / f'{id_}.webp', quality=92, method=6)

        lista.append({'id': id_, 'nombre': nombre, 'detalle': detalle, 'src': f'/img/labs/{id_}.webp', 'ancho': ancho, 'alto': alto})
        print(f'Listo {id_}: se muestra a {ancho}×{alto}px, archivo {ancho_archivo}×{alto_archivo}')

    (RAIZ / 'src/data/labs.json').write_text(json.dumps(lista, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
