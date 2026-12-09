# Web Óptica Kloss — v1

Sitio vitrina (no e-commerce) en Astro 5. Ver `PLAN.md` para la investigación y el concepto.

## Comandos

```
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/ (estático, listo para Cloudflare Pages)
```

## Estructura

- `src/data/sitio.ts` — sucursales, teléfonos, cristales, preguntas. **Aquí se editan los datos.**
- `src/components/` — una sección por archivo (Hero, Examen, Simulador, Taller, Catalogo, Sucursales, Preguntas).
- `src/scripts/lente-gl.ts` — lente WebGL del hero (sin librerías).
- `public/img/` — fotos del local optimizadas a WebP (originales en `../FOTOS`).

## Pendiente de confirmar con el cliente

- Horarios completos y si los números son WhatsApp.
- Vigencia del examen visual a $5.000.
- Logo en vector (hoy es una recreación tipográfica en `Logo.astro`).
- Dominio (en `astro.config.mjs` está `opticakloss.cl` como provisorio).
