"""Imagen para compartir el link (Open Graph, 1200×630): anteojos ópticos sobre blanco con halo cálido y el logo.

Uso:  python scripts/preparar-og.py  →  public/img/og-kloss.jpg
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
ANCHO, ALTO = 1200, 630
NARANJA = (242, 96, 12)

lienzo = Image.new('RGB', (ANCHO, ALTO), (255, 255, 255))

# Halo cálido detrás de los anteojos
halo = Image.new('L', (ANCHO, ALTO), 0)
ImageDraw.Draw(halo).ellipse((250, 170, 950, 690), fill=255)
halo = halo.filter(ImageFilter.GaussianBlur(120))
lienzo.paste(Image.new('RGB', (ANCHO, ALTO), (253, 226, 207)), mask=halo.point(lambda v: int(v * 0.8)))

# Anteojos
lentes = Image.open(RAIZ / 'originales/anteojos-frente.png').convert('RGBA')
lentes = lentes.crop(lentes.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
ancho_l = 900
lentes = lentes.resize((ancho_l, round(lentes.height * ancho_l / lentes.width)), Image.LANCZOS)
lienzo.paste(lentes, ((ANCHO - ancho_l) // 2 - 20, ALTO - lentes.height - 50), lentes)

# Logo: si es claro va sobre una píldora naranja, si es oscuro va directo
logo = Image.open(RAIZ / 'originales/logo-kloss.png').convert('RGBA')
logo = logo.crop(logo.getchannel('A').getbbox())
alto_logo = 92
logo = logo.resize((round(logo.width * alto_logo / logo.height), alto_logo), Image.LANCZOS)
visibles = [p for p in logo.getdata() if p[3] > 200]
claro = sum(sum(p[:3]) for p in visibles) / (3 * len(visibles)) > 200
x, y = (ANCHO - logo.width) // 2, 48
if claro:
    fondo = Image.new('RGBA', (ANCHO, ALTO), (0, 0, 0, 0))
    ImageDraw.Draw(fondo).rounded_rectangle((x - 34, y - 20, x + logo.width + 34, y + alto_logo + 20), radius=60, fill=NARANJA)
    lienzo.paste(fondo, mask=fondo)
lienzo.paste(logo, (x, y), logo)

salida = RAIZ / 'public/img/og-kloss.jpg'
lienzo.save(salida, quality=88, optimize=True, progressive=True)
print('Listo', salida.name, 'logo claro' if claro else 'logo oscuro')
