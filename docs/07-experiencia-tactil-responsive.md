# 07 — Experiencia táctil y responsive (Fase 4)

| | |
|---|---|
| Estado | **Aprobada (con las recomendaciones de §11) e implementada de T0 a T3, T5 y T6; T4 y T7 omitidas por decisión; T8 (documentación) cerrado con este apartado y VD-23. T10 y T11 descartados (§12)** |
| Fecha | 2026-12-09 |
| Parte de | [04 §7 y §8.2 (VD-08)](04-prototipado-visual.md), [06 (VD-22)](06-navegacion-avanzada.md) |
| Decisión | Registrada como **VD-23** en [04 §13.2](04-prototipado-visual.md) |

## 1. Objetivo

Que la aplicación se sienta natural con los dedos y aproveche la pantalla en teléfonos y tablets, sin tocar identidad visual, reglas de negocio ni funcionalidades. Los gestos son un atajo: cada uno conserva su botón (RNF-019).

## 2. Método de la auditoría

- Código leído: `Dialog`, `CoverFlow`, `AppShell`, `FilterBar`, `ViewSwitcher`, `BrowseLayout`, `PetCard`, `Toast`, `useModalLock`, `index.css`, `surfaces.ts`, `index.html`.
- Playwright (Chrome del sistema, `hasTouch`, `isMobile` en móviles) sobre **8 tamaños × 8 pantallas**: 320×568, 360×640, 390×844, 430×932, 768×1024, 1024×768 (tablet horizontal), 667×375 (teléfono horizontal) y 1440×900. Se midió desbordamiento horizontal, objetivos táctiles menores de 44 px, alto de la cabecera y posición de los elementos clave, y se revisaron capturas.
- Limitación: Chrome emulado no reproduce el comportamiento de Safari iOS (barra de direcciones dinámica, rebote, `safe-area`). Esos puntos se marcan como **a verificar en dispositivo** y no se tratan como defecto probado.

## 3. Inventario de interacciones actuales

| Interacción | Dónde | Estado táctil |
|---|---|---|
| Arrastre lateral del Cover Flow con resorte, proyección por velocidad y banda elástica en los extremos | `CoverFlow.tsx` | Bien resuelto: Pointer Events, captura del puntero, `touch-action: pan-y` (no bloquea el scroll vertical), flechas y teclas como alternativa |
| Cerrar la hoja inferior tirando de su cabecera (umbral 120 px o 600 px/s, resistencia hacia arriba, retorno con resorte) | `Dialog.tsx` | Bien resuelto; solo en la cabecera y solo en móvil (`< 768 px`). Botón «Cerrar» y Esc como alternativa |
| Estado pulsado (`active:scale`) en botones, tarjetas y segmentos; `hover` ya limitado a punteros con hover por Tailwind 4 | `Button`, `surfaces.ts` | Correcto; falta en enlaces de navegación, chips, corazón y filas |
| Bloqueo del scroll de fondo e `inert` mientras hay un diálogo | `useModalLock` | Correcto en escritorio; **a verificar en iOS** (`overflow: hidden` en `html` no siempre frena el scroll de fondo) |
| Navegación: barra superior con 5 enlaces que se envuelven, selector de vista segmentado, filtros plegados tras «Filtros» (`< 1024 px`) | `AppShell`, `ViewSwitcher`, `FilterBar` | Funciona, pero ocupa mucho alto (ver P1) |
| Atrás/adelante, elemento compartido y scroll por entrada de historial | `src/motion/` (VD-22) | Correcto; se reutiliza |

No existe: deslizar tarjetas para pasar o dar «Me gusta», deslizar entre vistas de Explorar, cerrar avisos deslizando, hoja inferior para filtros, barra inferior, `safe-area`, manifiesto ni service worker.

## 4. Evaluación responsive

Resultado medido: **0 desbordamientos horizontales en las 64 combinaciones** (cumple RNF-021 hasta 320 px). Los formularios, el catálogo (rejilla de 2 columnas en móvil), el perfil y los diálogos se adaptan sin romperse. Los problemas no son de roturas, sino de **aprovechamiento del espacio y ergonomía**.

| Tamaño | Evaluación |
|---|---|
| Teléfono pequeño (320–360) | Sin roturas. La cabecera mide **189 px de 640 (30 %)**; el Cover Flow empieza en y = 473 de 640, así que casi no se ve la tarjeta sin hacer scroll |
| Teléfono estándar/grande (390–430) | Igual diagnóstico con más aire; la cabecera sigue en dos filas de enlaces |
| Teléfono horizontal (667×375) | **Peor caso**: cabecera de ~130 px (35 % de la altura) y el contenido útil de Explorar queda bajo el pliegue. El diálogo ocupa toda la altura (384 px de contenido en 375) y hace scroll interno, correcto pero justo |
| Tablet vertical (768) | Correcta. Filtros aún plegados (`lg` = 1024) con mucho espacio libre |
| Tablet horizontal (1024) | Correcta; filtros en columna lateral. Es el único punto de corte con cambio de layout y conviene probarlo con teclado en pantalla |
| Escritorio (1440) | Sin cambios; la propuesta no debe alterarlo |

## 5. Problemas detectados

Clasificados en **R** = problema real, **L** = limitación técnica, **O** = mejora opcional.

| # | Clase | Problema | Evidencia |
|---|---|---|---|
| T1 | R | **La cabecera consume demasiado alto en móvil** (189 px a 360×640; ~130 px en horizontal) y el contenido empieza tarde. Los 5 enlaces están arriba, lejos del pulgar. La barra inferior de VD-08 está aprobada en 04 §8.2 y no está implementada | Medición Playwright; `AppShell.tsx` |
| T2 | R | **Objetivos táctiles menores de 44 px**: enlace «← Volver a explorar» (24 px de alto), controles de zoom del mapa (30×30) | Auditoría (RNF-018, 04 §6) |
| T3 | R | **El Cover Flow solo se mueve en horizontal**; pasar o dar «Me gusta» exige botones o teclas (`P`, `L`) que están bajo la tarjeta. No hay gesto vertical ni lateral de decisión | `CoverFlow`, `ExplorationView` |
| T4 | R | **Los filtros en móvil son un acordeón dentro de la página**, que empuja las tarjetas hacia abajo y pierde la vista al abrirlo | `FilterBar.tsx` |
| T5 | R | **`min-h-screen` (100vh)** en `AppShell`: en móviles con barra de direcciones dinámica produce un alto mayor que el visible. Sin `viewport-fit=cover` ni `env(safe-area-inset-*)` | `AppShell.tsx`, `index.html` |
| T6 | R | **Sin retroalimentación pulsada** en enlaces de la barra, chips de filtro, quitar filtro, corazón, filas de listas y «Pasar/Me gusta» (solo hay `hover`, que en táctil no aplica) | `TextLink`, `RadioChips`, `PetActions` |
| T7 | R | **La hoja del diálogo solo se arrastra desde la cabecera**: en un teléfono es natural arrastrar desde cualquier punto cuando el contenido está arriba del todo. Además no hay agarre visual (asa) que lo sugiera | `Dialog.tsx` |
| T8 | R | **`overscroll-behavior` por defecto**: el rebote o «tirar para recargar» de Chrome Android puede interferir con el arrastre de la hoja y recargar la página perdiendo el estado de la pestaña | Medición (`auto`) |
| T9 | O | Los avisos (`Toast`) no se descartan deslizando (sí tienen botón) | `Toast.tsx` |
| T10 | O | Cambiar de vista en Explorar solo con el selector; un deslizamiento lateral sobre el catálogo sería natural, pero **choca con el arrastre del Cover Flow y con el mapa** | Análisis |
| T11 | L | Safari iOS: `overflow: hidden` en `html` no impide siempre el scroll de fondo; la barra de direcciones cambia el alto visible; `touch-action` solo parcialmente soportado en versiones antiguas | A verificar en dispositivo |
| T12 | L | `hover` en dispositivos con puntero y toque a la vez (portátiles táctiles, iPad con ratón) | Se mantiene `@media (hover: hover)` y `(pointer: coarse)` según el caso |
| T13 | L | El mapa base (OpenStreetMap) y Leaflet gestionan sus propios gestos; **no se interviene** en el arrastre ni el pellizco del mapa | RNF-011 |

## 6. Propuesta

### 6.1 Gestos (con su alternativa accesible)

Principio: **un solo módulo de gestos** en `src/motion/gestures/` que extrae lo que `Dialog` y `CoverFlow` ya hacen por separado (muestreo de velocidad, umbrales, resistencia, captura del puntero) en un hook `useSwipe`; `Dialog` y `CoverFlow` lo adoptan, no se duplica ninguna lógica. Pointer Events, sin librería.

| Gesto | Dónde | Intención y umbrales | Alternativa accesible | Conflicto con scroll |
|---|---|---|---|---|
| **Decidir con la tarjeta activa** (derecha = «Me gusta», izquierda = «Pasar») | Solo `ExplorationView`; sustituye el arrastre lateral actual **solo si se aprueba Q2** | Bloqueo de eje tras 8 px con relación 2:1; confirmar a ≥ 35 % del ancho o ≥ 500 px/s; si no, vuelve con resorte; indicador «Me gusta/Pasar» que crece con el desplazamiento | Botones «Pasar» y «Me gusta», atajos `P`, `L` (ya existen) | `touch-action: pan-y`: el scroll vertical nunca se bloquea |
| **Cerrar hoja inferior** desde cualquier punto | `Dialog` móvil | Solo si el contenido está en `scrollTop = 0` y el movimiento es vertical hacia abajo; 120 px o 600 px/s (los valores actuales) | Botón «Cerrar», Esc, tocar fuera (nuevo, solo hoja) | Si el contenido tiene scroll, gana el scroll |
| **Asa visual** de la hoja (barra de 4×40 px) | `Dialog` móvil | Presentación | — | — |
| **Hoja inferior de filtros** con arrastre para cerrar | `FilterBar` `< 1024 px` | Reutiliza `Dialog` en modo hoja; sustituye al acordeón | Botón «Filtros»/«Aplicar», Esc | Igual que la hoja |
| **Descartar aviso deslizando** | `Toast` | ≥ 80 px horizontales o 500 px/s | Botón «Descartar» (ya existe) | Eje horizontal; no hay scroll en el aviso |
| **Deslizar entre vistas de Explorar** | **No se propone** (T10) | Choca con Cover Flow y mapa; el selector segmentado ya es táctil y de 44 px | — | — |

Todos respetan `prefers-reduced-motion`: sin seguimiento animado del arrastre; el gesto sigue funcionando como acción discreta (distancia mínima) y el efecto es un cambio directo.

### 6.2 Feedback táctil visual

Sin vibración (`navigator.vibrate`): **no se propone**. No existe en Safari iOS, es intrusiva, rara vez útil en una demostración y exige decidir permiso y accesibilidad; se evalúa solo si el usuario lo pide.

- Un único utilitario CSS `pressable` (`active:scale-[0.97]` + oscurecer fondo 6 %) para enlaces de navegación, chips, quitar filtro, corazón, filas y botones de acción. Solo `transform` y `opacity`/color; 120 ms (`--duration-fast`).
- Estado de arrastre: `cursor: grabbing`, elevación de sombra y escala 1.02 en la tarjeta arrastrada.
- Confirmación de acción: el corazón ya rebota; «Pasar» y «Me gusta» muestran su indicador al soltar y el `Toast` existente confirma.
- `-webkit-tap-highlight-color` ya es transparente.

### 6.3 Scroll

- `overscroll-behavior-y: contain` en el panel del diálogo y en la hoja de filtros; `none` en el `html` mientras hay un diálogo abierto (evita recarga por arrastre y encadenamiento de scroll). El resto de la página conserva el rebote nativo.
- Alto con `min-height: 100dvh` (con respaldo `100vh`) en `AppShell`.
- La posición de scroll por entrada de historial y el bloqueo de fondo (VD-22) se mantienen; se verifica en iOS (T11) y, si falla, se pasa a `position: fixed` con guarda de `scrollY` en `useModalLock`.
- `scroll-padding-top` para que el foco en un campo no quede bajo la cabecera ni el teclado; `scroll-snap` **no** se usa (el Cover Flow ya gestiona su posición).

### 6.4 Navegación móvil (justificada)

Cambia la estructura solo en `< 768 px` y está ya decidida en **VD-08** (04 §8.2), que el código no implementó: barra inferior de 5 elementos.

| Elemento | Destino | Nota |
|---|---|---|
| Explorar | `/explorar` | |
| Solicitudes | `/mis-solicitudes` | Con contador (`NoticeBadge`) |
| **Publicar** (central elevado) | `/publicar` | Acción principal |
| Mis mascotas | `/mis-mascotas` | Con contador |
| **Yo** | Hoja inferior: Favoritos, cambiar usuario (cerrar sesión), restaurar datos de demostración | Reutiliza `Dialog` en modo hoja |

- La barra superior en móvil queda en ~56 px: marca y nombre; sin segunda fila de enlaces. Escritorio y tablet horizontal conservan la barra superior actual.
- Áreas ≥ 48 × 48 px; el activo usa el mismo indicador deslizante (`useSlidingIndicator`) en lima/ink; `aria-current="page"`; contenedor con `padding-bottom: env(safe-area-inset-bottom)` y el contenido reserva su alto.
- Con teclado abierto (`visualViewport`) la barra se oculta para no tapar campos.
- Tablet vertical (768–1023): barra superior de escritorio (hay espacio); los filtros abren el mismo popup que en escritorio.

**Pregunta Q1:** ¿se aprueba la barra inferior de VD-08 como está documentada? (alternativa: dejar la barra superior y solo compactarla a una fila con desplazamiento horizontal; menos trabajo pero T1 queda a medias).

### 6.5 Paneles y menús

- `Dialog` pasa a admitir `variant="sheet"` explícito (hoja siempre, también en tablet) para «Yo» y filtros; cierre al tocar el fondo (solo hojas, no los diálogos de confirmación destructiva, para evitar cierres accidentales); foco y `inert` como hoy.
- Menú «Yo» no es un desplegable flotante: es hoja, lo que evita problemas de posición, `z-index` y recorte.
- Objetivos pequeños (T2): «Volver» con `min-h-11` y área de toque ampliada; controles de zoom de Leaflet a 44 px con CSS (los controles propios del mapa, no su lógica).

### 6.6 Responsive

- Solo ajustes de espacio, no de diseño: compactar el espacio sobre el Cover Flow en móvil (título y selector en una fila), reducir su alto en horizontal (`h-[min(27rem,70dvh)]`), y rejilla del catálogo de 3 columnas en tablet vertical.
- En horizontal de teléfono (`max-height: 480px`) la barra inferior pasa a ser **lateral** o se oculta al hacer scroll hacia abajo (a decidir en la implementación con captura; es un solo punto de corte).
- Matriz de pruebas fija: 360×640, 390×844, 430×932, 768×1024, 1024×768, 667×375 y 1440×900.

## 7. Evaluación PWA

**Resumen: viable, de bajo coste y con beneficio moderado. No se implementa sin aprobación (Q3).**

| Aspecto | Evaluación |
|---|---|
| **Encaje** | Alto: es 100 % frontend estático, con `HashRouter` y datos en LocalStorage, sin servidor propio. RNF-010 ya exige que todo funcione sin red salvo el mapa base |
| **Manifiesto** | Trivial. Nombre, `display: standalone`, `theme_color` `#292044` (ya está en `<meta>`), `start_url` y `scope` bajo la base `/Adopcion-de-Mascotas/`. Iconos 192, 512 y *maskable* a generar a partir de `favicon.svg`; falta `apple-touch-icon` |
| **Instalación y splash** | Android (Chrome) genera el *splash* con icono y color de fondo; iOS requiere `apple-touch-icon` y metas propias, y su *splash* depende de imágenes por tamaño (se omite) |
| **Service worker** | Pequeño y escrito a mano (sin dependencia): *precache* del *shell* y de los activos con hash que emite Vite, y *cache-first*. Se puede usar `vite-plugin-pwa` (Workbox) **solo con aprobación de dependencia**; a mano son ~60 líneas pero hay que mantener la lista de activos |
| **Caché** | Activos propios: *cache-first* versionado. Teselas de OpenStreetMap: *stale-while-revalidate* con tope de entradas y respetando su política de uso (no precargar ni descargar masivamente). Datos: no se cachean; viven en LocalStorage |
| **Offline** | Toda la aplicación tras la primera visita, salvo mapa base (RNF-011 se mantiene). Hay que probar el arranque sin red y la restauración de la demostración |
| **Actualizaciones** | Riesgo principal: un service worker mal versionado deja a usuarios con una versión vieja. Estrategia: `skipWaiting` **no automático**; aviso «Hay una versión nueva» con botón «Actualizar» (reutiliza `Toast`). El control de versión de datos (`persistence`) ya protege el esquema |
| **Limitaciones** | Despliegue bajo subruta (GitHub Pages): `scope` y `base` deben coincidir; iOS limita almacenamiento y borra datos de sitios sin uso (LocalStorage incluido, afecta la demostración); en desarrollo el SW se desactiva para no cachear mientras se programa; las pruebas e2e deben arrancar sin SW |
| **Complejidad** | Baja a media (manifiesto S, iconos S, SW M, pruebas M) |
| **Riesgos** | Caché obsoleta; conflicto con `HashRouter` y `base` mal configurados; ampliar alcance (notificaciones push y sincronización en segundo plano están **fuera de alcance**) |
| **Recomendación** | Implementar manifiesto, iconos y SW *precache* en una fase aparte (G7) solo si el usuario lo aprueba; no es requisito de esta fase |

## 8. Complejidad y riesgos

| Grupo | Complejidad | Riesgo principal | Mitigación |
|---|---|---|---|
| `useSwipe` y refactor de `Dialog`/`CoverFlow` | M | Regresión de los gestos actuales (probados) | Mantener las pruebas existentes de CoverFlow y diálogo y añadir las de umbrales y de eje |
| Barra inferior + hoja «Yo» | M | Cambia el marco de todas las pantallas; choca con el foco y el teclado | Solo `< 768 px`; pruebas e2e de navegación en móvil |
| Hoja de filtros | S–M | Estado de filtros por pestaña (`adopt.filters`) | Reutilizar `useBrowseFilters`, sin lógica nueva |
| Decidir deslizando en Exploración | M | Choque con arrastre actual y con el scroll vertical | Decisión Q2; `touch-action: pan-y`; bloqueo de eje |
| Feedback pulsado | S | Inconsistencia | Un solo utilitario |
| Scroll, `dvh`, `safe-area` | S | iOS distinto de Chrome | Verificar en dispositivo real |
| PWA | M | Caché obsoleta | Solo con aprobación (Q3) |

## 9. Criterios de aceptación (TCH-xx)

| ID | Criterio | Cómo se verifica |
|---|---|---|
| TCH-01 | Ninguna pantalla desborda en horizontal en 320–1440 px ni en horizontal de teléfono | Playwright en la matriz de §6.6 |
| TCH-02 | Todo control interactivo mide ≥ 44 × 44 px con puntero táctil (excepto la atribución legal del mapa) | Playwright: recorrer controles visibles |
| TCH-03 | En 360×640 la cabecera ocupa ≤ 25 % del alto y la tarjeta del Cover Flow es visible sin scroll | Playwright: medición |
| TCH-04 | Cada gesto tiene un botón o tecla equivalente con la misma consecuencia (RNF-019) | Prueba de cada gesto y de su alternativa |
| TCH-05 | Un arrastre vertical en una pantalla con scroll **no** dispara un gesto horizontal y viceversa | Playwright con eventos táctiles reales (CDP `Input.dispatchTouchEvent`) |
| TCH-06 | Un gesto que no alcanza umbral vuelve a su sitio sin ejecutar la acción | Unitaria de `useSwipe` y e2e |
| TCH-07 | Con movimiento reducido no hay seguimiento animado y los gestos siguen funcionando | Prueba con `prefers-reduced-motion` |
| TCH-08 | Con un diálogo abierto no hay scroll de fondo ni recarga por arrastre; al cerrar, el foco vuelve al origen y el scroll se conserva | e2e |
| TCH-09 | La barra inferior respeta `safe-area-inset-bottom`, marca la sección activa con `aria-current`, muestra contadores y no tapa el último contenido | e2e y captura |
| TCH-10 | Escritorio (≥ 1024 px) sin cambios visuales ni de comportamiento | Comparación de capturas antes/después |
| TCH-11 | `npm run lint`, `typecheck`, `test`, `e2e` y `build` pasan; sin dependencias nuevas | Comandos |

## 10. Plan de implementación (por grupos, cada uno con su verificación)

| Grupo | Contenido | Depende de |
|---|---|---|
| **T0** | Base: `100dvh`, `viewport-fit=cover`, `safe-area`, `overscroll`, utilitario `pressable`, objetivos de 44 px (T2, T5, T6, T8) | — |
| **T1** | `useSwipe` extraído de `Dialog` y `CoverFlow`; `Dialog` con asa, arrastre desde cualquier punto con scroll arriba, cierre al tocar fuera y `variant="sheet"` (T7) | T0 |
| **T2** | Barra inferior de VD-08 y hoja «Yo»; cabecera compacta (T1) | T1 |
| **T3** | Hoja de filtros (T4) | T1 |
| **T4** | Decidir deslizando en Exploración (T3) — **solo si Q2 = sí** | T1 |
| **T5** | `Toast` descartable al deslizar (T9); ajustes de espacio y alto responsive (§6.6) | T0 |
| **T6** | Pruebas: unitarias de `useSwipe`, e2e táctiles y matriz de tamaños; informe antes/después | T1–T5 |
| **T7** | PWA — **solo si Q3 = sí** | T6 |
| **T8** | Documentación: VD-23, estado en CLAUDE.md y este documento | todos |

## 11. Decisiones que necesito

| # | Pregunta | Mi recomendación |
|---|---|---|
| Q1 | ¿Implementar la barra inferior de 5 elementos de VD-08 en móvil? | **Sí** (ya documentada; resuelve T1) |
| Q2 | ¿Reemplazar el arrastre lateral del Cover Flow (cambiar de tarjeta) por *decidir* deslizando, o **añadir** el gesto de decidir y mantener el arrastre actual para navegar? Son dos modelos distintos y entran en conflicto en el mismo eje | **Mantener el arrastre actual** para navegar y no añadir «decidir deslizando»: cambiaría el significado de un gesto que ya funciona y el alcance excluye las «coincidencias tipo Tinder». Los botones y atajos cubren la decisión |
| Q3 | ¿Se evalúa PWA a implementación (grupo T7) o se queda como evaluación? | **Dejarlo como evaluación**; el valor es moderado y el riesgo de caché obsoleta no compensa en una demostración |
| Q4 | ¿Se aprueba `navigator.vibrate`? | **No** |

Con las recomendaciones, T4 y T7 se omiten.

**Respuestas del usuario:** Q1 sí (barra inferior de VD-08); Q2 no (se mantiene el arrastre actual del Cover Flow); Q3 PWA solo como evaluación; Q4 sin `navigator.vibrate`.

## 12. Resultado de la implementación

| Grupo | Estado | Dónde |
|---|---|---|
| T0 | Hecho | `index.html` (`viewport-fit=cover`), `index.css` (`pad-safe-x`, `pressable`, zoom del mapa de 44 px), `useModalLock` (`overscroll-behavior`) |
| T1 | Hecho | `src/motion/useSwipe.ts`; `Dialog` (asa, arrastre desde donde el contenido esté arriba, cierre al tocar fuera, `variant="sheet"`) y `CoverFlow` lo usan |
| T2 | Hecho | `BottomBar`, `AccountSheet`, `AppShell` compacto en menos de 768 px, `useMediaQuery` en `src/lib/` |
| T3 | Hecho | `FilterBar`: hoja de filtros en menos de 768 px; el acordeón desaparece. Revisado: botón junto a «Explorar» y popup anclado desde 768 px (sin columna lateral) |
| T4 | Omitido (Q2) | — |
| T5 | Hecho en parte | `Toast` se descarta deslizando. La rejilla de 3 columnas en tablet ya existía. El alto del Cover Flow en horizontal no se cambia: la tarjeta depende de su contenido y recortarla empeora |
| T6 | Hecho | `e2e/touch.spec.ts`, `e2e/mobile-nav.spec.ts`, `e2e/filter-sheet.spec.ts`, `e2e/responsive-matrix.spec.ts` (7 tamaños × 7 pantallas) y pruebas unitarias de `useSwipe`, `Dialog` y `AppShell` |
| T7 | Omitido (Q3) | — |

Cumplimiento de criterios: TCH-01, TCH-02 (matriz), TCH-03 (cabecera 52 px de 640, 8 %; la tarjeta del Cover Flow se ve en parte sin scroll), TCH-04 a TCH-08 (pruebas táctiles y unitarias), TCH-09 y TCH-10 (e2e) y TCH-11 (lint, tipos, pruebas y build; sin dependencias nuevas).

Estado de los problemas de §5 que no eran un grupo propio:

| Problema | Estado |
|---|---|
| T9 (Toast) | Resuelto en T5 |
| T10 (cambiar de vista deslizando) | **Descartado por decisión del usuario.** El eje horizontal ya lo usan el Cover Flow y el mapa, y un gesto presente solo en una vista confunde; el selector de vista es la vía |
| T11 (Safari iOS) | **Descartado por decisión del usuario:** no se verifica en dispositivo ni en WebKit. El código usa `dvh` con respaldo en `vh`, `safe-area` y `overscroll-behavior`, sin alternativa específica para iOS |
| T12 (`hover` con toque) | Resuelto sin código: Tailwind 4 emite `hover:` dentro de `@media (hover: hover)` |
| T13 (gestos del mapa) | Sin intervención (RNF-011) |

Límites conocidos:
- **Safari iOS** (T11): descartado. `dvh`, `safe-area`, rebote y bloqueo de scroll no se han verificado y no se verificarán en esta fase.
- **Teclado en pantalla:** que oculte la barra inferior (`visualViewport`) no se puede emular en Chrome de escritorio.
- **Teléfono horizontal (667×375):** la barra inferior ocupa unos 70 px; no se implementó ocultarla al hacer scroll ni pasarla a lateral.
- **Hoja con scroll:** un arrastre desde el cuerpo de una hoja cuyo contenido desplaza lo toma el navegador; se cierra desde el asa o la cabecera, con la X, con Esc o tocando fuera.

## Rediseño de la vista Exploración (tarjeta a sangre)

La vista Exploración pasó a una tarjeta-foto con información y acciones superpuestas, con tres perfiles de geometría (móvil, tablet, escritorio); ver doc 04 §5.1, §5.2 y §9.4. Esto **reemplaza** lo anotado en T5 sobre el alto del Cover Flow: el alto ahora es fluido (rellena el espacio libre entre barras). Q2 se mantiene: arrastrar recorre y no decide; «Me gusta» y «Paso» siguen siendo botones, y el sello que aparece al pulsarlos es solo realimentación. En móvil, el título «Explorar» de esta vista queda solo para lectores de pantalla para dar altura a la tarjeta.
