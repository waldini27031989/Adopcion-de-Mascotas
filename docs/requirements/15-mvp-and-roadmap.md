# 15 — MVP y hoja de ruta

| Campo | Valor |
|---|---|
| Versión | 0.4 (borrador) |
| Relacionado con | [02](02-scope.md) · [05](05-functional-requirements.md) · [13](13-open-questions.md) |

## 1. Definición

| Término | Significado en este proyecto |
|---|---|
| **MVP** | Lo indispensable para ejecutar el caso práctico de adopción de punta a punta con dos sesiones (CA-001): los requerimientos **Must**. |
| **Entrega** | MVP más los requerimientos **Should**. Es lo que se presenta. Confirmado (D-39). |
| **Versión posterior** | Funcionalidades que no se hacen ahora (POST-01 a POST-05). |
| **Fuera de alcance** | Lo que no se implementará (EXC-01 a EXC-11). |

La prioridad responde a la necesidad del negocio y no a preferencias de tecnología.

## 2. Priorización MoSCoW

### Must Have (MVP)

| RF | Nombre |
|---|---|
| RF-001, RF-002, RF-003 | Acceso simulado y sesión por pestaña |
| RF-004, RF-005, RF-006, RF-007 | Publicar y gestionar mascotas |
| RF-008, RF-009, RF-012 | Catálogo, perfil y filtros |
| RF-014, RF-015, RF-016, RF-017, RF-018, RF-019 | Solicitud de adopción completa, con aviso interno |
| RF-020, RF-021, RF-023 | Sincronización, persistencia y control de concurrencia |

### Should Have (incluidos en la entrega)

| RF | Nombre | Por qué no es Must |
|---|---|---|
| RF-010 | Exploración tipo "swipe" | El caso práctico se completa con el catálogo; es una de las tres vistas pedidas en la visión. |
| RF-011 | Mapa interactivo | Idem; además depende de un servicio externo (INT-01). |
| RF-013 | Favoritos | No bloquea la adopción; mejora la exploración. |
| RF-022 | Restaurar datos de demostración | Facilita repetir la demostración. Se puede suplir limpiando el navegador. |

### Could Have (recomendaciones del analista, sin compromiso)

| ID | Idea | Valor |
|---|---|---|
| COULD-01 | Búsqueda por texto, por ejemplo por nombre. | Facilita encontrar una mascota concreta. |
| COULD-02 | Editar el perfil del usuario (nombre y contacto). | Corregir datos sin crear otro usuario. |
| COULD-03 | Elegir el orden del catálogo. | Más control al comparar. |

### Won't Have (por ahora)

POST-01 a POST-05 (administración, organizaciones, eliminar publicaciones, cancelar solicitudes, avisos externos) y las exclusiones EXC-01 a EXC-11 de [02](02-scope.md).

## 3. Hoja de ruta propuesta por olas

Es una **recomendación de secuencia** basada en dependencias funcionales ([11](11-integrations-and-dependencies.md)). No fija arquitectura ni plazos.

| Ola | Contenido | Requerimientos | Resultado verificable |
|---|---|---|---|
| 1 | Base compartida: datos iniciales, persistencia, sesión por pestaña y sincronización | RF-021, RF-020, RF-023, RF-001, RF-002, RF-003 | CA-013, CA-014, CA-015, CA-018, CA-021 |
| 2 | Publicar y gestionar | RF-004, RF-005, RF-006, RF-007 | CA-017, CA-019, CA-022 |
| 3 | Explorar | RF-008, RF-009, RF-012 | CA-009 (catálogo) |
| 4 | Solicitud de adopción completa | RF-014 a RF-019 | CA-001 a CA-008 |
| 5 | Vistas y funciones adicionales | RF-010, RF-011, RF-013, RF-022 | CA-009 (resto), CA-010, CA-011, CA-012, CA-016, CA-020 |
| 6 | Calidad y cierre | RNF por validar; repaso de CA-001 a CA-022 | Revisión con las métricas de [06](06-non-functional-requirements.md) |

**Hito de MVP:** al terminar la ola 4 se puede ejecutar CA-001.
**Hito de entrega:** al terminar la ola 6 se cumplen los criterios de éxito de [01](01-business-context.md).

La ola 1 es la base de las demás: sin datos compartidos, sesiones y sincronización no es posible demostrar el uso simultáneo (OBJ-05).

## 4. Criterios de salida

| Hito | Criterio |
|---|---|
| MVP | CA-001 a CA-008 pasan con dos pestañas. |
| Entrega | CA-001 a CA-022 pasan, y las métricas de RNF-006 y RNF-007 se miden y se registran. |

## 5. Riesgos del plan

Ver [12](12-assumptions-and-constraints.md): RIE-01 (fotos y capacidad), RIE-04 (concurrencia) y RIE-08 (alcance frente al tiempo). Si el tiempo apremia, el orden de sacrificio propuesto es: RF-022, RF-013, RF-011, RF-010, siempre después de asegurar los Must.
