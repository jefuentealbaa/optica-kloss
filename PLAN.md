# Web Óptica Kloss — investigación y plan

## 1. Lo que sabemos (fuentes: carpeta del cliente + fichas de Google)

| | Óptica Kloss | Óptica Internacional |
|---|---|---|
| Dirección | Rengo 430, 2.º piso, local 41, Concepción | Galería Internacional, Barros Arana 565, local 53, Concepción |
| Teléfono | 9 4029 9575 | 9 8226 8709 |
| Google | 4,6 ★ (10 opiniones) | sin reseñas visibles |
| Abre | 9:30 (mar) | 10:00 (mar) |

- 15 años de trayectoria. Laboratorios **Rodenstock** y **Essilor** (Varilux en vitrina).
- Taller y sala de montaje propia → **cristales en stock listos en 1 día**, ajustes y reparaciones rápidas.
- Operativos oftalmológicos, convenio con **Sindicato Santander**.
- Instagram @optica_kloss (~2,9 K seguidores) anuncia **examen visual por $5.000**.
- Productos: monofocales, bifocales, multifocales, fotocromáticos, polarizados, ópticos, infantiles, sol, marcos, seguridad, deportivos, accesorios.
- Marca visual real (fotos del local): **naranja intenso + blanco + negro**, logotipo "optica Kloss" en minúsculas, muros blancos con franja naranja, paneles de marcos en vertical.

### Competencia directa (mismo eje Rengo / Barros Arana)
- Ópticas Linco (Rengo 478): 3,3 ★, local negro/rojo.
- Óptica Suiza: 3,4 ★, cerrada temporalmente.
- Plus Visión, VisionMax: fichas sin sitio propio fuerte.
- **Oportunidad:** ninguna óptica independiente del centro tiene un sitio con contenido real. Kloss casi no aparece en búsquedas web (solo directorios). Mejor nota que la competencia y entrega en 1 día son el diferencial.

## 2. Stack propuesto

| Capa | Elección | Por qué |
|---|---|---|
| Framework | **Astro 5** (TypeScript) | HTML estático = carga instantánea y SEO local fuerte; JS solo en las piezas interactivas (islas). |
| Interacción lente | **WebGL sin librerías** (≈ 2,4 kB gzip) | Shader de refracción real: aumento, distorsión de borde y aberración cromática. En la v1 no hizo falta OGL ni Three.js. |
| Animación | CSS + scroll nativo | En la v1 no hizo falta GSAP; respeta `prefers-reduced-motion`. |
| Estilos | CSS propio con variables (sin Tailwind) | Control fino de la estética; tokens de la marca Kloss. |
| Imágenes | `astro:assets` → AVIF/WebP | Las fotos originales pesan 4–5 MB cada una. |
| Datos | JSON local (sucursales, productos, horarios) | Fácil de editar; alimenta el schema `Optician` por sucursal. |
| Hosting | **Cloudflare Pages** | Igual que Revolution: gratis, CDN en Chile. |
| Contacto | Enlaces a WhatsApp + `tel:` + Google Maps | Sin backend que mantener. |

## 3. Concepto: "Todo se ve mejor con el lente correcto"

La página se presenta **desenfocada** y el lente es la herramienta que la enfoca. Cinco momentos:

1. **Hero — el lente como cursor.** Foto del local en desenfoque fuerte. Un lente circular sigue al cursor (en móvil, al dedo o se desliza solo) y enfoca lo que hay debajo, con refracción y halo cromático en el borde. Titular: *"Ve Concepción con nitidez."*
2. **Graduación con scroll.** Una carta de Snellen que pasa de borrosa a nítida mientras bajas, con un dial de dioptrías (−3,00 → 0,00). Introduce el examen visual de $5.000.
3. **Simulador de lentes.** Una misma escena de calle vista a través de unos anteojos; eliges el tipo y cambia el comportamiento:
   - Monofocal: todo nítido a una distancia.
   - Bifocal / multifocal: zonas lejos · intermedia · cerca (arrastras la vista hacia abajo).
   - Fotocromático: un control de sol oscurece el cristal.
   - Polarizado: desaparece el reflejo del asfalto mojado.
4. **Taller en 1 día.** Línea de tiempo del montaje (receta → corte → montaje → ajuste → entrega) con la foto real del taller.
5. **Dos lentes, dos sucursales.** Un par de anteojos donde cada lente es una sucursal: al pasar o tocar, se "enfoca" su mapa, dirección, horario y botón de WhatsApp.

Además: catálogo por categorías (hover con lupa), marcas Rodenstock/Essilor, convenio Santander, preguntas frecuentes con schema `FAQPage`.

### Dirección visual
- Base clara (blanco cálido) con negro tipográfico y **naranja Kloss** como acento — coherente con el local real.
- Titulares grandes, líneas finas, fotos reales del local (no stock).
- Sin métricas ni testimonios inventados: solo la nota real de Google cuando se pueda enlazar.

## 4. SEO local
- Páginas: `/`, `/sucursales/kloss-rengo`, `/sucursales/internacional-barros-arana`, `/examen-visual`, `/lentes/[tipo]`.
- Schema `Optician` + `LocalBusiness` por sucursal (NAP idéntico a Google), `BreadcrumbList`, `FAQPage`.
- Palabras clave: "óptica Concepción", "óptica centro Concepción", "examen visual Concepción", "lentes en 1 día Concepción", "multifocales Concepción", "óptica Rengo", "óptica Barros Arana".
- Enlace desde ambas fichas de Google a su página de sucursal.

## 5. Por confirmar con el cliente
- ¿Óptica Internacional va dentro del mismo sitio o como marca aparte?
- Horarios completos y número de WhatsApp de cada sucursal.
- ¿El examen visual de $5.000 sigue vigente? ¿Lo hace tecnólogo médico?
- Logo en vector (SVG/AI) y dominio (¿opticakloss.cl?).
- Permiso para usar las fotos tal cual.

## 6. Estructura de carpetas

```
WEB OPTICA KLOSS/
  src/
    components/   (LensHero, EyeChart, LensSimulator, BranchGlasses…)
    lib/lens-gl/  (shader de refracción con OGL)
    data/         (sucursales.json, productos.json)
    pages/
    styles/tokens.css
  public/
  astro.config.mjs
```
