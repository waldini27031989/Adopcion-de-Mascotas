# 05 — Plan de implementación

| Campo | Valor |
|---|---|
| Versión | 0.1 (aprobado el plan; las iteraciones aún no se han ejecutado) |
| Entrada | [02-arquitectura](02-arquitectura.md) · [03-modelo-de-datos](03-modelo-de-datos.md) · [requisitos](requirements/00-business-overview.md) · [15-mvp-y-hoja-de-ruta](requirements/15-mvp-and-roadmap.md) |
| Alcance | Cómo se construye, prueba, audita, documenta y publica la aplicación, trabajando con la IA una funcionalidad a la vez. |
| Despliegue | GitHub Pages (decisión del cliente) |

Las fases 1 a 4 del método (levantamiento, requisitos, arquitectura y modelo de datos) están hechas. Este documento cubre las fases 5 a 8.

| Fase | Nombre | Resultado |
|---|---|---|
| 5 | Generación incremental | Aplicación funcional, una funcionalidad por iteración (IMP-01 a IMP-20) |
| 6 | Pruebas y corrección de errores | CA-001 a CA-022 en verde y métricas registradas |
| 7 | Auditoría y optimización | Tres informes (código, seguridad, rendimiento) y hallazgos resueltos |
| 8 | Documentación y despliegue | README, documentación técnica y sitio publicado |

## 1. Reglas del método

Valen para todas las fases.

1. **Una funcionalidad por iteración.** Cada iteración cubre requisitos funcionales concretos y se verifica con criterios de aceptación concretos.
2. **Contexto mínimo.** Cada iteración carga solo el RF, las RN, la sección del modelo (03) y la sección de arquitectura (02) que le tocan.
3. **Restricciones fijas:** reglas de capas y de almacenamiento ([02](02-arquitectura.md), sección 3); código, comentarios y nombres de pruebas en inglés; textos al usuario en español; nada fuera del RF pedido; nada de la lista «fuera de alcance» de [CLAUDE.md](../CLAUDE.md).
4. **Definición de terminado** de una iteración:
   - tipos y linter sin errores;
   - pruebas nuevas y anteriores en verde;
   - prueba de extremo a extremo si el RF involucra dos pestañas;
   - comprobación manual en el navegador;
   - documentación y `CLAUDE.md` al día;
   - resumen de lo hecho y de lo que queda pendiente.
5. **Commits.** Uno por iteración, solo cuando el usuario lo pida.
6. **Huecos en los documentos.** Si una iteración encuentra una contradicción o un hueco, se detiene, se corrige el documento y se avisa. No se improvisa en el código.

### 1.1 Plantilla para pedir cada iteración a la IA

```
Objetivo:        <RF o grupo de RF, una sola funcionalidad>
Lee primero:     <documentos y secciones exactas: RF, RN, 02 §x, 03 §y>
Restricciones:   capas y almacenamiento (02 §3); inglés en código, español en interfaz;
                 no añadir funciones fuera del RF; fuera de alcance (CLAUDE.md)
Criterios:       <CA que deben pasar>
Pruebas:         <unitarias, de componente, e2e esperadas>
Entrega:         <archivos que se crean o tocan; qué no se toca>
```

## 2. Fase 5 — Generación incremental

### 2.1 Iteraciones

| Ola | Iter. | Qué se construye | RF / referencia | Verificación (CA) |
|---|---|---|---|---|
| 0 Base | IMP-01 | Proyecto Vite con TypeScript estricto, Tailwind, ESLint con reglas de capas y de almacenamiento, Vitest y scripts de npm | AD-01, AD-02, AD-09 | `lint`, `typecheck` y `test` en verde. La regla falla si se usa `localStorage` fuera de `data/storage/` |
| | IMP-02 | `domain/`: tipos, enumeraciones, errores y validadores; `i18n/es.ts` inicial | 03 §4 y §6; RN-001, RN-015 | Pruebas de validadores e invariantes. Parte de CA-022 |
| | IMP-03 | `scripts/build-zones.mjs`, `zones.json` (453 zonas) y catálogo con búsqueda sin tildes | D-41; 02 §7 | El script falla ante ids repetidos o nombres dañados |
| 1 Base compartida | IMP-04 | Adaptador de almacenamiento, instantánea, `transact`, repositorios y fachada con control de versión | RF-023; RN-018, RN-022 | Pruebas con adaptador en memoria: conflicto de versión, cuota llena, escritura completa o ninguna |
| | IMP-05 | Semilla y arranque `empty / valid / corrupt` | RF-021; RN-020 | CA-015 y CA-021 |
| | IMP-06 | Oyente único del evento `storage`, suscripciones y hooks base | RF-020 | CA-014 (parte lógica, con dos instancias simuladas) |
| | IMP-07 | Sesión por pestaña, `authService`, acceso simulado y registro, estructura de la aplicación, rutas y guardia. Tema visual: tokens de color, tipografía y estados en `src/index.css` y biblioteca de componentes solo visuales (`AppShell`, `BrandMark`, `Button`, `Field`, `Banner`, `ErrorState`, y después `StatusBadge`, `IconButton`, `NoticeBadge`, `TextLink`, `Select`, `Textarea`, `RadioChips`, `Switch`, `EmptyState`, `Skeleton`, `Toast` y `PetCard`), con el tipo `PublicPet` en `domain/views.ts` | RF-001, RF-002, RF-003; RN-002, RN-003; 04 §3, §4 y §10 | **Playwright con dos pestañas:** CA-013, CA-014, CA-015 y CA-018. Contraste de los pares de color verificado (RNF-018) |
| 2 Publicar y gestionar | IMP-08 | `photoService` (formato, 5 MB, reducir y recomprimir, uso de espacio) y `PhotoUploader` | RF-004 (fotos); D-40; RNF-013, RNF-033 | CA-019. Aviso al pasar el 80 % |
| | IMP-09 | `ZoneCombobox` y publicar mascota | RF-004; RN-014, RN-015, RN-021 | Pruebas de formulario; CA-022 (texto malicioso en los campos) |
| | IMP-10 | Editar con control de versión, disponibilidad y «Mis mascotas» | RF-005, RF-006, RF-007; RN-010, RN-012, RN-013, RN-018 | CA-017 (edición simultánea, dos pestañas) |
| 3 Explorar | IMP-11 | Módulo `search/`: consulta, filtros y conteos | RF-012; TEC-08 | Pruebas de combinación «y», orden y conteos |
| | IMP-12 | `PetActions` («Me gusta» solo como botón hasta IMP-17), catálogo y filtros con estado por pestaña | RF-008, RF-012; RN-005 | CA-009 (catálogo) |
| | IMP-13 | `PetWithContact` y la función que decide qué tipo corresponde (`domain/views.ts`), perfil y `ContactCard` | RF-009; RN-006; RNF-001 | Pruebas por estado de solicitud. El contacto no aparece fuera de `ContactCard` |
| 4 Adopción (**MVP**) | IMP-14 | `adoptionService.request` y botón «Quiero adoptar» | RF-014; RN-004, RN-007, RN-011, RN-022 | CA-005, CA-007 |
| | IMP-15 | Avisos, solicitudes recibidas, aceptar, rechazar y cierre automático | RF-015, RF-016, RF-017, RF-018; RN-008, RN-009 (RN-010 ya se implementó en IMP-10; aquí se reutiliza su cierre) | CA-002, CA-003, CA-004, CA-006 |
| | IMP-16 | «Mis solicitudes», indicador de resueltas y acceso al contacto | RF-019; RN-006 | CA-001 y CA-008. **Con esto pasan CA-001 a CA-008 con dos pestañas (hito de MVP)** |
| 5 Extras (Should) | IMP-17 | Favoritos | RF-013; RN-016 | CA-011 |
| | IMP-18 | Exploración Cover Flow, con botones para «Pasar» y «Me gusta» | RF-010; RN-017; RNF-019 | CA-010 y CA-009 (exploración). Prueba con teclado |
| | IMP-19 | Mapa con un marcador por zona, cargado en diferido | RF-011; AD-15; RN-014 | CA-012, CA-020 y CA-009 (mapa) |
| | IMP-20 | Restaurar datos de demostración | RF-022; RN-019 | CA-016. Una sesión sin usuario vuelve al acceso (D-32) |

**Tema visual.** Los tokens y los componentes de presentación (sin servicios ni datos, solo propiedades) se construyen en IMP-07, porque son los que reutilizan todas las pantallas. De IMP-08 en adelante cada componente se estiliza con esos tokens, sin valores en bruto (skill `aplicar-identidad-visual`). Llevan su propia iteración los componentes con lógica o datos: `PetActions`, filtros y `ViewSwitcher` (IMP-12), `PhotoGallery` y `ContactCard` (IMP-13), `PhotoUploader` (IMP-08), `CoverFlow` (IMP-18), y la navegación (`NavBar`, `BottomBar`, menú «Yo»), que crece con las pantallas destino.

**Orden de sacrificio** si falta tiempo: IMP-20, IMP-17, IMP-19, IMP-18, siempre después de asegurar IMP-01 a IMP-16.

Los hitos coinciden con [15](requirements/15-mvp-and-roadmap.md): el MVP termina en IMP-16 y la entrega, con las pruebas y mediciones de la fase 6.

### 2.2 Decisiones previas a la primera iteración

| Tema | Detalle |
|---|---|
| Nombre y remoto del repositorio | Hacen falta antes de IMP-01 para fijar la base de la ruta en GitHub Pages. |
| Versiones de las librerías | Se fijan en IMP-01, comprobando que `react-leaflet` sea compatible con la versión de React instalada. |
| Fotos de ejemplo (PA-11, AD-16) | Imágenes generadas o de licencia libre. Si no hay, marcadores de posición hasta resolverlo. Se necesitan en IMP-05. |
| Archivo de zonas | Se mueve de `src/data/` a `data/source/` en IMP-03. |

## 3. Fase 6 — Pruebas y corrección de errores

### 3.1 Matriz de pruebas

Cada CA tiene una prueba identificada. Reparto por tipo:

| Herramienta | Qué cubre |
|---|---|
| Vitest | Reglas de dominio, servicios, búsqueda, validadores, invariantes, capa de datos |
| Testing Library | Componentes y pantallas: estados vacío, error y carga, formularios, protección del contacto |
| Playwright con dos pestañas | CA-001 a CA-008, CA-013 a CA-017 y todo lo que dependa de la sincronización |

CA-018 a CA-022 (contacto repetido, almacenamiento agotado, mapa base no disponible, datos dañados, entradas maliciosas) se prueban con un almacén fallido simulado o con datos manipulados.

### 3.2 Evidencia obligatoria en cada error

Un error se reporta a la IA solo con evidencia. Plantilla:

```
Resumen:         una línea
Pasos:           1) … 2) … (indicando en qué pestaña y con qué usuario)
Esperado:        …
Obtenido:        …
Evidencia:       captura, mensajes de consola, navegador y versión
Estado de datos: contenido de adopt.db y adopt.photos en ese momento (exportado)
Requisito:       RF, RN o CA que se incumple
```

Sin evidencia no se pide corrección.

### 3.3 Flujo de corrección

1. Reproducir el error con una prueba que falle.
2. Pedir a la IA la corrección mínima, sin cambios no relacionados.
3. La prueba pasa y se conserva como prueba de regresión.
4. Se repasan las invariantes INV-01 a INV-17 ([03](03-modelo-de-datos.md), sección 6) y se vuelve a ejecutar todo.

### 3.4 Pruebas manuales y mediciones

| Verificación | Requisito | Criterio |
|---|---|---|
| Navegadores | RNF-022 | Caso práctico completo en Chrome, Firefox, Edge y Safari recientes |
| Anchos de pantalla | RNF-021 | Sin desplazamiento horizontal desde 360 px |
| Teclado y gestos | RNF-018, RNF-019 | Todo se puede usar con teclado; el gesto de deslizar tiene botón |
| Estado sin color | RNF-020 | Cada estado lleva texto o icono |
| Filtro | RNF-006 | Menos de 2 s con 200 mascotas |
| Sincronización | RNF-007 | Menos de 1 s entre pestañas |
| Primera carga | RNF-008 | Menos de 3 s en escritorio |
| Publicar | RNF-009 | Respuesta a la interacción en menos de 200 ms durante el guardado |

Los valores medidos se registran en un informe de pruebas en `docs/`. Casos límite que se prueban de forma explícita: cuota llena, datos dañados, restauración con sesiones abiertas, edición simultánea, aceptar mientras otro solicita, y comportamiento del evento `storage` en Safari.

**Salida de la fase:** CA-001 a CA-022 en verde y las métricas registradas.

## 4. Fase 7 — Auditoría y optimización

Tres pasadas independientes. Cada una produce un informe en `docs/`.

| Pasada | Rol de la IA | Qué revisa | Herramienta |
|---|---|---|---|
| Código | Revisor | Corrección, reglas de capas, duplicación, coherencia con 02 y 03, idioma de comentarios y pruebas | `/code-review` y `/simplify` |
| Seguridad | Especialista | Texto del usuario siempre escapado (RNF-004); ningún `dangerouslySetInnerHTML`; el contacto no llega a `PublicPet`; manipulación de LocalStorage (RIE-03); validación al arrancar; vulnerabilidades en dependencias; enlaces externos; privacidad de los datos de ejemplo | `/security-review` y `npm audit` |
| Rendimiento | Evaluador | Tamaño del paquete; carga diferida del mapa; carga de `zones.json`; renders innecesarios con 200 mascotas y 1 000 solicitudes; peso de fotos y uso de cuota | Lighthouse, análisis del paquete y perfil de React |

Cada hallazgo se clasifica como crítico, importante o menor. Se corrige o se registra como riesgo aceptado, con motivo. Tras corregir se repite la fase 6 completa.

**Salida de la fase:** ningún hallazgo crítico abierto y los importantes resueltos o aceptados por escrito.

## 5. Fase 8 — Documentación y despliegue

### 5.1 Documentación

| Documento | Contenido |
|---|---|
| `README.md` | Qué es, cómo ejecutarla, comandos, limitaciones de la demostración (RNF-005, D-37) y enlace a la versión publicada |
| `CLAUDE.md` | Comandos reales: `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, `build:zones` |
| `docs/02` y `docs/03` | Actualizados con lo que cambió durante la construcción |
| Guía de desarrollo | Estructura, reglas de capas, cómo añadir una funcionalidad |
| Guion de demostración | Recorrido de CA-001 con dos pestañas, paso a paso |
| Registro de decisiones | Decisiones tomadas durante la construcción; cierre de PA-02, PA-04, PA-06, PA-11 y PA-12 |

### 5.2 Despliegue en GitHub Pages

| Paso | Detalle |
|---|---|
| Base de la ruta | `base` de Vite según el nombre del repositorio |
| Rutas | Por *hash* (AD-03), sin configuración de servidor |
| Flujo de publicación | GitHub Actions: instalar, ejecutar lint, tipos y pruebas, compilar y publicar |
| Contenido | Fotos de ejemplo y `zones.json` empaquetados en la compilación |
| Verificación posterior | Abrir la dirección pública en dos pestañas y recorrer CA-001. Comprobar mapa, fotos de ejemplo y restaurar datos |

## 6. Riesgos del plan

| Riesgo | Tratamiento |
|---|---|
| Cuota de LocalStorage (RIE-01) | Medido en IMP-08 (Chrome): una foto de 4000×3000 y 2,1 MB queda en 1280×960 y unos 151 000 caracteres; en un almacén vacío caben 34 antes de agotar la cuota (≈5,1 millones de caracteres). Con los datos de la semilla caben alrededor de 25, como estima 02 §5.3, así que **no hace falta IndexedDB** por ahora |
| Alcance frente al tiempo (RIE-08) | Orden de sacrificio de la sección 2.1 |
| Safari: evento `storage` y SessionStorage | Probar desde IMP-07 y no esperar a la fase 6 |
| La IA añade funciones no pedidas | Plantilla de la sección 1.1 y revisión de la lista de archivos tocados |
| Cambio de requisitos a mitad de la construcción | Se actualiza el documento primero (regla 6) |

## 7. Cobertura

Comprobación de que el plan no deja requisitos ni criterios sin iteración:

| Elemento | Dónde se construye o verifica |
|---|---|
| RF-001 a RF-003 | IMP-07 |
| RF-004 | IMP-08 y IMP-09 |
| RF-005 a RF-007 | IMP-10 |
| RF-008, RF-012 | IMP-11 y IMP-12 |
| RF-009 | IMP-13 |
| RF-010 | IMP-18 |
| RF-011 | IMP-19 |
| RF-013 | IMP-17 |
| RF-014 | IMP-14 |
| RF-015 a RF-018 | IMP-15 |
| RF-019 | IMP-16 |
| RF-020 | IMP-06 |
| RF-021 | IMP-05 |
| RF-022 | IMP-20 |
| RF-023 | IMP-04 y IMP-10 |
| CA-001, CA-008 | IMP-16 |
| CA-002, CA-003, CA-004, CA-006 | IMP-15 |
| CA-005, CA-007 | IMP-14 |
| CA-009 | IMP-12, IMP-18 e IMP-19 |
| CA-010 | IMP-18 |
| CA-011 | IMP-17 |
| CA-012, CA-020 | IMP-19 |
| CA-013, CA-014, CA-015, CA-018 | IMP-07 (CA-014 también IMP-06; CA-015 también IMP-05) |
| CA-016 | IMP-20 |
| CA-017 | IMP-10 |
| CA-019 | IMP-08 |
| CA-021 | IMP-05 |
| CA-022 | IMP-02 e IMP-09, y revisión de seguridad de la fase 7 |
