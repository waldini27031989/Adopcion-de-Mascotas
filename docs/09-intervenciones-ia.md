# 09 · Intervenciones con IA documentadas

| | |
|---|---|
| Alcance | Cinco intervenciones de Claude Code en etapas distintas del proyecto (requisitos, reglas y skills, implementación, modernización de la interfaz y verificación), con el prompt, la propuesta obtenida, la decisión del equipo y la verificación del resultado. El método general (plantilla de petición, una funcionalidad por vez) está en [05 §1](05-plan-de-implementacion.md). |
| Herramienta | Claude Code (`Co-Authored-By: Claude Sonnet 5.5` en los commits). |

**Procedencia de los prompts.** Los cinco prompts son reales y salen del historial de sesiones de Claude Code de este proyecto (las horas están en hora de Bolivia, UTC−4). Los de requisitos, reglas y skills, y modernización de la interfaz son largos y aquí se resumen; el texto completo está en las sesiones `0ff65521`, `9fd42a67` y `5acb36cf`.

| Etapa | Fecha | Qué se pidió |
|---|---|---|
| 1. Formación de requerimientos | 8 y 9 de diciembre | Un rol de analista de requisitos y una entrevista por bloques |
| 2. Reglas y skills a partir de la documentación | 9 de diciembre | Crear `CLAUDE.md`, reglas, skills e índice de `docs/` |
| 3. Implementación | 9 de diciembre | «implementar siguiente iteración» (IMP-04) |
| 4. Modernización de la interfaz (Fase 1) | 9 de diciembre | Rediseño visual controlado, inspirado en aplicaciones Android e iOS |
| 5. Verificación | 10 de diciembre | Revisar el cumplimiento de la rúbrica |

## Intervención 1 · Formación de requerimientos: de la idea de negocio a la especificación

**Etapa:** análisis, antes de cualquier código. Sesión `0ff65521`. Parte de la idea de negocio ya escrita en [01-vision-y-alcance.md](01-vision-y-alcance.md).

**Prompt (resumen del mensaje real, que se pegó entero).** Se le asignó el rol «Analista Senior de Requerimientos y Business Analyst» con esta metodología:

- Trabajar por etapas, sin generar toda la documentación de una vez: descubrimiento del negocio, análisis de requisitos, **entrevista por bloques temáticos**, modelado funcional y documentos.
- Distinguir lo confirmado, las hipótesis y lo desconocido.
- No proponer tecnología mientras se define el negocio.
- Presentar las ideas del analista como propuestas, nunca como decisiones aprobadas.
- Entregar requisitos con identificador (RF-001), reglas, criterios de aceptación y priorización MoSCoW, con el MVP separado de lo posterior.

**Propuesta obtenida.**
- Un análisis del negocio que clasificó la información en confirmada, hipótesis y desconocida, y detectó contradicciones (por ejemplo, la identidad de los usuarios sin autenticación).
- Después, una entrevista en bloques (identidad y contacto, datos de la mascota, solicitudes, mapa y calidad). Tras cada bloque devolvió una tabla de decisiones confirmadas y otra de **propuestas suyas, marcadas para confirmar** cuando el usuario le delegó la decisión.
- Al final generó 16 documentos en [requirements/](requirements/00-business-overview.md), en tandas, con trazabilidad desde el objetivo hasta el criterio de aceptación.

**Decisión del equipo.**
- Se respondió bloque a bloque («1.1 B», «tu recomendación», «definilo tú»), se aprobaron las tandas («todas tus propuestas están aceptadas») y se fijó el alcance: sin contraseñas, solo personas naturales, sin administración (D-01, D-03, D-04).
- La decisión más importante cambió lo que la IA había propuesto. Al responder el bloque 4 (pregunta 4.3) se definió que el responsable decide («Dar en adopción» o «Rechazar») y que el contacto lo ve **solo el interesado aceptado**. Eso **reemplazó** a D-02 (contacto visible tras «Quiero adoptar») y a D-11 (solicitud sin estados) por D-17. Se ve en [13-open-questions.md](requirements/13-open-questions.md), con D-02 y D-11 tachadas.
- La especificación técnica de la simulación multiusuario (LocalStorage compartido, SessionStorage por pestaña, evento `storage`) la aportó el usuario y se registró como decisiones técnicas TEC-01 a TEC-08, **separadas de los requisitos de negocio**.
- Preguntas sin resolver, como los límites de texto (PA-04), quedaron registradas con un valor por defecto en lugar de inventar la respuesta.

**Verificación.**
- La IA comprobó la trazabilidad y encontró un hueco: RF-007 («Mis mascotas») no tenía ningún escenario de aceptación, y lo añadió a CA-001.
- El resultado se puede revisar hoy: 16 documentos en `docs/requirements/`, RF-001 a RF-023 y 39 decisiones vigentes (D-01 a D-41 salvo las dos reemplazadas).
- Los requisitos se volvieron pruebas: CA-001 a CA-008 pasan en [e2e/](../e2e/), por ejemplo CA-001 en [adoption.spec.ts](../e2e/adoption.spec.ts).

## Intervención 2 · Reglas y skills construidas a partir de la documentación del proyecto

**Etapa:** preparación del agente, con la documentación de `docs/` ya escrita y antes de implementar. Sesión `9fd42a67`, commit `42a690c`. Antes, en la misma sesión, se pidió revisar `docs/` en busca de redundancias y contradicciones y se aplicaron las correcciones («aplica las correcciones con tu criterio»), de modo que las reglas se escribieron sobre documentos ya coherentes.

**Prompt (resumen del mensaje real, que se pegó entero).** «Crear un sistema de reglas y skills para Claude Code», con el rol de especialista en Claude Code y gestión de contexto. Pedía, en este orden: **analizar, diseñar y luego implementar**. Sus exigencias principales:

- Inspeccionar `docs/` e identificar requisitos, reglas de negocio, arquitectura, modelo de datos, identidad visual, relaciones entre documentos y contradicciones, **sin modificar los documentos originales**.
- Crear un `CLAUDE.md` conciso como punto de entrada, reglas en `.claude/rules/`, skills en `.claude/skills/` y un índice central `docs/00-indice.md`.
- Skills mínimas por grupo (análisis, desarrollo, diseño y calidad), cada una con una responsabilidad delimitada y sin redundancias.
- **Divulgación progresiva:** no cargar todo `docs/` en cada conversación; cada skill indica qué documentos consultar, cuándo y para qué; referenciar en lugar de copiar.
- Que el sistema fuera reutilizable en otros proyectos y otras tecnologías, derivando las reglas del stack de la configuración real.
- Validar al final (frontmatter, referencias existentes, instrucciones sin contradicción) y entregar un informe.

El usuario añadió una línea: «Para las skills puedes usar skills-creator».

**Propuesta obtenida.**
- `CLAUDE.md` reducido a 47 líneas, y [00-indice.md](00-indice.md) con la precedencia entre documentos, dónde se define cada identificador y qué leer según la tarea.
- 4 reglas con carga por ruta: `alcance-y-decisiones` (siempre), `arquitectura`, `interfaz-y-textos` y `mantenimiento-docs` (solo al tocar los archivos que les corresponden).
- 9 skills de una responsabilidad cada una: `analizar-requerimientos`, `detectar-vacios`, `implementar-historia`, `crear-componente`, `aplicar-identidad-visual`, `revisar-requerimientos`, `revisar-arquitectura`, `revisar-calidad` y `verificar-aceptacion`. Delegan las convenciones de código en skills ya instaladas (`frontend-conventions`, `react-expert`, `frontend-design`, `scope-discipline`).
- La IA usó las pautas de `skill-creator` para redactar las descripciones, y avisó de lo que no hizo: no corrió su bucle de evaluaciones ni optimizó las descripciones.

**Decisión del equipo.**
- Se aprobó el sistema y se pidió el commit («haz commit de estos cambios»); no se hizo push en ese momento.
- Se mantuvo el principio de que las skills no nombren archivos concretos del proyecto: leen el índice y deducen el stack de `package.json`. Lo específico de este proyecto vive en `CLAUDE.md`, las reglas y el índice.
- Las reglas siguieron evolucionando con el uso: después se añadió `changelog.md` y la regla del contacto protegido pasó a `arquitectura.md` (commit `b0a1dd6`).

**Verificación.**
- La IA validó que los frontmatter de las 9 skills fueran correctos, que las 9 figuraran en la lista de skills de la sesión, que no hubiera enlaces rotos en `CLAUDE.md` ni en el índice y que no hubiera instrucciones contradictorias. No probó que se activaran solas ante un prompt real, y lo dijo.
- Esa prueba se hizo después, en el trabajo real. El historial de sesiones muestra la invocación explícita de `implementar-historia` (8 veces, desde IMP-08), `analizar-requerimientos`, `aplicar-identidad-visual` y la tríada `revisar-requerimientos`, `revisar-arquitectura` y `revisar-calidad` al cerrar iteraciones. Son las invocaciones explícitas; las que se activan por su descripción no quedan contadas.
- Se puede comprobar hoy en [.claude/rules/](../.claude/rules/) y [.claude/skills/](../.claude/skills/), con sus propios archivos versionados.

## Intervención 3 · Implementación: motor de transacciones de la capa de datos (IMP-04)

**Etapa:** construcción de la base compartida (ola 1), con requisitos, arquitectura y plan ya aprobados. Sesión `522ab9fd`, commit `5fc2fa5`.

**Prompt (real).**

> implementar siguiente iteración

El prompt es corto porque el método estaba fijado en los documentos: `CLAUDE.md` indica una funcionalidad por vez, con la definición de terminado de [05 §1](05-plan-de-implementacion.md), y la fila IMP-04 del plan dice qué construir. Antes de escribir código, la IA leyó las secciones de [02](02-arquitectura.md) y [03](03-modelo-de-datos.md) que cita esa fila.

**Propuesta obtenida.**
- Una interfaz `StorageAdapter` con dos implementaciones: `LocalStorageAdapter` (el único archivo que usa `localStorage`, que convierte la cuota llena en `storage_full`) y `MemoryAdapter` para las pruebas, con capacidad configurable.
- `schema.ts` con las claves `adopt.db` y `adopt.photos` y la validación de la estructura: trata como dañado el JSON ilegible, un `schemaVersion` desconocido, una colección ausente, un registro sin campos de control o ids repetidos.
- `transact` en `store.ts`, según [02 §6.3](02-arquitectura.md): trabaja sobre una copia, no escribe nada si la operación lanza un error de dominio, detecta con `rev` que otro escribió entre medias (`version_conflict`) y guarda todo en una sola escritura. Para operaciones sobre las dos claves (`transactAll`) repone `adopt.db` si las fotos no caben.
- La propuesta declara que **no supone** bloqueos ni transacciones reales de LocalStorage (TEC-06).

**Decisión del equipo.**
- Se aceptó el diseño y se pidió dejarlo en `main` («haz commit directo al main»), con la IA sin hacer commit por su cuenta.
- La elección de LocalStorage con SessionStorage por pestaña y control de versión venía de la especificación técnica del usuario (intervención 1). La IA aportó la forma de la transacción.
- No se añadió IndexedDB: la medición de cuota de IMP-08 mostró que con los datos de la semilla caben unas 25 mascotas con fotos ([05, riesgo RIE-01](05-plan-de-implementacion.md)).
- IMP-02 e IMP-03 se habían commiteado juntas en un solo commit, aunque el plan prevé uno por iteración. La IA lo avisó al informar.

**Verificación.**
- La IA ejecutó `typecheck`, `lint` y `npm test` y los tres pasaron (69 pruebas en ese momento). Avisó de que no hubo comprobación manual en el navegador, porque todavía no había interfaz.
- Hoy [src/data/persistence.test.ts](../src/data/persistence.test.ts) tiene 24 pruebas: versión obsoleta rechazada sin escribir, una sola escritura por operación, nada escrito si la operación falla, `version_conflict` si otro escritor cambió la clave, cuota llena que conserva los datos (RNF-033) y reposición de `adopt.db` si las fotos no caben.
- `npm run lint` impide usar el almacenamiento fuera de su capa.
- De punta a punta, en dos pestañas reales: CA-005, CA-006 y CA-017 en [e2e/](../e2e/).

## Intervención 4 · Modernización de la interfaz inspirada en apps Android e iOS (Fase 1)

**Etapa:** después de completar IMP-01 a IMP-20, con la aplicación ya funcional. Sesión `5acb36cf`, commit `df440be`. Es la primera de las fases de interfaz; le siguieron el movimiento (VD-21), la navegación avanzada (VD-22) y la fase táctil y responsive (VD-23).

**Prompt (resumen del mensaje real, que se pegó entero).** «FASE 1 — Modernización visual de la aplicación existente con Impeccable». Su objetivo decía:

> Modernizar la interfaz visual de la aplicación existente, buscando una experiencia elegante, sofisticada, moderna y de alta calidad, inspirada en los estándares visuales de las aplicaciones Android e iOS contemporáneas.

Lo acotaba así:
- **Se permite** rediseñar botones, formularios, tarjetas, diálogos, listados y navegación (formas, radios, sombras, estados), y definir tokens de diseño.
- **No se permite** cambiar la organización de las pantallas, la navegación, las rutas, la lógica de negocio ni las validaciones, ni eliminar funciones, ni instalar dependencias.
- Debía usar la skill Impeccable (`critique`, `colorize`, `polish`, `audit`) y respetar `prefers-reduced-motion`.
- **Trabajo en dos etapas, con aprobación entre ellas:** primero diagnóstico y propuesta, sin modificar archivos; después implementación, con informe final.

Una primera pasada con un prompt parecido, sin Impeccable (sesiones `0de203ee` y `600ba98b`), dio el commit `5afd2f8`. Esta segunda pasada es la que llegó más lejos y dejó las decisiones registradas en la documentación.

**Propuesta obtenida (Etapa A, sin tocar archivos).**
- Un diagnóstico con dos evaluaciones independientes: una revisión de diseño con capturas de la aplicación y un detector automático de problemas. Puntuación de heurísticas: 27 de 40.
- Hallazgos F1 a F19: jerarquía plana en las páginas de gestión, doble contorno en las tarjetas, el selector segmentado copiado en tres sitios, y el lime usado a la vez para «dónde estoy» y «qué elegí».
- Una dirección visual, «Plum editorial, lime con intención», y un plan de implementación en cinco pasos, con los tokens y los archivos afectados.
- Dos avisos de alcance: la IA no incluyó la barra pegajosa de «Publicar» en móvil ni el cambio de textos, porque cambian la organización de la pantalla o la copia.

**Decisión del equipo.** La Etapa B no empezó hasta responder tres preguntas:
- Dirección visual: «Aprobar completa».
- «Aceptada» pasa de lime a verde y se actualiza antes la decisión en la documentación: «Sí, a verde».
- Formulario de publicar: «Solo paneles», sin barra pegajosa en móvil.

La IA registró la decisión en [04-prototipado-visual.md](04-prototipado-visual.md) antes de tocar código, como pide la regla del proyecto: **VD-19** (lime solo para acción, página actual y novedad; selección en plum; «Aceptada» en verde) y **VD-20** (tokens, sombras y movimiento). Estas dos acotaron VD-02 y VD-18, que habían definido el lime como acento general.

**Verificación.**
- Cambió 1 archivo de pruebas y 20 componentes (`src/components/`) más 13 pantallas; el único archivo nuevo fue `surfaces.ts`, con las clases compartidas de tarjeta y selector segmentado.
- Pasaron el lint de `src`, los tipos y 461 pruebas unitarias. La prueba de contraste ([contrast.test.ts](../src/contrast.test.ts)) se actualizó con los pares nuevos y pasó.
- El detector automático dio 0 hallazgos. La IA tomó capturas con Playwright a 390 y 1280 px.
- Avisó de lo que no verificó en pantalla: favoritos (capturó pero no abrió la imagen), detalle de mascota, solicitudes recibidas, diálogos y errores de formulario; esos se juzgaron por el código y las pruebas.
- Dejó pendientes y sin aplicar: el lint de la raíz fallaba por los scripts de la propia skill (en `.agents/` y `.claude/skills/impeccable/`), y quedó sin tocar el texto «Solicitudes» frente a «Ver solicitudes».
- El resultado se puede ver en el commit `df440be`; la comprobación de teclado y de responsive posterior está en [e2e/keyboard.spec.ts](../e2e/keyboard.spec.ts) y [e2e/responsive-matrix.spec.ts](../e2e/responsive-matrix.spec.ts).

## Intervención 5 · Verificación: revisión de cumplimiento y accesibilidad

**Etapa:** cierre del proyecto, con las iteraciones IMP-01 a IMP-20 y las fases VD-22 y VD-23 ya hechas.

**Prompt (mensaje real de la sesión)**

> puedes revisar si: el proyecto cumple con esto? HTML5 semántico: la estructura utiliza elementos semánticos, una jerarquía coherente de encabezados y etiquetas asociadas a los campos de formulario. CSS3 y diseño responsive: la interfaz se adapta a celular y escritorio, con consistencia en tipografía, colores, espaciado y componentes. JavaScript y funcionamiento: el flujo principal funciona de principio a fin, presenta datos dinámicos y responde correctamente a las acciones del usuario. Se verifica un caso exitoso y un caso límite o de entrada inválida. UX/UI y accesibilidad: el recorrido principal puede completarse con teclado. Se comprueban el foco visible, el contraste y los mensajes de error, confirmación o ausencia de resultados. Desarrollo asistido por IA: se documentan dos intervenciones en etapas distintas, con el prompt, la propuesta obtenida, la decisión del equipo y la verificación del resultado.

**Propuesta obtenida.** Una revisión estática del código, la documentación y las pruebas, con veredicto por criterio. Cumplían HTML semántico, CSS responsive y contraste. Detectó cuatro huecos: no había prueba del recorrido solo con teclado, el README decía «IMP-01», faltaba dejar a la vista un caso exitoso y uno inválido, y no había intervenciones con IA documentadas. Propuso cuatro acciones para cerrarlos.

**Decisión del equipo.** Se pidió resolver las cuatro, en este orden: prueba de teclado y actualización del README, luego los casos de verificación, luego este documento. Quedó fuera de la propuesta cualquier cambio de funcionalidad: solo pruebas, documentación y README.

**Verificación.**
- La prueba nueva [e2e/keyboard.spec.ts](../e2e/keyboard.spec.ts) falló en su primera ejecución, porque la pantalla de acceso no tiene enlace de salto; se movió esa comprobación a la página de la mascota, que sí lo tiene, y pasó (2 de 2).
- La prueba del registro inválido en [e2e/sessions.spec.ts](../e2e/sessions.spec.ts) falló una vez por una comprobación mal planteada (el título cambia con el formulario abierto), se corrigió y pasó. Con `keyboard.spec.ts`, las 7 pruebas de esos dos archivos pasan.
- Los casos manuales quedaron en [08-casos-de-verificacion.md](08-casos-de-verificacion.md).
- `npm run lint` tenía 2 errores previos en `entrega/scripts/` (`URL` sin declarar), ajenos a este cambio. Se resolvieron después excluyendo `entrega/` del lint (no es código del proyecto y no se versiona); ahora `npm run lint` pasa sin errores.
