# 00 — Índice de documentación

Punto de entrada para encontrar información sin leer todo `docs/`. Para personas y para Claude Code: **leer este índice, localizar el documento que toca y abrir solo esa sección** (con `grep -n "RF-014" docs/requirements/05-*.md` y una lectura por rango de líneas).

## 1. Fuente oficial y precedencia

Si dos documentos se contradicen, gana el de la fila de arriba. Nunca se resuelve en el código: se detiene el trabajo, se corrige el documento y se avisa al usuario.

| Orden | Documento | Manda sobre |
|---|---|---|
| 1 | [requirements/13-open-questions.md](requirements/13-open-questions.md) | Decisiones confirmadas (D-01 a D-41); el propio documento lo declara fuente de verdad |
| 2 | [02-arquitectura.md](02-arquitectura.md) y [03-modelo-de-datos.md](03-modelo-de-datos.md) | Cómo se construye: pila, capas, almacenamiento, entidades, invariantes |
| 3 | [requirements/05](requirements/05-functional-requirements.md) a [09](requirements/09-acceptance-criteria.md) | Qué se construye: RF, RNF, RN, HU, CA |
| 4 | [01-vision-y-alcance.md](01-vision-y-alcance.md) y [requirements/02-scope.md](requirements/02-scope.md) | Alcance y exclusiones |
| 5 | [04-prototipado-visual.md](04-prototipado-visual.md) | Identidad visual, wireframes y componentes (v0.1, propuesta pendiente de confirmación) |
| 6 | [05-plan-de-implementacion.md](05-plan-de-implementacion.md) | Orden de construcción (IMP-01 a IMP-20) y definición de terminado |

## 2. Mapa de documentos

| Documento | Contiene | Léelo cuando |
|---|---|---|
| [01-vision-y-alcance](01-vision-y-alcance.md) | Problema, objetivos, alcance funcional por vista | Necesitas el panorama o dudas si algo está en alcance |
| [02-arquitectura](02-arquitectura.md) | AD-01 a AD-16, capas, estructura de archivos (§4), almacenamiento (§5), datos (§6), búsqueda (§8), protección del contacto (§9), componentes (§10), flujos (§11), orden por olas (§12) | Vas a crear o mover código, o decidir dónde va algo |
| [03-modelo-de-datos](03-modelo-de-datos.md) | JSON exacto por entidad (§4), invariantes INV-01 a INV-17 (§6), semilla (§9) | Tocas tipos, validadores, repositorios o datos |
| [04-prototipado-visual](04-prototipado-visual.md) | Paleta y tokens (§3), tipografía (§4), Cover Flow (§5), navegación (§8), wireframes (§9), componentes (§10), UX (§11) | Construyes o revisas interfaz |
| [05-plan-de-implementacion](05-plan-de-implementacion.md) | Método (§1), tabla de iteraciones (§2.1), pruebas (§3), auditoría (§4), despliegue (§5) | Vas a empezar, pedir o cerrar una iteración |
| [06-navegacion-avanzada](06-navegacion-avanzada.md) | Fase 3 (propuesta): auditoría de transiciones, problemas, tecnología por caso, criterios NAV-xx y plan por grupos | Vas a tocar transiciones, View Transitions, indicadores o la navegación animada |
| [07-experiencia-tactil-responsive](07-experiencia-tactil-responsive.md) | Fase 4 (implementada, VD-23): auditoría táctil y responsive, gestos, barra inferior, evaluación PWA, criterios TCH-xx y plan por grupos | Vas a tocar gestos, navegación móvil, paneles, tamaños de pantalla o PWA |
| [08-casos-de-verificacion](08-casos-de-verificacion.md) | Un caso exitoso y uno de entrada inválida con pasos manuales, resultado esperado y prueba que los cubre | Necesitas repetir o mostrar la verificación a mano |
| [09-intervenciones-ia](09-intervenciones-ia.md) | Cinco intervenciones con IA (requisitos, reglas y skills, implementación, modernización de la interfaz y verificación): prompt, propuesta, decisión y verificación | Necesitas mostrar cómo se usó la IA o documentar otra intervención |
| [requirements/00 a 03](requirements/00-business-overview.md) | Visión de negocio, contexto, alcance, actores | Necesitas el porqué de negocio o quién hace qué |
| [requirements/04](requirements/04-business-processes.md) | Procesos PR-xx con pasos y excepciones | Necesitas el flujo completo de una funcionalidad |
| [requirements/05](requirements/05-functional-requirements.md) | RF-001 a RF-023 | Siempre que implementes o verifiques una funcionalidad |
| [requirements/06](requirements/06-non-functional-requirements.md) | RNF: rendimiento, accesibilidad, seguridad, compatibilidad | Hay una restricción de calidad |
| [requirements/07](requirements/07-business-rules.md) | RN-001 a RN-022 | Hay una validación o regla de dominio |
| [requirements/08](requirements/08-user-stories.md) | HU con criterios | Parte de una historia de usuario |
| [requirements/09](requirements/09-acceptance-criteria.md) | CA-001 a CA-022 (escenarios de punta a punta) | Defines o ejecutas pruebas |
| [requirements/10](requirements/10-conceptual-data-model.md) | Entidades conceptuales ENT y condiciones IC | Solo para el porqué de un campo; el JSON real está en 03 |
| [requirements/11, 12](requirements/11-integrations-and-dependencies.md) | Integraciones (INT), dependencias (DEP), supuestos (SUP), restricciones (TEC), riesgos (RIE) | Evalúas librerías, riesgos o supuestos |
| [requirements/13](requirements/13-open-questions.md) | Decisiones D-xx, hipótesis H-xx, preguntas abiertas PA-xx | Dudas si algo ya está decidido |
| [requirements/14, 15](requirements/14-requirements-traceability.md) | Trazabilidad y MVP/hoja de ruta | Auditas cobertura o priorizas |

## 3. Dónde se define cada identificador

| Prefijo | Documento | Prefijo | Documento |
|---|---|---|---|
| RF | requirements/05 | AD | 02 (§2 y §12.3) |
| RNF | requirements/06 | MD, INV | 03 |
| RN | requirements/07 | VD | 04 |
| HU | requirements/08 | IMP | 05 (§2.1) |
| CA | requirements/09 | D, PA, H | requirements/13 |
| PR, PC | requirements/04 y 05 §1 | INT, DEP | requirements/11 |
| ENT, IC | requirements/10 (el JSON, en 03 §4) | TEC, SUP, RES, RIE | requirements/12 |
| OBJ, NEC | requirements/00 y 14 | POST, EXC | requirements/02 |

## 4. Qué leer según la tarea

Leer **solo** lo de la fila, y ampliar únicamente si aparece una dependencia.

| Tarea | Lectura mínima |
|---|---|
| Implementar una iteración | Fila IMP en 05 §2.1 → RF y RN citados → entidad en 03 §4 y sección de 02 citada → CA en 09 |
| Implementar una historia | HU en 08 → RF/RN que cita → CA asociados |
| Crear un componente | 02 §10.3 y §9 (protección del contacto) → 04 §10 → componentes ya existentes en `src/components/` |
| Construir o revisar una pantalla | Wireframe en 04 §9 → RF de la pantalla → 04 §3 a §7 y §11.6 (estados) |
| Cambiar datos o tipos | 03 §4 y §6 → 02 §6 |
| Escribir pruebas | CA en 09 → 05 §3 → RN/INV involucrados |
| Auditar cumplimiento | 14 → RF/RN/CA del alcance revisado |
| Dudar si algo está en alcance | Reglas de alcance de `.claude/rules/alcance-y-decisiones.md` → D en 13 → 02 de requirements |

## 5. Dependencias entre documentos

```
13 decisiones ─► 05 RF ─► 07 RN ─► 08 HU ─► 09 CA
       │            └──► 04 procesos
       ▼
02 arquitectura ─► 03 modelo de datos ─► 05 plan (IMP) ─► código y pruebas
04 prototipado ───────────────────────────► interfaz
```

## 6. Estado y huecos conocidos

Detectados al construir el sistema de reglas y skills. Resolverlos corresponde a quien mantiene la documentación; aquí solo se registran.

- **Versiones heterogéneas:** 02 y 03 están «aprobados» (v0.2); 04 es v0.1 «pendiente de confirmación» (VD-01 a VD-20 sin confirmar); la mayoría de `requirements/` sigue en «borrador» con versiones de 0.1 a 0.4.
- **Preguntas abiertas:** PA-02, PA-04, PA-06, PA-11 y PA-12 (13 §4). Ninguna bloquea el inicio; PA-11 (datos de ejemplo) afecta a IMP-05.
- **Redundancia:** las exclusiones de alcance se repiten en 01, requirements/02, `CLAUDE.md` y las reglas; los criterios de aceptación aparecen en 05, 08 y 09; la trazabilidad, en 14 y 05 §7. En esos casos la fuente es 13 → 05/07/09 → 02, y las demás son resúmenes.
- **Numeración repetida:** `docs/04-prototipado-visual.md` y `requirements/04-business-processes.md` comparten número; igual `docs/00-indice.md` y `requirements/00-business-overview.md`. Citar siempre con la ruta.
- **Código:** IMP-01 creó el proyecto; los comandos están en `CLAUDE.md`.

## 7. Mantenimiento

Al añadir, renombrar o dividir un documento: actualizar este índice (secciones 2 a 4) y los enlaces de `CLAUDE.md` en el mismo cambio. No copiar aquí contenido de otros documentos: solo apuntar a él.
