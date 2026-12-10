# 06 — Navegación avanzada (Fase 3)

| | |
|---|---|
| Estado | **Aprobada (con las recomendaciones de §8) e implementada de G0 a G6**; G7 (documentación) cerrado con este apartado y VD-22 |
| Fecha | 2026-12-09 |
| Parte de | [04 §6 y VD-21](04-prototipado-visual.md) (fase de movimiento) |
| Decisión | Registrada como **VD-22** en [04 §13.2](04-prototipado-visual.md) |

## 1. Objetivo

Que cambiar de pantalla se sienta continuo y orientado, como en una aplicación móvil: el usuario sabe de dónde viene y a dónde va, ida y vuelta se comportan igual, y los indicadores se mueven con el estado real. No cambia identidad visual, rutas, funcionalidades ni lógica de negocio.

## 2. Auditoría (Etapa A)

### 2.1 Inventario de lo existente

| Pieza | Dónde | Tecnología | Estado |
|---|---|---|---|
| Tokens de movimiento (`--duration-*`, `--ease-*`) | `src/index.css` | CSS | Terminado |
| Resortes de JS y `useReducedMotionPreference` | `src/motion/index.ts` | `motion` | Terminado |
| `runViewTransition` (solo `<main>`, nombre `page`; fundido con subida de 8 px; cabecera quieta) | `src/motion/viewTransition.ts` | View Transitions API + `flushSync` | Terminado para **avance** |
| `useAnimatedNavigate` (envuelve `navigate`, sube al inicio al avanzar) | `src/motion/useAnimatedNavigate.ts` | VT | Terminado; lo usan 14 sitios |
| `TextLink` intercepta el clic y navega con VT | `src/components/TextLink.tsx` | VT | Terminado |
| Elemento compartido tarjeta → perfil (`pet-photo`, `pet-title`) | `PetCard`, `PhotoGallery`, `PetDetailPage` | VT con nombres puestos al pulsar | Terminado **solo de ida** |
| Alternativa sin VT / con movimiento reducido | `canViewTransition()` + regla global de `prefers-reduced-motion` | — | Terminado |
| Diálogos: entrada CSS (hoja / panel), salida con `AnimatePresence`, arrastre de la hoja, foco atrapado y devuelto, Esc | `Dialog.tsx` | CSS + `motion` | Terminado |
| Avisos (`Toast`), Cover Flow, corazón, esqueleto, entrada escalonada `animate-rise-in` | `Toast`, `CoverFlow`, `index.css` | CSS + `motion` | Terminado |
| Pruebas e2e de movimiento | `e2e/motion.spec.ts` | Playwright | Cubre ida al perfil, diálogos y movimiento reducido |

### 2.2 Problemas detectados

| # | Problema | Evidencia | Área |
|---|---|---|---|
| P1 | **Atrás y adelante del navegador no se animan.** Solo pasan por VT las navegaciones que llaman a `useAnimatedNavigate`; un `popstate` (botón atrás, gesto, `navigate(-1)`) cambia la pantalla de golpe. Ida y vuelta se comportan distinto. | No hay `popstate`, `useNavigationType` ni nada que envuelva el retorno | A, C |
| P2 | **No hay retorno del elemento compartido.** `markSharedElements` solo se llama al pulsar una tarjeta; al volver, la tarjeta de origen no recibe nombre y la foto del perfil desaparece con un fundido. | `PetCard.tsx:71`; sin ruta inversa | B, C |
| P3 | **El retorno no conserva el contexto.** Con `HashRouter` sin restauración de scroll, volver al catálogo deja la lista arriba y remonta la vista. | Sin `scrollRestoration` ni guardado de posición | C, E |
| P4 | **La entrada escalonada se repite en cada montaje**, también al volver. Las tarjetas parten de `opacity: 0` justo cuando deberían estar quietas para recibir al elemento compartido: parpadeo y reconstrucción visual. | `animate-rise-in` en `CatalogView`, `FavoritesPage`, etc. | A, B |
| P5 | **Cambiar de vista de Explorar anima todo `<main>`**: título, selector y barra de filtros se funden aunque no cambian. Rompe la estabilidad del marco (E). | `page` está en `#contenido`; `BrowseLayout` queda dentro | A, E |
| P6 | **Una sola transición para todo**: no distingue avance, retroceso ni cambio entre secciones hermanas; se pierde la orientación espacial. | `page-in`/`page-out` únicos | A, E |
| P7 | **Los indicadores de selección saltan.** La píldora de la navegación (`aria-current`) y el control segmentado (`segmentedItemClass`) cambian de color al instante; no hay movimiento de una opción a otra. | `TextLink` variante `nav`; `ViewSwitcher`; pestañas y filtros de `MyRequestsPage` y `ReceivedRequestsPage` | F |
| P8 | **Nombres compartidos frágiles.** Un nombre de VT debe ser único; si la transición se salta o se pulsa dos veces seguidas con otra tarjeta, `clearMarks` depende de `finished` y puede quedar un nombre duplicado, lo que aborta la transición. La tarjeta del Cover Flow no tiene `titleRef`, así que solo comparte la foto. | `viewTransition.ts`; `PetCard.tsx` | B |
| P9 | **Diálogo y fondo no coordinados del todo.** El fundido del fondo y la salida están hechos; no se encontró bloqueo del scroll de fondo ni `inert` en el resto de la página, y la hoja decide móvil/escritorio una sola vez al abrir. | `Dialog.tsx` (sin `inert`, sin bloqueo) | D |
| P10 | **La prueba e2e escribe capturas en una ruta fija de otra sesión** (`/tmp/.../767644515551/scratchpad`). Frágil. | `e2e/motion.spec.ts:3` | Pruebas |

### 2.3 Discrepancias documento ↔ código (no se resuelven aquí)

| Hallazgo | Detalle | Qué hacer |
|---|---|---|
| **Barra inferior móvil** | [04 §7 y §8.2](04-prototipado-visual.md) piden barra inferior de 5 elementos con «Publicar» elevado, y menú «Yo». `AppShell` solo tiene barra superior con enlaces que se envuelven. | **Pregunta al usuario (§8, Q1).** Es cambio de composición, no de transición; no se asume. |
| Cabecera pegajosa con filtros compactos | [04 §7](04-prototipado-visual.md) la pide; no está implementada. | Fuera de esta fase salvo que se decida en Q1. |

### 2.4 Qué NO es un problema (no se toca)

Dialog (entrada/salida/arrastre/foco), Toast, Cover Flow, tokens, esqueletos y el fallback sin VT funcionan y están probados. Se **reutilizan**; solo se amplía `Dialog` si P9 se confirma al medir.

## 3. Decisión técnica por caso

Principio: **View Transitions API para cambios de pantalla; CSS para estados; `motion` solo donde ya está (gestos con resorte y salidas de montaje).** Ninguna dependencia nueva.

| Caso | Tecnología | Por qué | Descartado |
|---|---|---|---|
| Cambio de pantalla, ida y vuelta | VT (ya existe) + dirección en `<html data-nav>` | Es el mismo documento y ya está integrado | `AnimatePresence` por ruta: obliga a mantener dos pantallas montadas, duplica el router y rompe el foco |
| Atrás / adelante | VT con `popstate` capturado **antes** que el router | El router actualiza solo; hay que congelar la pantalla vieja antes | Navigation API: choca con React Router |
| Elemento compartido y retorno | VT con nombres puestos en el origen correcto en cada sentido | Ya funciona de ida; la vuelta es el mismo mecanismo | `layoutId` de `motion`: exige `domMax` (más bundle) y dos árboles montados |
| Contexto (scroll) | Mapa en memoria `clave de historial → scrollY`; `history.scrollRestoration = 'manual'` | Sin almacenamiento persistente (regla de capas) | `sessionStorage` (la regla de lint lo prohíbe fuera de `src/session/`) |
| Indicadores (barra, selector de vista, pestañas y filtros) | **Cambiado en la implementación:** un elemento decorativo recortado con `clip-path` hasta la opción seleccionada y animado con una transición CSS (ver §9) | Funciona también sin View Transitions, termina siempre en la opción real y no estira los extremos redondeados | VT con nombre (el grupo se pinta sobre el texto del resto de la barra); `layoutId` (bundle) |
| Diálogos | Lo existente (CSS + `motion`) | Funciona | Reescribir |
| Sin soporte de VT / movimiento reducido | `canViewTransition()` ya existente: cambio inmediato | Requisito de compatibilidad | — |

Notas de plataforma:

- `PopStateEvent.hasUAVisualTransition` indica que el navegador ya animó (gesto de atrás en iOS/Android): en ese caso **no** se inicia otra VT, para no duplicar la animación.
- Soporte de VT del mismo documento: Chrome/Edge y Safari recientes y Firefox reciente; se confirma contra la tabla de compatibilidad al implementar. Donde falte, la app navega como hoy.

## 4. Propuesta por componente

| Componente / módulo | Cambio | Complejidad |
|---|---|---|
| `src/motion/viewTransition.ts` | Añadir **dirección** (`forward`, `back`, `lateral-next`, `lateral-prev`, `replace`) en `<html data-nav>` durante la transición; guardia de unicidad de nombres (`skipTransition` de la anterior antes de empezar otra); `lastOpenedPetId` en memoria | Media |
| `src/motion/` nuevo `useNavigationTransitions` (montado una vez dentro del router) | Captura `popstate` antes que el router, inicia VT con una promesa que se resuelve al confirmarse la ruta (con tope de 300 ms para no congelar), guarda y restaura scroll por entrada de historial, ordena la dirección por la profundidad de ruta | **Alta** (el riesgo principal; empieza con un *spike*) |
| `PetCard` | `data-pet-id`; el origen se nombra por id, no por ref de la última pulsación; la variante Cover Flow también comparte el nombre | Baja |
| Retorno al origen | Tras el render de la vuelta, nombrar la tarjeta `data-pet-id=<último>`; si no está (filtro, vista distinta), la VT cae al fundido de página | Media |
| Entrada escalonada | Desactivar `animate-rise-in` cuando `data-nav` es `back` (CSS), para que la tarjeta reciba al elemento compartido ya opaca | Baja |
| `BrowseLayout` / `CatalogView` / `ExplorationView` / `MapViewLazy` | El nombre `page` pasa a la **zona del `<Outlet>`** al cambiar entre vistas hermanas; título, selector y filtros quedan quietos. Sentido lateral según el orden Catálogo → Exploración → Mapa (deslizamiento corto de 16–24 px más fundido) | Media |
| `index.css` | Animaciones por dirección: avance = sube; atrás = baja y se desvanece; lateral = desliza; cada una de `transform`/`opacity` y con los tokens existentes. Sin cambios de color ni forma | Baja |
| `TextLink` variante `nav`, `ViewSwitcher`, pestañas de solicitudes | La píldora activa pasa a ser un elemento propio con `view-transition-name: nav-indicator` (uno por grupo, único por definición); mismo aspecto visual; el texto sigue marcado con `aria-current` y negrita | Media |
| `Dialog` | Solo si P9 se confirma: bloqueo del scroll de fondo y `inert` en el resto, y reevaluar móvil/escritorio al cambiar de tamaño. Sin cambios de aspecto | Baja |
| `e2e/motion.spec.ts` | Capturas a una ruta relativa de salida de Playwright; nuevas pruebas por criterio (§6) | Baja |

**Fuera de la propuesta (requeriría aprobación aparte):**

- Cerrar la hoja con el botón «atrás» del móvil (obliga a meter el diálogo en el historial; roza el comportamiento de rutas).
- Barra inferior móvil y cabecera pegajosa (Q1).
- Indicador de progreso global: los datos son locales y solo el mapa se carga en diferido, que ya tiene esqueleto con `role="status"`. No hay progreso real que representar.
- Transiciones entre diálogos: hoy ningún flujo encadena dos; no hay caso real.

## 5. Complejidad, riesgos y dependencias

| Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|
| Capturar `popstate` antes que el router y que la pantalla se quede congelada si la ruta no llega | Media | Alto | *Spike* aislado primero; tope de 300 ms; si falla, vuelta sin animación (estado actual) |
| Duplicar la animación nativa del gesto atrás | Media | Medio | `hasUAVisualTransition` |
| Nombres de VT duplicados abortan la transición | Media | Medio | Un único registro de nombres activos y `skipTransition` previa; prueba con doble clic |
| Retorno a una tarjeta fuera de pantalla | Media | Medio | Restaurar scroll **antes** del *snapshot* nuevo; si no hay tarjeta, fundido de página |
| Coste de VT en móviles con muchas tarjetas | Baja | Medio | Solo 2–3 nombres a la vez; solo `transform`/`opacity`; medir con *trace* en perfil Moto G |
| Distorsión transitoria de la píldora al escalar | Baja | Bajo | Píldora de color plano; duración corta (≤ 280 ms) |
| Interacción con Cover Flow (transformaciones 3D) en el *snapshot* | Media | Medio | Probar el origen desde Exploración; si falla, compartir solo en catálogo |
| Cambia la sensación de la ruta y rompe pruebas e2e existentes | Baja | Medio | Ejecutar `npm run e2e` tras cada grupo |

Dependencias: React Router (`HashRouter`, ya presente), módulos de `src/motion/`; **ninguna librería nueva**. Respeta las reglas de capas: el scroll y el último origen viven en memoria del módulo, sin `localStorage` ni `sessionStorage`.

## 6. Criterios de aceptación

| ID | Criterio | Cómo se prueba |
|---|---|---|
| NAV-01 | Avance, atrás y adelante del navegador usan la misma transición (con sentido inverso al volver) | e2e: `page.goBack()` / `goForward()` con contador de `startViewTransition` |
| NAV-02 | Abrir un perfil desde Catálogo y desde Exploración comparte foto y nombre; abrir otra mascota enseguida no deja nombres repetidos | e2e: grupos de VT y `document.querySelectorAll` de nombres |
| NAV-03 | Volver desde el perfil devuelve foto y nombre a **su** tarjeta; si esa tarjeta ya no está, se funde sin error | e2e con filtro cambiado entre ida y vuelta |
| NAV-04 | Al volver, el catálogo conserva filtros (ya) y posición de scroll; las tarjetas no repiten la entrada escalonada | e2e: `scrollY` antes/después; ausencia de `animate-rise-in` activa |
| NAV-05 | Cambiar de vista en Explorar no mueve ni funde título, selector ni filtros; solo cambia el contenido, con deslizamiento hacia el lado del destino | e2e: posición/opacidad de la barra de filtros durante la transición |
| NAV-06 | El indicador de la barra, del selector de vista y de las pestañas de solicitudes se desplaza entre opciones y termina en la opción real; sin VT, cambia al instante | e2e + captura |
| NAV-07 | Con `prefers-reduced-motion` no se inicia ninguna VT y ningún indicador se desplaza | e2e (`reducedMotion: 'reduce'`) |
| NAV-08 | Sin `document.startViewTransition` la navegación y los indicadores funcionan igual | prueba de componente con la API borrada |
| NAV-09 | Con diálogo abierto no se puede interactuar ni desplazar el fondo; al cerrar, el foco vuelve al origen y la navegación posterior no se bloquea | e2e |
| NAV-10 | Rutas, textos, colores y lógica sin cambios; `typecheck`, `lint`, `test`, `build` y `e2e` en verde | CI local |
| NAV-11 | Una pantalla con 12 tarjetas mantiene transiciones sin tareas largas (> 50 ms) añadidas por esta fase | *trace* de Playwright/Chrome |
| NAV-12 | Foco y lectores de pantalla: tras cada transición el foco queda en un sitio coherente y la píldora conserva `aria-current` | e2e + revisión manual |

## 7. Plan de implementación progresivo

Cada grupo termina con: `npm run typecheck`, `lint`, `test`, `build`, `e2e` y una revisión con Playwright (capturas en escritorio 1280 y móvil 390). Un grupo no empieza si el anterior no está verde.

| Grupo | Contenido | Resuelve | Complejidad |
|---|---|---|---|
| G0 | Línea base: arreglar P10, medir transiciones actuales | P10 | Baja |
| G1 | *Spike* de `popstate` + VT (sin cambiar pantallas); decisión continuar/abandonar | P1 | Alta |
| G2 | Dirección de navegación, restauración de scroll, supresión del escalonado al volver | P1, P3, P4, P6 | Media |
| G3 | Retorno del elemento compartido y guardia de nombres | P2, P8 | Media |
| G4 | Transición lateral limitada al `<Outlet>` de Explorar | P5, P6 | Media |
| G5 | Indicadores animados (barra, selector de vista, pestañas) | P7 | Media |
| G6 | Diálogos: medir P9 y corregir solo lo confirmado | P9 | Baja |
| G7 | Documentación: VD-22 en 04 §13.2, §6 y §8 de 04; fin de este documento | — | Baja |

Estimación total: **≈ 5–7 jornadas** de trabajo; G1 es el único con incertidumbre real.

## 8. Decisiones que necesito del usuario

| # | Pregunta | Recomendación |
|---|---|---|
| Q1 | La barra inferior móvil de 04 §8.2 no está construida. ¿Se construye ahora, dentro de esta fase, o se deja fuera? | Dejarla fuera y tratarla como iteración propia; esta fase no depende de ella |
| Q2 | ¿Se aprueba el uso de VT para los indicadores (sin `layoutId` ni dependencias)? | Sí |
| Q3 | ¿Se acepta que «atrás» siga sin cerrar las hojas de diálogo en móvil? | Sí; cambiarlo toca el historial |
| Q4 | ¿Se registra como VD-22 y se actualiza 04 al cerrar la fase? | Sí |

## 9. Resultado de la implementación

### 9.1 Qué se hizo, por grupo

| Grupo | Resultado | Código principal |
|---|---|---|
| G0 | Capturas e2e a `test-results/` (ya no a una ruta de otra sesión). Línea base: typecheck, 464 pruebas y 28 e2e en verde | `e2e/motion.spec.ts` |
| G1 | Atrás/adelante animados: un `popstate` en fase de captura se retiene y se reproduce dentro de la View Transition. No se intercepta si el navegador ya animó el gesto (`hasUAVisualTransition`), ni una dirección escrita a mano (`navigationType` ≠ `traverse`, donde existe la API de navegación) | `src/motion/popstateTransitions.ts` |
| G2 | Dirección en `html[data-nav]`; scroll guardado y restaurado por entrada de historial; sin escalonado al volver (`data-nav-pop`) | `navigationState.ts`, `NavigationTracker.tsx`, `index.css` |
| G3 | El elemento compartido viaja de vuelta a **su** tarjeta (se deduce de la ruta, sin estado extra); también al avanzar de nuevo con «adelante»; transición anterior se salta antes de empezar otra, de modo que no quedan nombres repetidos | `viewTransition.ts` (`markCardOf`), `PetCard` (`data-pet-id`) |
| G4 | Entre Catálogo, Exploración y Mapa solo se mueve la zona de la vista, hacia el lado del destino; título, selector y filtros quedan quietos (clic y «atrás») | `BrowseLayout`, `ViewSwitcher`, `popstateTransitions.ts` |
| G5 | Indicador deslizante en la barra, el selector de vista y las pestañas de solicitudes | `useSlidingIndicator`, `SlidingIndicator` |
| G6 | Diálogo: bloqueo del scroll de fondo y `inert` en `#root`, liberado antes de devolver el foco; la hoja/panel reacciona a un cambio de tamaño | `useModalLock`, `Dialog` |

### 9.2 Desviaciones de la propuesta

1. **Indicadores sin View Transitions.** Al implementarlos se vio que un grupo con nombre se pinta por encima de la imagen del resto de la barra y taparía el texto de las demás opciones. Se resolvió con un recorte animado (`clip-path`), que además funciona en navegadores sin View Transitions y no deforma los extremos redondeados. Sigue sin dependencias. Donde no se puede medir (pruebas de jsdom), la opción conserva su fondo seleccionado de siempre.
2. **Las direcciones escritas a mano no se animan.** Escribir una dirección en la barra del navegador es una navegación «push» y se deja instantánea; solo atrás y adelante reales se interceptan. En navegadores sin API de navegación se animan ambos.
3. **El escalonado de entrada** se suprime en cualquier pantalla a la que se llega con atrás/adelante, hasta la siguiente navegación hacia delante.

### 9.3 Verificación

| Criterio | Cubierto por |
|---|---|
| NAV-01, NAV-04 | `e2e/navigation.spec.ts` › Back and forward |
| NAV-02, NAV-03 | › Shared elements both ways (incluye doble pulsación y tarjeta ausente) |
| NAV-05 | › Views of Explore move sideways inside a still frame |
| NAV-06, NAV-07 | › Sliding indicators (incluye movimiento reducido) |
| NAV-08 | › Without view transitions |
| NAV-09 | › Dialog and the page behind |
| NAV-10 | `typecheck`, `eslint src e2e`, `vitest` (471), `build` y `npm run e2e` (43) en verde |
| NAV-11, NAV-12 | **Pendiente de medir en dispositivo**: no se hizo *trace* de rendimiento ni revisión con lector de pantalla |

### 9.4 Observaciones fuera de alcance

- ~~A 390 px el selector de vista medía 414 px (RNF-021)~~ Corregido: por debajo de 640 px las opciones llevan el icono sobre la etiqueta (`segmentedItemClass(…, stacked)`); mide 281 px a 360 y 390 px. Cubierto por `e2e/navigation.spec.ts` › Narrow screens.
- Persisten la barra inferior móvil y la cabecera pegajosa de [04 §7 y §8.2](04-prototipado-visual.md) sin construir (Q1: se dejaron fuera).
- `npm run lint` recorre `.agents/` y `.claude/skills/` y falla con más de 1500 errores de scripts ajenos; `eslint src e2e` está limpio.
- Varias pruebas con plazos cortos (diálogos, `MapView`) fallan de forma ocasional si se ejecutan dos suites pesadas a la vez; con `npm run e2e` solo, 4 ejecuciones seguidas pasaron.
