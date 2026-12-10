# 04 — Prototipado visual (identidad visual)

| Campo | Valor |
|---|---|
| Versión | 0.1 (propuesta, **pendiente de confirmación**) |
| Estado | La paleta base (Acid Lime, Plum, Chalk, Black) y el estilo **Cover Flow** fueron definidos por el cliente. Todo lo demás son propuestas de diseño **VD-01 a VD-26** (la v0.1 pasó por una revisión de diseño de interfaz, cuyos cambios son VD-15 a VD-17 y los ajustes de VD-05, VD-06, VD-08 y VD-10; VD-18 se añadió por decisión del usuario; VD-19 y VD-20 provienen de la fase de modernización visual; VD-21 a VD-23, de las fases de movimiento, navegación avanzada y experiencia táctil; VD-24 a VD-26, de la portada de inicio, la simplificación de Acceso y el modal interactivo del mapa), que se confirman en la sección 13. |
| Entrada | [01-vision-y-alcance](01-vision-y-alcance.md) · [05](requirements/05-functional-requirements.md) (RF) · [06](requirements/06-non-functional-requirements.md) (RNF) · [07](requirements/07-business-rules.md) (RN) · [13](requirements/13-open-questions.md) (D-01 a D-41) · [02-arquitectura](02-arquitectura.md) (AD-xx) |
| Alcance | Colores, tipografía, distribución, navegación, wireframes, componentes y experiencia de usuario. No incluye código de la aplicación. |

Los identificadores RF, RN, RNF y D remiten a los documentos de requisitos. Los **VD-xx** son decisiones de este documento.

## 1. Propósito y principios de diseño

La plataforma conecta a quien ofrece una mascota con quien quiere adoptarla. La interfaz debe sentirse **audaz, juguetona y moderna**: un fondo de tiza (Chalk) cálido, superficies ciruela (Plum) profundas como color principal de marca y un acento lima ácido (Acid Lime) presente en todo lo interactivo y seleccionado, que marca siempre «aquí se hace algo». Evita el aspecto clínico de una veterinaria y el aspecto genérico de una plantilla.

| # | Principio | Consecuencia de diseño |
|---|---|---|
| P1 | **La foto manda.** | Fotos grandes, recortes generosos, texto superpuesto solo sobre degradado Plum para asegurar lectura. |
| P2 | **Una acción primaria por pantalla.** | Solo «Quiero adoptar» (o la acción principal de cada pantalla) usa relleno Lime. El resto es secundario o fantasma. |
| P3 | **El estado nunca depende solo del color.** (RNF-020) | Cada estado lleva icono y texto además de color. |
| P4 | **Privacidad visible.** (RNF-001, RNF-002, D-15) | El mapa avisa «Ubicación aproximada». El contacto aparece bloqueado con un candado hasta que la solicitud sea aceptada. |
| P5 | **Consecuencias explícitas.** (RNF-016) | Toda acción irreversible abre un diálogo que dice qué ocurrirá. |
| P6 | **Mismo componente, tres vistas.** (RNF-024) | Una sola `PetCard` y un solo `PetActions` con variantes; nunca tres tarjetas distintas. |
| P7 | **Español cercano.** (RNF-014) | Tuteo, frases cortas, sin tecnicismos; los errores dicen qué corregir. |

## 2. Identidad de marca

| Elemento | Propuesta |
|---|---|
| Nombre de trabajo | **Hogar Peludo** (provisional; no afecta al código). |
| Promesa | «Encuentra a quien te está esperando». |
| Logotipo | Una huella cuyo cojinete central es un corazón, dentro de una «casa» de esquinas redondeadas. Se construye con trazos simples para poder reproducirlo con iconos de Lucide (`paw-print`, `heart`, `house`) en la demostración. |
| Versiones | Principal: Plum sobre Chalk. Inversa: Lime sobre Plum. Mínima (solo huella): círculo Lime con huella Plum, para el icono de pestaña. |
| Zona de respeto | Alrededor del logotipo, el alto de la huella. Tamaño mínimo: 24 px de alto. |
| Voz | Cercana, directa, esperanzadora, sin infantilizar. Español de Bolivia: «tú», «Cochabamba», «zona». |

**Ejemplos de microcopy** (van en `i18n/es.ts`, AD-10):

| Situación | Texto |
|---|---|
| Acción principal | «Quiero adoptar» |
| Solicitud enviada | «¡Listo! Avisamos a {responsable}. Verás la respuesta en Mis solicitudes.» |
| Sin resultados | «Ninguna mascota coincide con tus filtros. Prueba con otra zona o quita un filtro.» |
| Fin de la exploración | «No hay más mascotas por ahora. Vuelve pronto o prueba el catálogo.» |
| Contacto bloqueado | «El contacto se desbloquea si {responsable} acepta tu solicitud.» |
| Conflicto de versión | «Alguien más modificó este registro mientras lo editabas. Carga la versión actual para no perder su cambio.» |
| Almacenamiento lleno | «No hay espacio para guardar la foto. Quita una foto o restaura los datos de demostración.» |

## 3. Color

### 3.1 Paleta base (definida por el cliente)

| Token | Nombre | Hex | Rol |
|---|---|---|---|
| `lime` | Acid Lime | `#D9EF45` | **Acento de alta presencia (VD-18, acotado por VD-19):** acción primaria, página actual de la navegación, novedad («nuevo», avisos), titular destacado sobre Plum, iconos de vacíos y foco sobre superficies oscuras. Las opciones seleccionadas (chips, selector segmentado) usan Plum, no Lime. |
| `plum` | Plum | `#292044` | **Color principal de marca:** marca, titulares, barra de navegación, superficies oscuras (héroe, Cover Flow). |
| `chalk` | Chalk | `#EFF0E8` | Fondo general. |
| `ink` | Black | `#222126` | Texto principal. |

### 3.2 Derivados propuestos (VD-01)

Se añaden solo los tonos necesarios para hover, bordes, estados y texto secundario.

| Token | Hex | Uso |
|---|---|---|
| `plum-900` | `#1A142C` | Fondo del Cover Flow y pie; hover de superficies Plum. |
| `plum-500` | `#5B4A8A` | Enlaces, iconos activos sobre Chalk. |
| `plum-300` | `#8374B0` | **Borde de campos** y controles (≥ 3:1 sobre Chalk). |
| `plum-100` | `#E6E3F0` | Fondo de elementos seleccionados, chips activos. |
| `lime-600` | `#C6DD2E` | Hover/presionado del botón Lime. |
| `chalk-200` | `#E3E5DA` | Tarjetas y paneles sobre Chalk. |
| `chalk-300` | `#CDD0C0` | Divisores decorativos (no portan información). |
| `ink-soft` | `#5A5760` | Texto secundario y de ayuda. |
| `danger` | `#B3261E` | Botón destructivo/«Rechazar» (con texto blanco). |
| `white` | `#FFFFFF` | Superficie de tarjetas elevadas y campos (token `surface`, VD-20). |
| `plum-50` | `#F3F1F8` | Hover muy suave de filas y controles sobre blanco (VD-20). |
| `ok` | `#1B5E34` | Relleno de «Aceptada», con texto blanco (VD-19). |

### 3.3 Colores de estado (VD-02)

Cada estado se compone de **fondo + texto + icono Lucide + etiqueta** (RNF-020).

| Estado | Fondo | Texto | Icono | Etiqueta |
|---|---|---|---|---|
| Disponible | `#DDF3E3` | `#1B5E34` | `circle-check` | Disponible |
| No disponible | `#E6E3DA` | `#4A4750` | `circle-slash` | No disponible |
| Pendiente | `#FFE9B8` | `#6B4200` | `clock` | Pendiente |
| Aceptada | `ok` `#1B5E34` (relleno sólido) | `white` | `party-popper` | Aceptada |
| Rechazada | `#FADDE1` | `#9B1C2E` | `circle-x` | Rechazada |

### 3.4 Contraste verificado

Calculado con la fórmula WCAG 2.1 (script de verificación en el espacio de trabajo; se repite al fijar los valores en Tailwind). Mínimo exigido: 4,5:1 para texto y 3:1 para texto grande, iconos y bordes de controles (RNF-018).

| Texto / elemento | Fondo | Ratio | Resultado |
|---|---|---|---|
| `ink` | `chalk` | 13,93 | AAA |
| `ink-soft` | `chalk` | 6,17 | AA |
| `ink-soft` | `chalk-200` | 5,56 | AA |
| `plum` | `chalk` | 13,22 | AAA |
| `plum-500` | `chalk` | 6,56 | AA |
| `plum` | `plum-100` | 12,00 | AAA |
| `ink` | `lime` | 12,47 | AAA |
| `plum` | `lime` | 11,83 | AAA |
| `lime` | `plum` | 11,83 | AAA |
| `lime` | `ink` | 12,47 | AAA |
| `chalk` | `plum` | 13,22 | AAA |
| `white` | `plum-900` | 17,79 | AAA |
| `white` | `danger` | 6,54 | AA |
| `white` | `ok` | 7,79 | AAA |
| Estado Disponible | `#DDF3E3` | 6,67 | AA |
| Estado No disponible | `#E6E3DA` | 7,09 | AA |
| Estado Pendiente | `#FFE9B8` | 7,32 | AA |
| Estado Rechazada | `#FADDE1` | 6,35 | AA |
| Borde `plum-300` | `chalk` | 3,60 | AA (no texto) |

### 3.5 Reglas de uso

1. **`lime` jamás va como texto, icono ni borde sobre Chalk o blanco** (ratio 1,05:1). Sobre esos fondos, Lime solo aparece como **relleno** con texto `ink`.
2. Sobre Plum o Ink, Lime sí sirve como texto, icono y anillo de foco.
3. Botón primario (VD-15): relleno `lime` + texto `ink` + **borde completo `ink` de 2 px**. Sobre Chalk el Lime solo tiene 1,05:1 contra el fondo, así que el borde es lo que identifica el control (WCAG 1.4.11, 3:1). Sobre superficies Plum el borde puede omitirse.
4. Proporción orientativa por pantalla: 55 % Chalk, 20 % Plum, 15 % Lime y 10 % Ink (texto). Lime aparece en más sitios que antes (activo, seleccionado, insignias, titulares sobre Plum, iconos de vacíos), siempre como relleno con texto `ink` o `plum`, o como texto sobre Plum.
5. El *placeholder* de los campos usa `ink-soft` (6,49:1 sobre Chalk); nunca un gris más claro.
6. Se trabaja en **modo claro** (VD-03): no se implementa modo oscuro completo en la demostración. Las superficies Plum dan el contraste dramático.

### 3.6 Tokens para Tailwind (propuesta para `src/index.css`)

```css
@theme {
  --color-lime: #D9EF45;
  --color-lime-600: #C6DD2E;
  --color-plum: #292044;
  --color-plum-900: #1A142C;
  --color-plum-500: #5B4A8A;
  --color-plum-300: #8374B0;
  --color-plum-100: #E6E3F0;
  --color-chalk: #EFF0E8;
  --color-chalk-200: #E3E5DA;
  --color-chalk-300: #CDD0C0;
  --color-ink: #222126;
  --color-ink-soft: #5A5760;
  --color-danger: #B3261E;
  --color-surface: #FFFFFF;    /* cards, fields, dialogs (VD-20) */
  --color-plum-50: #F3F1F8;
  --color-ok: #1B5E34;         /* solid «Aceptada» (VD-19) */

  --color-ok-bg: #DDF3E3;      --color-ok-fg: #1B5E34;
  --color-off-bg: #E6E3DA;     --color-off-fg: #4A4750;
  --color-wait-bg: #FFE9B8;    --color-wait-fg: #6B4200;
  --color-no-bg: #FADDE1;      --color-no-fg: #9B1C2E;

  --font-display: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;
  --font-sans: "DM Sans", ui-sans-serif, system-ui, sans-serif;

  --radius-control: 0.75rem;
  --radius-card: 1.25rem;
  --radius-sheet: 1.75rem;

  /* Shadows are tinted with plum-900 (VD-20): one level per context. */
  --shadow-xs: 0 1px 2px rgb(26 20 44 / .08);
  --shadow-card: 0 1px 3px rgb(26 20 44 / .06), 0 10px 24px -14px rgb(26 20 44 / .3);
  --shadow-lift: 0 2px 4px rgb(26 20 44 / .06), 0 22px 40px -18px rgb(26 20 44 / .45);
  --shadow-overlay: 0 4px 8px rgb(26 20 44 / .08), 0 32px 64px -24px rgb(26 20 44 / .6);
  --shadow-press: 0 1px 0 rgb(26 20 44 / .25);

  /* Motion (VD-20, extended by VD-21): durations and curves. */
  --duration-fast: 120ms;
  --duration-base: 180ms;
  --duration-slow: 280ms;
  --duration-enter: 360ms;
  --duration-exit: 200ms;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-spring: linear(0, 0.42 9%, 0.9 20%, 1.06 30%, 1.02 42%, 0.99 58%, 1);

  --container-page: 1280px;
}
```

## 4. Tipografía (VD-04)

| Rol | Fuente | Pesos | Motivo |
|---|---|---|---|
| Titulares y marca | **Bricolage Grotesque** | 600, 700, 800 | Grotesca con carácter y proporciones algo irregulares; juguetona sin ser infantil. Combina con Lime y Plum. |
| Cuerpo e interfaz | **DM Sans** | 400, 500, 700 | Muy legible en tamaños pequeños, geométrica y amable. |

Ambas son de licencia libre. Se empaquetan con la aplicación (no se piden a un servicio externo, para cumplir RNF-010) y con `font-display: swap`. Se cargan solo los pesos listados.

| Estilo | Tamaño / interlineado | Fuente y peso | Uso |
|---|---|---|---|
| `display` | 40–56 px / 1,05 | Bricolage 800 | Titular del acceso y vacíos destacados. |
| `h1` | 32 px / 1,15 | Bricolage 800 | Título de pantalla. |
| `h2` | 24 px / 1,2 | Bricolage 600 | Secciones. |
| `h3` | 20 px / 1,25 | Bricolage 600 | Nombre de mascota en tarjeta. |
| `body` | 16 px / 1,5 | DM Sans 400 | Texto general. Nunca menos de 16 px en campos (evita el zoom en iOS). |
| `body-strong` | 16 px / 1,5 | DM Sans 700 | Datos clave. |
| `small` | 14 px / 1,45 | DM Sans 500 | Metadatos, ayudas, etiquetas de chip. |
| `micro` | 13 px / 1,3 | DM Sans 700, mayúsculas, +4 % | Insignias de estado. Solo con ratio ≥ 4,5:1. |

Reglas: titulares en `plum` o `chalk` (sobre Plum); cuerpo en `ink`; máximo 70 caracteres por línea en textos largos.

## 5. Estilo Cover Flow (VD-05)

Cover Flow es un carrusel con **perspectiva 3D**: la tarjeta activa está al frente, grande y de frente; las vecinas se inclinan hacia los lados, se alejan y se atenúan. Es el sello visual de la plataforma.

### 5.1 Geometría

Sea `k` la distancia (con signo) entre una tarjeta y la activa (`0` = activa). La geometría tiene **tres perfiles** según el ancho de pantalla (móvil < 768 px, tablet 768–1023 px, escritorio ≥ 1024 px); la tarjeta es una foto a sangre con la información y las acciones encima (§9.4).

| Parámetro | Móvil | Tablet | Escritorio | Notas |
|---|---|---|---|---|
| Tamaño de la tarjeta activa | ancho completo de la pantalla, sin bordes redondeados; alto = todo el espacio entre barras | `min(28rem, ancho − 7rem)` × alto del escenario | proporción 5:6, alto del escenario | El escenario ocupa el alto libre (flex); en escritorio entre 30 y 52 rem. |
| Perspectiva del contenedor | — | `1400px` | `1800px` | Origen en el centro. |
| Giro `rotateY` | `0°` (plano) | `-24°·sign(k)` | `-36°·sign(k)` | Las laterales «miran» hacia el centro. |
| Desplazamiento `translateX` | `103 %` (no asoman) | `78 %` / `140 %` | `66 %` / `118 %` | Del ancho de la tarjeta, para `\|k\| = 1` / `2`. |
| Profundidad `translateZ` | `0` | `-100px · \|k\|` | `-140px · \|k\|` | Con `\|k\| ≤ 2`. |
| Escala | `.94` / `.9` | `.9` / `.8` | `.84` / `.7` | `\|k\| = 1` / `2`. |
| Opacidad | `.7` / `0` | `.8` / `.4` | `.85` / `.5` | `1` en la activa; `0` más allá. Las no activas son `inert`. |
| Tarjetas montadas | 5 como máximo | 5 | 5 | |
| Transición | resorte de `springs.card` | | | Se aplica a `transform` y `opacity`. |
| Escenario | Fondo `plum-900` con un halo radial `plum` detrás de la tarjeta activa | | | Hace «flotar» las fotos. Sin reflejo: la tarjeta ocupa todo el alto. |

### 5.2 Interacción

| Entrada | Efecto |
|---|---|
| Arrastrar horizontalmente (Pointer Events, AD-07) | Recorre las mascotas; al soltar, se asienta en la más cercana. Umbral 48 px. El gesto solo actúa sobre el carrusel, para no chocar con el de «atrás» del navegador. |
| Clic en una tarjeta lateral | Pasa a ser la activa. |
| Clic o toque en la tarjeta activa | Abre el perfil detallado. |
| Flechas `←` `→` (con el foco en el carrusel) | Anterior / siguiente. |
| `P` / `L` / `Enter` | Pasar / Me gusta / Abrir perfil sobre la tarjeta activa. |
| Botones sobre la tarjeta | Siempre visibles, en una fila dentro de la foto: **Pasar**, **Quiero adoptar** (centro) y **Me gusta** (RNF-019). |
| Flechas ‹ › (escritorio y tablet) | Anterior / siguiente con el ratón; el arrastre y el teclado siguen igual. |
| Puntos indicadores | Muestran la posición; en móvil se reemplazan por «3 de 12». |
| Pulsar «Pasar» o «Me gusta» (o `P`/`L`) | Un sello breve («Paso» / «Me gusta») aparece sobre el escenario; es solo realimentación, no un gesto nuevo. |

**Decisión sobre el gesto (VD-06).** En el Cover Flow, arrastrar de lado **recorre**, no descarta (a diferencia de Tinder). «Pasar» y «Me gusta» son **botones siempre visibles**; no hay gestos ocultos (ni deslizar hacia arriba ni doble toque), porque chocan con el desplazamiento vertical de la página y no se descubren sin ayuda. Esto satisface RF-010 («con botones o deslizando») y RNF-019.

### 5.3 Dónde se usa (y dónde no) (VD-05)

| Lugar | Uso | Notas |
|---|---|---|
| **Vista Exploración** | Cover Flow completo, pantalla principal (sección 9.4). | Cola según D-31. Las pasadas salen y no vuelven en la sesión (RN-017). |
| **Galería del perfil** | **No.** Galería plana con miniaturas (sección 9.6). | Quien decide adoptar necesita ver la foto completa, sin inclinación ni deformación. |
| **Catálogo** | **No.** Sin franja «Recién llegadas». | Duplicaba las mismas mascotas y empujaba la rejilla bajo el pliegue. |
| **Mapa, formularios, solicitudes, Mis mascotas** | No. | El efecto estorbaría a la lectura y a la precisión. |

El Cover Flow es así un momento de descubrimiento acotado a una vista, no un tratamiento general: eso lo mantiene especial.

### 5.4 Reducción de movimiento y rendimiento

- Con `prefers-reduced-motion: reduce` el efecto 3D se sustituye por un carrusel plano con atenuación (sin rotación ni profundidad) y transición de 150 ms.
- Se montan como máximo 5 tarjetas a la vez, aunque la cola sea mayor; las imágenes se cargan de forma diferida (`loading="lazy"`) salvo la activa y sus vecinas.
- El contenedor lleva `role="region"` con `aria-roledescription="carrusel"` y cada tarjeta `aria-label="Mascota 3 de 12: Luna"`; solo la activa es enfocable.

## 6. Espaciado, forma, iconos y movimiento

| Aspecto | Regla |
|---|---|
| Espaciado | Escala de 4 px: 4, 8, 12, 16, 24, 32, 48, 64. Separación entre tarjetas 16 px (móvil) y 24 px (escritorio). |
| Radios | Controles `0.75rem` (12 px); tarjetas `1.25rem` (20 px); hojas y diálogos `1.75rem` (28 px); chips y botones redondos `9999px`. |
| Sombras | `shadow-xs` en controles; `shadow-card` en tarjetas en reposo; `shadow-lift` al pasar el cursor o al elevar (Cover Flow activa); `shadow-overlay` en diálogos; `shadow-press` en el botón primario. Teñidas de Plum, no grises. |
| Bordes | Tarjetas: sombra `shadow-card` con un aro de 1 px casi transparente (`plum-900` al 5 %); sin borde sólido (VD-20). Campos y controles: borde `plum-300` de 1 px en reposo y 2 px (`plum`) en foco. |
| Iconos | **Lucide React** (AD-06): 20 px en controles, 24 px en navegación, trazo 2 px, siempre con etiqueta visible o `aria-label`. |
| Foco | Anillo de 3 px `plum` con separación de 2 px sobre Chalk; `lime` sobre Plum o Ink. Nunca se elimina el contorno. |
| Movimiento | Tokens `--duration-fast/base/slow` (120/180/280 ms) y una sola curva `--ease-out`; Cover Flow 600 ms. Con movimiento reducido se detienen también las animaciones infinitas. Acento: el corazón de «Me gusta» rebota (escala 1 → 1,3 → 1) y se rellena de Plum; el botón Lime «se hunde» 2 px al presionarse. |
| Esqueletos | Bloques `chalk-200` con brillo suave en barrido (no parpadeo). |

## 7. Distribución y rejilla (responsive)

Mobile-first. RNF-021: funciona desde **360 px** sin desplazamiento horizontal.

| Punto de corte | Dispositivo | Contenedor | Catálogo | Navegación |
|---|---|---|---|---|
| < 640 px | Móvil | Ancho completo, margen 16 px | 2 columnas de tarjeta vertical corta; 1 columna con texto muy grande (VD-07) | Barra inferior de 5 elementos |
| 640–1023 px | Tablet | Margen 24 px | 2 columnas | Barra inferior; botón «Filtros» junto a «Explorar» (popup anclado al botón desde 768 px, hoja inferior en menos) |
| 1024–1279 px | Escritorio | Máx. 1120 px centrado | 3 columnas | Barra superior; botón «Filtros» a la derecha de «Explorar» que abre un popup anclado al botón; la rejilla usa todo el ancho |
| ≥ 1280 px | Escritorio amplio | Máx. 1280 px centrado | 4 columnas | Barra superior; igual que de 1024 px |

Reglas de distribución:

- **Zona de acciones del pulgar (móvil):** las acciones principales (Pasar / Me gusta / Quiero adoptar; «Publicar»; «Enviar») viven en la mitad inferior, por encima de la barra de navegación.
- **Objetivos táctiles** de al menos 44 × 44 px con 8 px de separación (RNF-018).
- **Cabecera pegajosa** (`sticky`) con filtros compactos en móvil.
- Respetar `safe-area-inset-bottom` bajo la barra inferior.

## 8. Navegación y mapa de pantallas

### 8.1 Estructura

La plataforma no tiene navegación anónima (D-35): `#/` presenta una portada de bienvenida pública sin usuarios ni datos del dominio, y desde allí toda pestaña pasa por **Acceso** (`#/acceso`) antes de entrar a las vistas funcionales. Las rutas usan *hash* (AD-03).

```mermaid
flowchart TD
    INI["#/<br/>Inicio (portada)"]
    ACC["#/acceso<br/>Elegir o registrar usuario"]
    EXP["#/explorar<br/>selector de vista"]
    CAT["#/explorar/catalogo<br/>Catálogo"]
    EXPL["#/explorar/exploracion<br/>Cover Flow"]
    MAP["#/explorar/mapa<br/>Mapa"]
    DET["#/mascotas/:id<br/>Perfil"]
    PUB["#/publicar<br/>Publicar mascota"]
    MM["#/mis-mascotas<br/>Mis mascotas"]
    EDT["#/mis-mascotas/:id/editar"]
    REC["#/mis-mascotas/:id/solicitudes<br/>Solicitudes recibidas"]
    MS["#/mis-solicitudes<br/>Mis solicitudes"]
    FAV["#/favoritos<br/>Mis favoritos"]
    MENU["Menú Yo (móvil)<br/>favoritos · cambiar usuario · restaurar demo"]

    INI -->|Buscar mi mascota ideal| ACC
    ACC --> EXP
    EXP --> CAT
    EXP --> EXPL
    EXP --> MAP
    CAT --> DET
    EXPL --> DET
    MAP --> DET
    FAV --> DET
    MS --> DET
    DET -->|Quiero adoptar| MS
    PUB --> MM
    MM --> EDT
    MM --> REC
    MENU --> ACC
    MENU --> FAV
```

### 8.2 Barra de navegación (VD-08)

La solicitud es el objetivo del producto: **«Solicitudes» es un elemento de primer nivel**, no un submenú. «Favoritos» es secundario en móvil y vive en «Yo».

| Elemento | Destino | Escritorio (barra superior) | Móvil (barra inferior) |
|---|---|---|---|
| Logotipo | Explorar | Izquierda | — |
| **Explorar** | `#/explorar` | Enlace | Icono `compass` |
| **Solicitudes** | `#/mis-solicitudes` | Enlace con `NoticeBadge` | Icono `send` con `NoticeBadge` |
| **Publicar** | `#/publicar` | Botón Lime con borde Ink, derecha | Botón central **elevado** Lime con `plus` |
| **Mis mascotas** | `#/mis-mascotas` | Enlace con `NoticeBadge` | Icono `paw-print` con `NoticeBadge` |
| **Favoritos** | `#/favoritos` | Enlace | Dentro de «Yo» |
| **Yo** (menú) | Menú: Favoritos (móvil), cambiar usuario, restaurar datos de demostración | Avatar con el nombre | Icono `circle-user-round` |

- En **Mis mascotas**, el `NoticeBadge` muestra la cantidad de **solicitudes pendientes sin ver** (`seenByOwner = false`, [03](03-modelo-de-datos.md) §4.4), se actualiza en vivo (RF-015, RF-020) y baja al abrir las solicitudes de esa mascota.
- En **Solicitudes**, el `NoticeBadge` muestra las solicitudes **resueltas sin ver** (D-30), de modo que el interesado vea la respuesta sin abrir ningún menú. La lista las resalta.
- Sin avisos, ningún contador se muestra. El número va con texto accesible («2 solicitudes nuevas»).
- El elemento activo se marca con **píldora Lime + texto en negrita**, no solo con color.
- La barra superior es Plum con texto Chalk; el elemento activo es una píldora Lime con texto Ink. La barra inferior es Plum con iconos Chalk y activo Lime. El `NoticeBadge` es Lime con número Ink y borde Ink, legible sobre Plum y sobre Chalk. Respeta `safe-area-inset-bottom` y el botón elevado no debe tapar el contenido (se reserva su alto como margen inferior). Respeta `safe-area-inset-bottom` y el botón elevado no debe tapar el contenido (se reserva su alto como margen inferior).
- Sin sesión (o si la sesión deja de existir, D-32) solo se ve la pantalla de Acceso, con el aviso correspondiente.

### 8.3 Selector de vista (VD-09)

En la fila de la cabecera de **Explorar**, a la derecha y después del botón «Filtros», un control segmentado de solo iconos (el nombre va en `title` y para lectores de pantalla): `layout-grid` Catálogo · `layers` Exploración · `map` Mapa. En pantallas muy estrechas la fila se parte y el grupo baja alineado a la derecha. Los **filtros se conservan** al cambiar de vista (RF-012) y se guardan por pestaña (`adopt.filters`). **La vista elegida también se recuerda por pestaña** (`adopt.view`): al volver a «Explorar» (o recargar) se abre la última vista, y el enlace «← Volver a explorar» del perfil (y los botones «Explorar mascotas» de Favoritos y Mis solicitudes) llevan a ella; la primera vez se abre **Exploración**.

## 9. Wireframes por pantalla

Los nombres, especies y zonas de los wireframes son ilustrativos; los datos de ejemplo reales están en [03, sección 9](03-modelo-de-datos.md).

Convenciones: `[ Botón ]` acción, `( ) ` opción, `▓` foto, `▼` desplegable, `◉` activo, `♡` favorito. Se muestra móvil (360 px) y, cuando cambia, escritorio.

### 9.0 Inicio (portada, VD-24)

Portada pública en `#/` dividida en dos bandas horizontales a ancho completo, sin mostrar usuarios ni registro:

```
┌──────────────────────────────────────────────────────────┐
│  🐾 Hogar Peludo                                         │
│                                                          │
│           ▓▓▓▓ Foto rotativa de mascotas ▓▓▓▓            │
│      Encuentra la mascota que mejor encaja contigo       │
│            [  Buscar mi mascota ideal  ]  (Lime)         │
│                                                          │
│                  [■] [□] [□] [□]  [⏸]                    │
├──────────────────────────────────────────────────────────┤
│ ░░░░░░░░░░░░░░░ Franja inferior Plum ░░░░░░░░░░░░░░░░░░░ │
│                                                          │
│    ( 🐾 )    Adopción de mascotas por afinidad           │
│   Emblema    «No elegimos a un amigo por su estatura,    │
│              su color o su nombre...» (max 70ch)         │
└──────────────────────────────────────────────────────────┘
```

- **Banda superior:** carrusel a sangre completa con conjunto fijo de fotos de demostración (`seed/pets/`), rotación automática periódica (5 s) con transición suave y velo Plum para garantizar contraste AA del titular y controles. Incluye indicadores rectangulares clicables (área táctil ≥ 44 px), botón de pausar/reanudar, navegación por teclado y respeto a `prefers-reduced-motion` (RNF-018).
- **Acción principal:** botón Lime con texto Ink **«Buscar mi mascota ideal»** que lleva a `#/acceso` (o directo a `#/explorar` si la pestaña ya tiene sesión).
- **Banda inferior:** franja sólida Plum (`bg-plum text-chalk`) con emblema de marca y la leyenda completa de afinidad al final de la página (apilada en móvil desde 360 px y en dos columnas desde escritorio).

### 9.1 Acceso (RF-001, RF-002, RF-003, VD-25)

Cabecera superior a ancho completo en Plum con `BrandMark` inverso centrado (mismo estilo que `AppShell`), seguida de una columna única centrada sobre Chalk, sin mosaico de fotos (las fotos rotativas pasaron a la portada `#/`, VD-24).

```
┌─────────────────────────────────────────┐
│ ░░░░░░░░░  🐾 Hogar Peludo  ░░░░░░░░░░░ │
├─────────────────────────────────────────┤
│ ← Volver al inicio                      │
│                                         │
│ Entra como…  (h1, Plum)                 │
│ Elige un perfil o crea el tuyo.         │
│ ┌─────────────────────────────────────┐ │
│ │ (A) Ana Flores · 4 mascotas       > │ │
│ └─────────────────────────────────────┘ │
│ ┌─────────────────────────────────────┐ │
│ │ (L) Luis Vargas · 8 mascotas      > │ │
│ └─────────────────────────────────────┘ │
│ ────────────────── o ────────────────── │
│ [             Registrarme             ] │
│ Es una demostración: no hay contraseña. │
│ ↻ Restaurar datos de demostración       │
└─────────────────────────────────────────┘
```

- «Registrarme» reemplaza en la misma página el encabezado «Entra como…» y la lista de usuarios por un formulario con **Nombre** y **Teléfono o correo** (al menos uno). Errores en línea: «Escribe tu nombre.», «Indica un teléfono o un correo.», «Ese contacto ya está registrado.» (D-27). «Cancelar» o Esc cierran el formulario, restauran la lista actualizada en vivo (RF-020) y devuelven el foco a «Registrarme».
- La nota de «sin contraseña» es visible y honesta (RIE-02, RNF-005).
- Bajo la lista figura el enlace secundario «Restaurar datos de demostración» (RF-022), con el mismo diálogo de 9.12.

### 9.2 Barra de filtros (común a las tres vistas, RF-012)

```
Cabecera de Explorar (todos los anchos)      Al pulsar «Filtros»
┌──────────────────────────────────────┐     ┌───────────────────┐
│ Explorar     [Filtros (2)] [▦][◫][⌖] │     │ Filtros        [x]│
│ [Perro x][Adulto x] [Limpiar]        │     │ Especie           │
│ 7 resultados                         │     │ (◉) Perro ( ) Gato│
│                                      │     │ Etapa de vida     │
└──────────────────────────────────────┘     │ Zona ▼ Todas      │
                                             │[Limpiar][Ver 7 …] │
Popup anclado al botón desde 768 px; hoja    └───────────────────┘
inferior por debajo de 768 px.
```

- **Especie:** perro/gato. **Etapa:** cachorro, joven, adulto, senior (un solo valor a la vez, en chips; pulsar de nuevo lo quita). **Zona:** lista de zonas de Cochabamba con escritura para filtrar la lista (el catálogo de zonas sale de D-41). Cada opción muestra barrio y municipio: 15 nombres se repiten entre Cochabamba y Tiquipaya.
- El contador de resultados se anuncia con `aria-live="polite"`.
- Los filtros activos se muestran como chips Plum-100 con `x` para quitarlos; «Limpiar» los quita todos.
- Orden por defecto: más reciente primero.

### 9.3 Catálogo (RF-008)

```
Móvil
┌─────────────────────────────┐
│ [◉Catálogo|Exploración|Mapa]│
│ [filtros]                   │
│ 7 mascotas en Cochabamba    │
│ ┌───────────┐ ┌───────────┐ │
│ │ ▓▓▓▓▓▓ ♡  │ │ ▓▓▓▓▓▓ ♡  │ │
│ │ Luna      │ │ Rocky     │ │
│ │ Gato·Joven│ │ Perro·Adulto│
│ │ 📍 Sarco  │ │ 📍 Queru… │ │
│ └───────────┘ └───────────┘ │
│ ┌───────────┐ ┌───────────┐ │
│ │ …         │ │ …         │ │
├─────────────────────────────┤
│ Explorar Solic. (+) Mascotas Yo│
└─────────────────────────────┘
```

- Tarjeta (`PetCard` variante `catalogo`, VD-16): foto 4:5 con esquinas de 20 px, botón `♡` flotante arriba a la derecha, nombre (h3), especie · etapa y zona con `map-pin`. **No lleva botón «Quiero adoptar»**: toda la tarjeta (salvo el `♡`) abre el perfil, donde está la única acción primaria. Así no compiten 12 botones Lime y la tarjeta respira a 2 columnas en móvil.
- En escritorio (≥ 1024 px) puede mostrarse un botón secundario «Ver perfil» al pasar el cursor o enfocar, nunca Lime.
- Sin las mascotas propias (D-28) ni las no disponibles (RN-005).
- Estados: carga (esqueletos), vacío («Ninguna mascota coincide…» + botón «Limpiar filtros»), error.
- Cambios que llegan de otras pestañas: banner «Ver {n} nuevas» en vez de reordenar la rejilla (VD-11).

### 9.4 Exploración en Cover Flow (RF-010)

Escenario Plum que ocupa todo el alto libre entre las barras. La **fotografía es la protagonista**: la tarjeta es una foto a sangre (`object-cover`) con un degradado Plum inferior que sostiene el texto; no hay bloque blanco debajo.

```
┌──────────────────────────┐
│┌────────────────────────┐│
││ ▣ 4 fotos              ││  indicador de fotos (si hay más de una)
││        FOTO            ││
││ ░░░░░ degradado ░░░░░░ ││
││ Mía              Ver perfil ›
││ Gato · Cachorro · Hembra││
││ 📍 Chalancalle         ││
││ (✕)[ Quiero adoptar ](♡)││  fila única, 56 px
│└────────────────────────┘│
│        ● ○ ○ ○           │  «3 de 12» en móvil
└──────────────────────────┘
```

- Tres botones **siempre visibles** dentro de la tarjeta activa: **Pasar** (`x`), **Quiero adoptar** (primario Lime, al centro, el más ancho) y **Me gusta** (`heart`). Tamaño táctil ≥ 56 px.
- Tocar la tarjeta abre el perfil; «Ver perfil ›» es su indicación visible. No hay botón de perfil aparte.
- Datos sobre la foto, por prioridad: nombre, especie · etapa de vida · sexo, zona. La descripción y el resto van en el perfil. (El modelo no tiene raza ni edad numérica.)
- **Móvil:** la tarjeta ocupa todo el espacio entre barras y de borde a borde, sin fondo de escenario; los Filtros y el selector de vista flotan sobre la foto como controles compactos y translúcidos. En tablet y escritorio flotan igual sobre la esquina del escenario, y el título y el contador quedan solo para lectores de pantalla; con filtros activos vuelven a su fila. **Tablet:** composición intermedia. **Escritorio:** tarjeta activa 5:6 grande y vecinas con perspectiva (§5.1).
- **Pantalla completa (solo tablet y escritorio, ≥ 768 px):** un botón «Pantalla completa» en la esquina superior izquierda del escenario lo extiende sobre toda la ventana, tapando cabecera, barra inferior y pie. El escenario conserva la misma composición, con la tarjeta activa a todo el alto; los controles flotantes de Filtros y vista no se muestran. El botón pasa a «Salir de pantalla completa»; `Esc` también sale. Es solo visual: no cambia la cola, las acciones ni la persistencia, y el estado no se guarda. En móvil no existe porque la tarjeta ya ocupa todo el espacio.
- La cola excluye pasadas, favoritas y con solicitud previa (D-31). Si la mascota activa deja de estar disponible en otra pestaña, se retira con una transición y se anuncia («Luna ya no está disponible»).
- Fin de cola: el escenario muestra un vacío ilustrado «No hay más mascotas por ahora» con botones «Ir al catálogo» y «Quitar filtros».
- Ayuda de primer uso (una vez por pestaña): globo «Desliza de lado para ver más». Las acciones no dependen de ella: los botones siempre están a la vista.

### 9.5 Mapa (RF-011)

```
┌─────────────────────────────┐
│ [Catálogo|Exploración|◉Mapa]│
│ [filtros]                   │
│ ┌─────────────────────────┐ │
│ │      ░ OpenStreetMap ░  │ │
│ │   (3)         (1)       │ │  ← marcador por zona; el número
│ │        (2)              │ │    indica cuántas mascotas hay
│ │ ℹ Ubicación aproximada  │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │▓▓  Luna · Gato · Joven  │ │  ← tarjeta resumida (hoja inferior
│ │    📍 Sarco        [Ver]│ │    en móvil; popup en escritorio)
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

- Marcador: gota Plum con borde Lime y, si la zona agrupa varias, un número. Seleccionado: Lime relleno con borde Plum y escala 1,2. Al pasar el cursor muestra un tooltip con la paleta oficial (`Plum-900` / `Chalk`) indicando únicamente el tipo de mascota (ej. «2 perros», «1 gato»). El mapa permite acercar y alejar con la rueda del ratón además de los botones `+`/`-`.
- Al pulsar un marcador (o su botón equivalente de zona por teclado) se abre un **modal interactivo** (`Dialog`, hoja inferior deslizable en móvil y panel centrado en escritorio, VD-26) con la foto de la mascota, sus rasgos públicos (sin contacto ni dirección exacta), un extracto de la descripción, el botón de favorito (`PetActions`) y la acción principal **«Ver perfil completo»** (manteniendo «Quiero adoptar» solo en el perfil). Si la zona agrupa varias mascotas, el modal incluye un selector interno (píldoras con nombre y controles anterior/siguiente) para recorrerlas sin salir del modal (RF-011, «alternativos»).
- Los botones de zona bajo el mapa muestran al pasar el cursor o enfocar con teclado un **tooltip** con la paleta oficial (`Plum-900` / `Chalk`, `role="tooltip"`, descartable con `Esc`) indicando el tipo de animal, la edad (etapa de vida) y el tamaño de cada mascota en esa zona.
- Aviso permanente sobre el mapa: «Ubicación aproximada de la zona. Nunca mostramos la dirección exacta.» (RNF-002, D-15).
- No hay botones de rutas, distancias ni «cerca de mí» (fuera de alcance).
- Si el mapa base no carga: bloque Chalk-200 con `map-off` y «No pudimos cargar el mapa. Las demás vistas siguen funcionando.» + botón «Ir al catálogo» (RNF-011).

### 9.6 Perfil de la mascota (RF-009, RF-014, RF-019)

```
Móvil                                 Escritorio (2 columnas)
┌───────────────────────────┐         ┌──────────────────┬──────────────┐
│ ← Volver                  │         │ ┌──────────────┐ │ Luna         │
│ ┌───────────────────────┐ │         │ │              │ │ Gato · Joven │
│ │        ▓▓▓▓▓▓         │ │         │ │    ▓▓▓▓▓▓    │ │ Hembra · 📍Sarco│
│ │        ▓▓▓▓▓▓         │ │         │ └──────────────┘ │ [Disponible] │
│ └───────────────────────┘ │         │ [▓][▓][▓]  1 / 3 │ ─────────── │
│ [▓][▓][▓]   1 / 3         │         ├──────────────────┤ [Quiero      │
│ Luna        [Disponible]  │         │ Sobre Luna       │  adoptar]    │
│ Gato · Joven · Hembra     │         │ Descripción…     │ [♡ Me gusta] │
│ 📍 Sarco                  │         │ Detalles         │ ─────────── │
│ Sobre Luna …              │         │ ✔ Vacunada       │ Responsable  │
│ ✔ Vacunada ✔ Esterilizada │         │ ✔ Esterilizada   │ 🔒 Contacto  │
│ Responsable               │         └──────────────────┴──────────────┘
│ 🔒 El contacto se …       │
├───────────────────────────┤
│ [♡]  [ Quiero adoptar ]   │   ← barra de acción fija (móvil)
└───────────────────────────┘
```

- **Galería plana** (VD-17): foto grande sin inclinación, deslizable en móvil, con miniaturas y contador «1 / 3»; tocar la foto la amplía a pantalla completa. Con una sola foto no hay miniaturas.
- **Bloque de contacto (`ContactCard`)** tiene tres estados:
  1. *Bloqueado* (sin solicitud o pendiente): candado + «El contacto se desbloquea si {responsable} acepta tu solicitud.»
  2. *Visible* (solicitud aceptada): nombre y teléfono/correo con botones «Copiar» (RN-006, RF-019).
  3. *Propia* (el responsable ve su perfil desde «Mis mascotas»): se muestra su propio contacto, sin botón «Copiar» y sin acciones de adopción.
- El botón **Quiero adoptar** (la única acción Lime de la pantalla) cambia según el estado del usuario: normal → «Quiero adoptar»; pendiente → «Solicitud enviada» (deshabilitado, con `clock`); rechazada → «No disponible para ti» con explicación; aceptada → «¡Aceptada!» y se ve el contacto.
- Mascota no disponible (acceso por enlace): se informa con un aviso y se desactivan las acciones (RN-005).

### 9.7 Publicar / editar mascota (RF-004, RF-005)

Formulario en **una sola pantalla** con secciones numeradas (RNF-015). En escritorio, a dos columnas (datos | fotos y vista previa).

```
┌─────────────────────────────┐
│ ← Publicar una mascota      │
│ 1 Fotos *                   │
│ ┌────┐┌────┐┌────┐ [+ Añadir]│
│ │ ▓▓ ││ ▓▓ ││ ▓▓ │  portada ★│
│ └────┘└────┘└────┘          │
│ 2 Sobre la mascota          │
│ Nombre *        [________]  │
│ Especie *  (◉ Perro)( ) Gato│
│ Etapa *    [Cachorro]…      │
│ Sexo *     ( ) Hembra ( ) Macho│
│ Descripción *   [_________] │
│ 3 Dónde está                │
│ Zona de Cochabamba * [ ▼ ]  │
│ 4 Contacto *                │
│ Nombre [____] Tel/correo [__]│
│ 5 Detalles (opcional) ▾     │
│ Tamaño · Vacunada · Esterilizada│
│ Con niños · Con otras mascotas│
├─────────────────────────────┤
│ [ Publicar mascota ]        │ ← barra fija
└─────────────────────────────┘
```

- Los campos obligatorios (RN-015) llevan «*» **y** la palabra «obligatorio» en el lector de pantalla.
- Fotos: se aceptan JPG/PNG/WebP hasta 5 MB por archivo (RNF-013); se reducen en el navegador; mientras se procesan, cada miniatura muestra progreso; la primera es la **portada** (se puede reordenar y quitar). Sin foto: «Añade al menos una foto de tu mascota.»
- El contacto se propone con el del perfil y se puede ajustar (D-26).
- Validación: al salir de cada campo y al enviar; el resumen de errores enfoca el primer campo con error. Mensajes tipo «Escribe un nombre para la mascota.».
- Al guardar con éxito: toast «Luna ya está publicada» y navegación a «Mis mascotas».

### 9.8 Mis mascotas (RF-006, RF-007, RF-015)

```
┌───────────────────────────────┐
│ Mis mascotas        [+ Publicar]│
│ ┌───────────────────────────┐ │
│ │▓▓ Luna     [Disponible]   │ │
│ │   Gato · Joven            │ │
│ │   ● 2 solicitudes nuevas  │ │
│ │   Disponible  [●──]       │ │  ← interruptor
│ │   [Ver solicitudes][Editar]│ │
│ ├───────────────────────────┤ │
│ │▓▓ Max   [No disponible]   │ │
│ │   Sin solicitudes pendientes│ │
│ └───────────────────────────┘ │
└───────────────────────────────┘
```

- El **interruptor de disponibilidad** es un `switch` con texto («Disponible» / «No disponible»). Al apagarlo con solicitudes pendientes: diálogo «Se cerrarán {n} solicitudes pendientes y esas personas recibirán el aviso «Mascota ya no disponible». ¿Continuar?» (RF-006, RN-010, D-22).
- El indicador de solicitudes nuevas usa Plum relleno con número y texto «solicitudes nuevas» (no solo un punto de color).
- Estado vacío: «Aún no publicaste ninguna mascota» + botón «Publicar mi primera mascota».

### 9.9 Solicitudes recibidas (RF-016, RF-017, RF-018)

```
┌───────────────────────────────┐
│ ← Solicitudes de Luna         │
│ Pendientes (2)  Resueltas (1) │
│ ┌───────────────────────────┐ │
│ │ (C) Carlos Mamani         │ │
│ │ 📞 7xx-xxxxx  ✉ …         │ │
│ │ Pidió hace 2 horas [Pendiente]│
│ │ [✕ Rechazar] [✓ Dar en adopción]│
│ └───────────────────────────┘ │
└───────────────────────────────┘
```

- Cada solicitud muestra los datos del interesado (nombre y contacto vigentes, MD-04), la fecha y el estado.
- **Dar en adopción** (Lime) abre el diálogo: «Luna pasará a *No disponible* y se rechazarán las otras {n} solicitudes pendientes. Carlos verá tu contacto.» → [Cancelar] [Dar en adopción].
- **Rechazar** (outline `danger`) abre: «Carlos no podrá volver a solicitar a Luna.» → [Cancelar] [Rechazar].
- Resueltas: se listan con su estado y, si fue cierre del sistema, el motivo («Mascota ya dada en adopción»).
- Si otra pestaña resolvió antes, se informa «Esta solicitud ya fue resuelta» y se actualiza la lista (RN-022).

### 9.10 Mis solicitudes (RF-019)

```
┌───────────────────────────────┐
│ Mis solicitudes               │
│ [Todas][Pendientes][Aceptadas]│
│ ┌───────────────────────────┐ │
│ │▓▓ Luna  [🎉 Aceptada] ●nuevo│ │
│ │   Responsable: Ana Rojas  │ │
│ │   📞 7xx-xxxxx  [Copiar]  │ │
│ ├───────────────────────────┤ │
│ │▓▓ Rocky [⏰ Pendiente]    │ │
│ │   Esperando respuesta     │ │
│ ├───────────────────────────┤ │
│ │▓▓ Toby  [✖ Rechazada]     │ │
│ │   Mascota ya dada en adopción│ │
│ └───────────────────────────┘ │
└───────────────────────────────┘
```

- Solo las **aceptadas** muestran el contacto (RN-006). Las demás muestran el motivo cuando existe.
- La etiqueta «nuevo» marca resoluciones no vistas (D-30) y desaparece al abrir la lista.
- No hay botón de cancelar (versión posterior, D-21).

### 9.11 Mis favoritos (RF-013)

Rejilla de `PetCard` con el corazón relleno. Quitar un favorito lo retira de la lista con un toast «Quitada de favoritos» y opción «Deshacer». Vacío: «Aún no marcaste favoritas. Toca ♡ en las que te gusten.» + «Explorar mascotas». Las mascotas que dejaron de estar disponibles se muestran atenuadas con la etiqueta «No disponible» y sin botón de adoptar.

### 9.12 Menú de usuario y restaurar datos (RF-003, RF-022)

Menú desplegable (escritorio) u hoja inferior (móvil) con: nombre y contacto del usuario, **Mis favoritos** (solo móvil; en escritorio es un enlace de la barra), **Cambiar de usuario** (vuelve al Acceso de esta pestaña) y **Restaurar datos de demostración** (zona de peligro, al final, color `danger`).

«Restaurar» abre un diálogo con título «¿Restaurar los datos de demostración?» y texto «Se borrarán las mascotas, solicitudes y usuarios nuevos de **todas** las pestañas abiertas y se volverá al estado inicial. Esta acción no se puede deshacer.» → [Cancelar] [Sí, restaurar]. Exige un segundo paso accesible por teclado: **escribir «RESTAURAR»** para habilitar el botón (VD-10).

## 10. Catálogo de componentes

Los componentes de `components/` no conocen servicios ni datos: reciben todo por propiedades (regla 4 de [02-arquitectura](02-arquitectura.md#3-vista-general-por-capas)).

| Componente | Propósito | Variantes | Propiedades principales |
|---|---|---|---|
| `PetCard` | Presentar una mascota. Única tarjeta de las tres vistas (RNF-024). | `catalogo` (sin acción primaria), `coverflow`, `resumen` (mapa), `fila` (Mis mascotas/favoritos/solicitudes) | `pet`, `variant`, `liked`, `requestState`, `onOpen` |
| `PetActions` | Acciones «Me gusta», «Pasar» (solo exploración) y «Quiero adoptar». Una sola implementación. | `completo` (3 botones), `compacto` (corazón + adoptar), `solo-adoptar` | `pet`, `liked`, `requestState`, `showPass`, `onLike`, `onPass`, `onAdopt` |
| `CoverFlow` | Carrusel 3D de la vista Exploración (sección 5). | — | `items`, `renderItem`, `activeIndex`, `onActiveChange` |
| `PhotoGallery` | Galería plana del perfil: foto grande, miniaturas y ampliación. | — | `photos`, `alt`, `activeIndex` |
| `StatusBadge` | Mostrar un estado con icono y texto (RNF-020). | `disponible`, `no-disponible`, `pendiente`, `aceptada`, `rechazada` | `status`, `size` |
| `ContactCard` | Mostrar o bloquear el contacto del responsable (RN-006). | `bloqueado`, `visible` | `state`, `contact`, `ownerName` |
| `FilterBar` | Especie, etapa y zona. | `lateral` (escritorio), `chips+hoja` (móvil) | `value`, `onChange`, `zones`, `resultCount` |
| `ViewSwitcher` | Cambiar entre Catálogo, Exploración y Mapa. | — | `view`, `onChange` |
| `Button` | Acción. | `primary` (Lime con borde Ink, VD-15), `secondary` (Plum outline), `ghost`, `danger` | `variant`, `size`, `loading`, `iconLeft` |
| `IconButton` | Acción solo con icono (`♡`, `x`). | `like`, `pass`, `plain` | `label` (obligatoria), `pressed` |
| `Field` (+ `TextInput`, `Select`, `Textarea`, `RadioChips`, `Switch`) | Campos de formulario con etiqueta, ayuda y error. | — | `label`, `hint`, `error`, `required` |
| `PhotoUploader` | Subir, ordenar y quitar fotos (RF-004). | — | `photos`, `onAdd`, `onRemove`, `onReorder`, `error` |
| `Dialog` | Confirmaciones con consecuencias (RNF-016). | `confirmar`, `peligro`, `escribir-para-confirmar` | `title`, `body`, `confirmLabel`, `tone` |
| `Toast` | Mensajes breves y confirmaciones. | `exito`, `info`, `error` | `message`, `action` |
| `NoticeBadge` | Contador de avisos en vivo (RF-015). | `numero`, `punto` | `count` |
| `EmptyState` | Vacíos con ilustración, texto y acción (RNF-017). | — | `icon`, `title`, `text`, `action` |
| `Skeleton` | Carga. | `tarjeta`, `fila`, `texto` | — |
| `ErrorState` | Fallo recuperable (datos dañados, mapa, almacenamiento). | — | `title`, `text`, `action` |
| `NavBar` / `BottomBar` | Navegación (sección 8.2). | — | `items`, `activeKey`, `notices` |
| `Banner` | Avisos persistentes (p. ej. «datos restaurados», cuota al 80 %). | `info`, `aviso`, `error` | `text`, `action` |

### 10.1 Estados de interacción comunes

| Estado | Tratamiento |
|---|---|
| Reposo | Según variante. |
| Hover | Botón Lime → `lime-600`; tarjeta sube 2 px con `shadow-lift`; enlaces subrayados. |
| Foco (teclado) | Anillo de 3 px (sección 6); el orden de tabulación sigue el visual. |
| Presionado | Desplazamiento de 2 px y sin sombra. |
| Deshabilitado | Fondo `chalk-200`, texto `ink-soft`, `aria-disabled` y **explicación** (p. ej. «Ya enviaste una solicitud»). Nunca solo opacidad. |
| Cargando | Texto sustituido por «Enviando…» con indicador; el botón no se puede volver a pulsar (evita solicitudes duplicadas, RN-007). |
| Error (campo) | Borde `danger` de 2 px + icono `circle-alert` + mensaje bajo el campo (`aria-describedby`). |

### 10.2 Detalle de `PetCard`

| Elemento | Catálogo | Cover Flow | Resumen (mapa) | Fila |
|---|---|---|---|---|
| Foto | 4:5 | 3:4 grande, esquinas 24 px | 1:1 miniatura | 1:1 miniatura |
| Nombre | h3 | h2 sobre degradado Plum | h3 | h3 |
| Especie · etapa · sexo | Sí | Sí | Sí | Sí |
| Zona | Sí | Sí | Sí | Sí |
| `♡` | Esquina de la foto | En `PetActions` | En `PetActions` compacto | Opcional |
| Estado | Solo si no disponible | No | No | Sí (`StatusBadge`) |
| Acción primaria | Ninguna (abre el perfil) | En `PetActions` bajo el carrusel | «Ver perfil» (secundario) | Según la pantalla |

La zona se muestra como «Barrio» y, solo si el nombre existe en los dos municipios, como «Barrio, Tiquipaya».

Todas las fotos llevan texto alternativo con el formato «Luna, gata joven en Sarco» (RNF-018). Texto sobre foto: siempre con degradado Plum a ≥ 60 % de opacidad detrás.

## 11. Experiencia de usuario

### 11.1 Flujo A — Primer ingreso

```mermaid
flowchart TD
    A([Abre una pestaña]) --> B{¿Tiene sesión<br/>en esta pestaña?}
    B -->|Sí| E[Explorar]
    B -->|No| C[Acceso]
    C --> D{¿Elige usuario de ejemplo<br/>o se registra?}
    D -->|Ejemplo| E
    D -->|Registro| F[Nombre + teléfono o correo]
    F -->|Contacto repetido| F
    F -->|Válido| E
    E --> G[[Primer uso: ayuda del Cover Flow]]
```

### 11.2 Flujo B — Descubrir y solicitar

1. En **Exploración**, el usuario recorre el Cover Flow y toca **Me gusta** (corazón rebota, toast «Guardada en favoritos») o abre el perfil.
2. Toca **Quiero adoptar**. Si es su propia mascota, el botón ni aparece (D-28). Si ya solicitó, se muestra deshabilitado con explicación (RN-007).
3. Se crea la solicitud *Pendiente*. Toast: «¡Listo! Avisamos a Ana. Verás la respuesta en Mis solicitudes.» con acción «Ver».
4. La tarjeta pasa a mostrar «Solicitud enviada» y sale de la cola de exploración (D-31).
5. Más tarde, la insignia de **Solicitudes** avisa de una resolución; al abrirla ve **Aceptada** con el contacto, o **Rechazada** con el motivo.

### 11.3 Flujo C — Resolver una solicitud

```mermaid
flowchart TD
    A([Aparece el contador<br/>en Mis mascotas]) --> B[Abrir solicitudes recibidas]
    B --> C[Revisar datos del interesado]
    C --> D{Decisión}
    D -->|Dar en adopción| E[Diálogo: consecuencias]
    D -->|Rechazar| F[Diálogo: no podrá volver a solicitar]
    E -->|Confirmar| G[Aceptada · mascota no disponible<br/>otras pendientes → Rechazadas con motivo]
    F -->|Confirmar| H[Rechazada · la mascota sigue disponible]
    E -->|Cancelar| C
    F -->|Cancelar| C
    G --> I[Toast de éxito]
    H --> I
```

### 11.4 Flujo D — Publicar

Una pantalla, cinco secciones (sección 9.7). Fotos primero (es lo que más motiva). El botón de publicar queda activo siempre; al pulsarlo con errores, se enfoca el primero y se resumen todos. Tras publicar, la mascota aparece sin recargar en las demás pestañas (RF-020).

### 11.5 Flujo E — Casos de error y recuperación

| Situación | Reacción de la interfaz |
|---|---|
| Otra pestaña modificó el registro que se edita (RN-018) | `Dialog` «Este registro fue modificado en otra sesión» con [Cargar versión actual] y [Seguir editando]. |
| La mascota se marcó no disponible mientras se miraba | Se retira con transición y toast «Luna ya no está disponible». |
| Solicitud enviada dos veces (doble clic / dos pestañas) | La segunda se rechaza con «Ya enviaste una solicitud por Luna.» (RN-007, RN-022). |
| Almacenamiento lleno (RNF-033) | `Banner` rojo persistente y el guardado no se pierde: el formulario conserva lo escrito. |
| Cuota al 80 % | `Banner` de aviso «Queda poco espacio para fotos». |
| Datos dañados (RNF-034) | Pantalla `ErrorState` «No pudimos leer los datos guardados» con [Restaurar datos de demostración]. |
| Usuario inexistente tras restaurar (D-32) | Vuelve al Acceso con `Banner` «Los datos se restauraron; elige un usuario». |
| Mapa no disponible (RNF-011) | `ErrorState` local; el resto sigue funcionando. |

### 11.6 Estados de interfaz (RNF-017)

| Pantalla | Cargando | Vacío | Error |
|---|---|---|---|
| Catálogo / Mapa / Exploración | Esqueletos de tarjeta | «Ninguna mascota coincide…» + Limpiar filtros | `ErrorState` con reintento |
| Mis mascotas | Esqueletos de fila | «Aún no publicaste ninguna mascota» | `ErrorState` |
| Solicitudes recibidas | Esqueletos de fila | «Todavía no hay solicitudes para Luna» | `ErrorState` |
| Mis solicitudes | Esqueletos de fila | «Aún no pediste adoptar ninguna mascota» + Explorar | `ErrorState` |
| Favoritos | Esqueletos de tarjeta | «Aún no marcaste favoritas» | `ErrorState` |

### 11.7 Principios de microinteracción y retroalimentación

- Toda acción confirma su resultado en ≤ 200 ms (RNF-009) con cambio visual inmediato; lo que tarda (fotos) muestra progreso.
- Los **toasts** duran 5 s, se pueden cerrar, **se pausan al pasar el cursor o al enfocarlos**, se anuncian con `role="status"` y nunca contienen la única forma de completar una tarea.
- Las **confirmaciones** nombran la mascota y a la persona, y dicen qué cambia (RNF-016).
- Los cambios que llegan de otras pestañas (RF-020) se aplican sin saltos: las tarjetas entran/salen con atenuación y no reordenan lo que el usuario está leyendo (la lista nueva se aplica al cambiar de filtro o con un botón «Ver {n} nuevas» en el catálogo, VD-11).

## 12. Accesibilidad

Checklist de aceptación visual (RNF-018, RNF-019, RNF-020, RNF-021).

| Área | Requisito | Cómo se cumple |
|---|---|---|
| Contraste | AA en texto, iconos y bordes de controles | Sección 3.4; Lime nunca como texto sobre claro. |
| No solo color | Estado = color + icono + texto | `StatusBadge`; interruptor con texto; marcador seleccionado con escala. |
| Teclado | Todo alcanzable y operable | Orden lógico; Cover Flow con flechas, `P`, `L`, `Enter`; diálogos con foco atrapado y cierre con `Esc`. |
| Foco visible | Siempre | Anillo de 3 px, 3:1 contra el fondo. |
| Gestos | Alternativa con botón | Deslizar = botones Pasar / Me gusta; arrastrar de lado = flechas y puntos. |
| Imágenes | Texto alternativo | «Luna, gata joven en Sarco»; imágenes puramente decorativas (no las fotos de mascotas) con `alt=""`. |
| Formularios | Etiqueta visible, ayuda, error asociado | `label`, `aria-describedby`, resumen de errores enfocable. |
| Lector de pantalla | Cambios en vivo anunciados | `aria-live="polite"` para contador de resultados, `role="status"` en toasts, `role="alertdialog"` en confirmaciones. |
| Tamaño táctil | ≥ 44 × 44 px | Botones y chips; acciones de exploración 56 px. |
| Movimiento | Reducible | `prefers-reduced-motion` (sección 5.4). |
| Temporización | Mensajes que no desaparecen mientras se leen | Toasts pausables al hover o foco; las acciones críticas no viven solo en un toast. |
| Campos | Texto de ayuda legible | *Placeholder* en `ink-soft` (≥ 4,5:1). |
| Zoom y texto | Hasta 200 % sin pérdida | Unidades relativas; sin alturas fijas en texto. |
| Idioma | `lang="es"` | En `<html>`. |

## 13. Trazabilidad y decisiones

### 13.1 Requisitos → secciones

| Requisito | Sección |
|---|---|
| RF-001, RF-002, RF-003 (acceso, sesión) | 8.1, 8.2, 9.1, 9.12, 11.1 |
| RF-004, RF-005 (publicar, editar) | 9.7, 11.4 |
| RF-006, RF-007 (disponibilidad, Mis mascotas) | 9.8 |
| RF-008 (catálogo) | 9.3, 10.2 |
| RF-009 (perfil) | 9.6 |
| RF-010 (exploración) | 5, 9.4, 11.2 |
| RF-011 (mapa) | 9.5 |
| RF-012 (filtros) | 8.3, 9.2 |
| RF-013 (favoritos) | 9.11 |
| RF-014 (solicitar) | 9.6, 11.2 |
| RF-015 (aviso interno) | 8.2, 9.8 |
| RF-016, RF-017, RF-018 (solicitudes recibidas) | 9.9, 11.3 |
| RF-019 (mis solicitudes, contacto) | 9.6, 9.10 |
| RF-020, RF-023 (sincronización, concurrencia) | 11.5, 11.7 |
| RF-022 (restaurar) | 9.12, 11.5 |
| RNF-001, RNF-002 (privacidad) | 1 (P4), 9.5, 9.6 |
| RNF-009 (respuesta) | 11.7 |
| RNF-011 (fallo del mapa) | 9.5, 11.5 |
| RNF-014 (español) | 1 (P7), 2 |
| RNF-015 (publicar en una pantalla) | 9.7 |
| RNF-016 (confirmaciones) | 9.8, 9.9, 9.12, 10 |
| RNF-017 (estados) | 11.6 |
| RNF-018 (accesibilidad básica) | 3.4, 12 |
| RNF-019 (alternativa al gesto) | 5.2, 9.4, 12 |
| RNF-020 (no solo color) | 3.3, 12 |
| RNF-021 (responsive desde 360 px) | 7 |
| RNF-024 (tarjeta y acciones únicas) | 1 (P6), 10 |
| RN-005, RN-006, RN-007, RN-017, D-28, D-30, D-31, D-35 | 8, 9.3 a 9.10 |

### 13.2 Decisiones de diseño propuestas

| ID | Decisión | Alternativa descartada |
|---|---|---|
| VD-01 | Derivados de la paleta limitados a los de la sección 3.2. | Ampliar con más matices de color. |
| VD-02 | Estados con color propio + icono + texto; «Aceptada» es verde sólido (VD-19), distinto del verde suave de «Disponible». | Un solo verde para ambos (se confundiría). |
| VD-03 | Solo modo claro, con superficies Plum para dramatismo. | Modo oscuro completo (duplica pruebas de contraste). |
| VD-04 | Bricolage Grotesque (titulares) + DM Sans (cuerpo), empaquetadas. | Fuentes del sistema (menos identidad) o servicio externo (rompe RNF-010). |
| VD-05 | Cover Flow **solo en la vista Exploración**. | Franja «Recién llegadas» (duplicaba el catálogo) y galería 3D del perfil (deformaba las fotos). |
| VD-06 | En Cover Flow, arrastrar de lado recorre; «Pasar» y «Me gusta» son solo botones visibles. | Deslizar hacia arriba / doble toque (chocan con el scroll y no se descubren) y el gesto Tinder izquierda/derecha. |
| VD-07 | Catálogo móvil a 2 columnas de tarjeta corta, sin botón de adopción (1 columna si la fuente es muy grande). | Siempre 1 columna (menos mascotas por pantalla). |
| VD-08 | Barra inferior de 5 elementos: Explorar · Solicitudes · Publicar (central elevado) · Mis mascotas · Yo; «Favoritos» dentro de «Yo» en móvil. | Dejar «Solicitudes» en un submenú (esconde el momento clave) o 6 pestañas (saturado). |
| VD-09 | Selector de vista segmentado, con filtros compartidos entre vistas. | Una ruta por vista con filtros independientes. |
| VD-10 | «Restaurar datos» exige escribir «RESTAURAR». | Mantener presionado (no accesible por teclado) o diálogo simple (riesgo de borrar datos de todas las pestañas). |
| VD-11 | Las altas que llegan de otras pestañas al catálogo se ofrecen con «Ver {n} nuevas» en vez de reordenar la lista al instante. | Reordenar en vivo (desorienta). |
| VD-12 | Nombre de trabajo «Hogar Peludo» y logotipo de huella-corazón-casa. | Sin marca. |
| VD-13 | Mapa con marcadores agrupados por zona y aviso fijo de «ubicación aproximada». | Un marcador por mascota (permitiría deducir ubicaciones). |
| VD-14 | Ayuda de primer uso del Cover Flow, una sola vez por pestaña. | Tutorial obligatorio. |
| VD-15 | Botón primario Lime con borde Ink completo de 2 px. | Borde solo inferior (el control no se identificaba sobre Chalk, WCAG 1.4.11). |
| VD-16 | La tarjeta del catálogo no lleva «Quiero adoptar»; la acción primaria vive en Exploración y en el perfil. | Un botón Lime por tarjeta (12 llamadas a la acción compitiendo, tarjeta apretada en móvil). |
| VD-17 | Galería del perfil plana, con miniaturas y ampliación. | Cover Flow de fotos. |
| VD-18 | Plum sigue como color principal de marca y Lime gana presencia: píldora activa, chips y opciones seleccionadas, insignias, titular destacado sobre Plum e iconos de estados vacíos, siempre como relleno con texto `ink`/`plum` o como texto sobre Plum. **Acotada por VD-19:** las opciones seleccionadas dejan de ser Lime. | Lime como color primario de superficies (barra y héroe en Lime): se probó y se descartó por decisión del usuario. |
| VD-19 | Fase de modernización visual: Lime se reserva para acción primaria, página actual de la navegación y novedad. Los chips y el selector segmentado seleccionados usan Plum con marca de verificación. «Aceptada» pasa a verde sólido `ok` con texto blanco (sustituye a la parte de VD-02 que la hacía Lime). | Lime en tres significados a la vez (navegación, selección y «aceptada»): el usuario no distinguía «dónde estoy» de «qué elegí». |
| VD-20 | Tokens de superficie (`surface`, `plum-50`), escala de sombras teñidas con un nivel por contexto, radio `sheet` para diálogos y tokens de movimiento (3 duraciones y 1 curva). Tarjetas con sombra y aro tenue, sin borde sólido. | Valores sueltos por componente (6 duraciones, 3 curvas y `rounded-3xl`). |
| VD-21 | Fase de movimiento: dos duraciones (`enter` 360 ms, `exit` 200 ms) y tres curvas (`ease-in`, `ease-in-out`, `ease-spring`) se suman a los tokens de VD-20. Un único módulo `src/motion/` con los resortes de JS (librería `motion`, solo para el Cover Flow, los diálogos y los avisos); el resto, CSS y View Transitions como mejora progresiva. Solo `transform` y `opacity`. Con movimiento reducido no hay resorte ni seguimiento del arrastre. No cambia colores, formas ni distribución. | Varias librerías de animación; animar propiedades que recalculan el layout. |
| VD-22 | Fase de navegación avanzada (detalle y criterios en [06](06-navegacion-avanzada.md)): atrás y adelante del navegador usan la misma transición que los enlaces, con dirección (avanzar entra por el lado, volver sale por el otro, cambio de sección sube, cambio de vista de Explorar se desliza dentro de un marco quieto); el elemento compartido viaja también de vuelta a su tarjeta; el scroll se guarda y restaura por entrada de historial; la píldora de la barra, el selector de vista y las pestañas de solicitudes se desplazan hasta la opción real (recorte animado, sin librería); un diálogo bloquea el scroll y deja `inert` el resto de la página. Sin dependencias nuevas; sin soporte de View Transitions o con movimiento reducido, todo ocurre al instante. No cambia colores, formas ni rutas. | `layoutId` de `motion` (más código y dos pantallas montadas); View Transitions para los indicadores (el grupo nombrado se pinta sobre el texto del resto de la barra); cerrar la hoja con «atrás» (obliga a meter el diálogo en el historial). |
| VD-23 | Fase táctil y responsive (detalle y criterios en [07](07-experiencia-tactil-responsive.md)): por debajo de 768 px la navegación es la barra inferior de VD-08 (Explorar, Solicitudes, Publicar elevado, Mascotas, Yo) con una cabecera compacta y una hoja «Yo» para Favoritos, sesión y restaurar; los filtros son un botón «Filtros» a la derecha de «Explorar» en todos los anchos: abre un popup anclado al botón desde 768 px (sin fondo atenuado; se cierra al pulsar fuera o con Esc) y una hoja inferior por debajo; las hojas se cierran arrastrando, tocando fuera, con la X o con Esc; los avisos se descartan deslizando; hay respuesta visual al pulsar, objetivos de 44 px, `100dvh`, `safe-area` y `overscroll` contenido. Todo gesto conserva su botón o tecla (RNF-019) y respeta el movimiento reducido. Sin dependencias nuevas; escritorio sin cambios. No se decide deslizando en Exploración, no hay vibración ni PWA. | Decidir deslizando en el Cover Flow (cambia un gesto que ya funciona y roza las «coincidencias» excluidas); barra lateral en teléfono horizontal; PWA (evaluada, sin implementar). |
| VD-24 | Portada pública en `#/` (sección 9.0): dos bandas a ancho completo con la paleta oficial (héroe fotográfico rotativo con conjunto fijo de `seed/pets/`, velo Plum, titular Chalk, botón primario Lime «Buscar mi mascota ideal» hacia `#/acceso` e indicadores accesibles con pausa/reanudar; franja inferior sólida Plum con emblema y leyenda de afinidad). No muestra la lista de usuarios ni el registro, que permanecen en `#/acceso` (D-35, RF-001, RF-002). | Mostrar usuarios directamente en la portada; usar fotos vivas de persistencia en la portada; añadir iconos de redes sociales inexistentes. |
| VD-25 | Simplificación de Acceso en `#/acceso` (sección 9.1): se retira el panel lateral Plum y el mosaico de fotos (ya cubiertos por la portada de VD-24) y se presenta una cabecera superior a ancho completo en Plum con `BrandMark` inverso centrado (en continuidad con `AppShell`), seguida de una columna única centrada sobre Chalk con retorno al inicio, encabezado `h1`, tarjetas de usuarios con foco/hover en Plum (sin borde Lime sobre blanco), nota de demostración y restauración. Al pulsar «Registrarme» se ocultan «Entra como…» y la lista de usuarios para mostrar solo el formulario de registro; «Cancelar» o Esc devuelven a la lista. | Mantener pantalla dividida duplicando fotos entre Inicio y Acceso; mantener la lista de usuarios visible encima del formulario de registro. |
| VD-26 | Modal interactivo de mascotas, tooltips y zoom en `#/explorar/mapa` (sección 9.5): al pulsar un marcador de zona (o su botón de teclado), se abre `Dialog` (`variant="auto"`, hoja inferior en móvil / panel centrado en escritorio) mostrando la foto, rasgos públicos, extracto de descripción, favorito (`PetActions`) y «Ver perfil completo» (sin contacto ni «Quiero adoptar», que permanece en el perfil). Si la zona tiene varias mascotas, el modal ofrece selector por nombre y controles anterior/siguiente; si la zona pierde su última mascota en vivo, el modal se cierra solo. El mapa habilita zoom con la rueda del ratón; los marcadores muestran en tooltip (`Plum-900` / `Chalk`) solo el tipo de mascota, y los botones de zona bajo el mapa muestran tipo de mascota, edad (etapa de vida) y tamaño (hover/foco y `Esc`). | Panel estático debajo del mapa (obligaba a hacer scroll tras pulsar un marcador); abrir directamente el perfil sin previsualización; incluir «Quiero adoptar» dentro del modal; usar atributo nativo `title` sin estilo ni soporte de teclado. |

### 13.3 Siguientes pasos

1. Confirmar o ajustar VD-01 a VD-23 (en especial VD-04 tipografía, VD-08 navegación y VD-12 nombre).
2. En IMP-07 (primera iteración con pantallas), volcar la sección 3.6 en `src/index.css` y registrar las fuentes.
3. Construir `Button`, `Field` y los demás componentes base sin datos en IMP-07, y probar el contraste con una herramienta automática (RNF-018). Los componentes de presentación (`StatusBadge`, `IconButton`, `NoticeBadge`, `TextLink`, controles de formulario, `EmptyState`, `Skeleton`, `Toast` y `PetCard`) también se construyen en IMP-07. Los que llevan lógica o datos (`PetActions`, `PhotoGallery`, `CoverFlow`, `ContactCard`, `FilterBar`, `ViewSwitcher`, `PhotoUploader` y la navegación) llegan con su iteración, según [05](05-plan-de-implementacion.md).
4. Validar el Cover Flow en un dispositivo móvil real (rendimiento de 5 tarjetas con transformaciones 3D) antes de fijar la cantidad de tarjetas visibles.
5. Si se desea, derivar de este documento un prototipo navegable de las cuatro pantallas clave (Acceso, Exploración, Perfil, Solicitudes recibidas).
