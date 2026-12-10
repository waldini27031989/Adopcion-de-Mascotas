# 13 — Registro de decisiones y preguntas abiertas

| Campo | Valor |
|---|---|
| Versión | 0.4 (borrador) |
| Relacionado con | Todos los documentos de [docs/requirements/](00-business-overview.md) |

Este documento es la fuente de verdad de las decisiones. Si otro documento contradice una decisión confirmada aquí, prevalece este.

## 1. Estado general

| Concepto | Resultado |
|---|---|
| Decisiones confirmadas vigentes | 39 (D-01 a D-41, salvo D-02 y D-11 reemplazadas) |
| Decisiones reemplazadas | 2 (D-02, D-11) |
| Preguntas abiertas | 5 (PA-02, PA-04, PA-06, PA-11, PA-12) |
| Preguntas bloqueantes para empezar a construir | Ninguna |

## 2. Decisiones confirmadas

| ID | Decisión | Documentos |
|---|---|---|
| D-01 | La identificación es mínima, sin contraseña. Se materializa en la sesión simulada (D-24). | [03](03-stakeholders-and-actors.md), RN-002 |
| ~~D-02~~ | ~~El contacto del responsable se ve tras «Quiero adoptar».~~ **Reemplazada por D-17.** | — |
| D-03 | Administrador o moderador: fuera de alcance (POST-01). | [02](02-scope.md) |
| D-04 | Solo personas naturales como responsables (POST-02). | [02](02-scope.md), SUP-04 |
| D-05 | La edad es una etapa de vida: cachorro, joven, adulto o senior. | RF-004, RF-012 |
| D-06 | Una foto obligatoria como mínimo y sin límite máximo. | RF-004, RIE-01 |
| D-07 | Datos adicionales opcionales de la mascota. | RF-004, [10](10-conceptual-data-model.md) |
| D-08 | «Me gusta», favorito e interés son un solo concepto, privado del interesado. | RF-013, RN-016 |
| D-09 | Existe la acción «Pasar»; lo pasado no se repite en la sesión. | RF-010, RN-017 |
| D-10 | No hay solicitudes duplicadas sobre la misma mascota. | RN-007 |
| ~~D-11~~ | ~~La solicitud no tiene estados.~~ **Reemplazada por D-17.** | — |
| D-12 | Existe «Mis solicitudes» con estado de cada una. | RF-019 |
| D-13 | Un favorito no disponible sigue visible, marcado «ya no disponible». | RF-013 |
| D-14 | La plataforma opera solo en Cochabamba; el área incluye barrios de Tiquipaya (D-41). | RES-02 |
| D-15 | La ubicación del mapa es aproximada. | RN-014, RF-011 |
| D-16 | Calidad: móvil, tablet y escritorio; solo español; accesibilidad básica; filtros en menos de 2 s; sincronización en menos de 1 s (métricas por validar). | [06](06-non-functional-requirements.md) |
| D-17 | Flujo de solicitud con decisión del responsable: «Quiero adoptar» → aviso → «Dar en adopción» o «Rechazar» → el contacto se libera solo si se acepta. | RF-014, RF-017, RN-006, RN-008 |
| D-18 | El aviso al responsable es interno a la plataforma. | RF-015, EXC-06 |
| D-19 | Al aceptar, la mascota pasa a no disponible y las demás pendientes se cierran. | RF-017, RF-018, RN-009 |
| D-20 | Tras un rechazo no se puede volver a solicitar. | RN-007 |
| D-21 | Cancelar una solicitud: versión posterior (POST-04). | [02](02-scope.md) |
| D-22 | Marcar no disponible sin aceptar también cierra las pendientes. | RF-006, RN-010 |
| D-23 | Un usuario puede publicar y solicitar, pero no solicitar lo propio. | RN-003, RN-004 |
| D-24 | Acceso simulado: elegir un usuario de ejemplo o registrarse con datos mínimos, por pestaña. | RF-001, RF-002 |
| D-25 | Restaurar datos de demostración: cualquier usuario, con confirmación. | RF-022, RN-019 |
| D-26 | El contacto de la publicación se propone con el del perfil y se puede ajustar. | RF-004 |
| D-27 | No se registra un usuario con un contacto ya usado. | RF-002, IC-05 |
| D-28 | Las mascotas propias no aparecen en las vistas públicas. | RN-005 |
| D-29 | Las solicitudes cerradas no se reabren al reactivar la mascota, y esas personas no pueden volver a solicitar. | RN-007, IC-10 |
| D-30 | El interesado ve un indicador de solicitudes resueltas no vistas. | RF-019 |
| D-31 | La exploración excluye pasadas, favoritas y con solicitud del usuario. | RF-010 |
| D-32 | Si el usuario de una sesión ya no existe tras restaurar, la sesión vuelve al acceso con un aviso. | RF-003, RF-022 |
| D-33 | Los requerimientos no funcionales propuestos quedan aceptados. | [06](06-non-functional-requirements.md) |
| D-34 | Los cierres del sistema usan el estado Rechazada con un motivo («Mascota ya dada en adopción» o «Mascota ya no disponible»). No hay un cuarto estado. | RF-018, RN-008 |
| D-35 | No hay navegación anónima: toda pestaña necesita una sesión para acceder a las vistas funcionales (explorar, perfil, mapa, favoritos, publicar, solicitudes). La portada inicial (`#/`) es pública y solo muestra fotos de demostración, la leyenda de afinidad y el acceso a `#/acceso` (sin listar usuarios ni exponer datos del dominio). | RN-002, VD-24 |
| D-36 | Datos de ejemplo: unos 4 usuarios y 12 mascotas, con 2 no disponibles y algunas solicitudes y favoritos. | RF-021, [10](10-conceptual-data-model.md) |
| D-37 | Se aceptan como limitaciones de la demostración: la identidad sin contraseña (RIE-02) y los datos locales visibles (RIE-03). | [12](12-assumptions-and-constraints.md) |
| D-38 | La documentación se genera en `docs/requirements/` por tandas, y se actualizan la visión de alcance y CLAUDE.md. | [02](02-scope.md) |
| D-39 | La entrega incluye las funciones Must y Should (exploración tipo "swipe", mapa, favoritos y restaurar datos). | Cliente (resuelve PA-13) |
| D-40 | Fotos: JPEG, PNG o WebP; hasta 5 MB por archivo original; al subirlas se reducen a un lado mayor de 1280 px y se recomprimen para ocupar poco espacio. Sin límite de cantidad (D-06), pero se avisa al acercarse al límite del navegador y se rechaza la publicación con un mensaje claro si no hay espacio. | Analista, delegado por el cliente (resuelve PA-03) |
| D-41 | Las zonas son los barrios del archivo `barrios_cochabamba.json` (509 registros, unidos por municipio y nombre: 453 zonas de los municipios de Cochabamba y Tiquipaya). Sustituye la lista provisional de 8 zonas. El punto del mapa se calcula dentro del barrio. El cliente confirma que Tiquipaya forma parte del área de Cochabamba, por lo que se incluye. | Cliente (resuelve PA-01) |

## 3. Propuestas delegadas confirmadas

Definidas por el analista por delegación del cliente y mantenidas sin objeción.

| ID | Tema | Dónde quedó |
|---|---|---|
| P-01 | Gestión del responsable en «Mis mascotas», por su sesión activa. | RF-007, RF-016 |
| P-02 | Datos de la solicitud: interesado (nombre y contacto tomados de su perfil), mensaje opcional y fecha. | RF-014 |
| P-03 | Datos adicionales: tamaño, vacunación, esterilización y convivencia (con niños y con otras mascotas). | RF-004 |
| P-04 | El responsable edita todo y cambia la disponibilidad en ambos sentidos, pero no elimina. | RF-005, RF-006, RN-013 |
| P-05 | Campos obligatorios y descripción de hasta 500 caracteres. | RN-015 |
| P-06 | Filtros en las tres vistas, sin búsqueda por texto, orden de lo más reciente a lo más antiguo. | RF-012 |
| P-07 | Ubicación por zonas de Cochabamba. | RN-014, [10](10-conceptual-data-model.md) |
| P-08 | Criterios de evaluación y de éxito. | [01](01-business-context.md) |
| RN-p1 a RN-p5 | Concurrencia: solicitar contra un cambio de disponibilidad, vistas que se actualizan, conflicto de edición, no solicitar lo propio, sin tipo fijo de usuario. | RN-011, RN-005, RN-018, RN-004, RN-003 |

## 4. Hipótesis vigentes

| ID | Hipótesis | Estado |
|---|---|---|
| H-01 | Quien evalúa es un docente o jurado del diplomado. | Sin confirmar (PA-02). |
| H-02 | Cantidad de datos de ejemplo. | Confirmada como D-36. |
| H-04, H-06, H-07, H-08 | Contacto de la publicación, contacto único, mascotas propias y cola de exploración. | Confirmadas como D-26, D-27, D-28 y D-31. |

## 5. Preguntas abiertas

Ninguna impide empezar a construir. Cada una tiene un valor por defecto que se usa si no se responde.

| ID | Pregunta | Impacto | Valor por defecto |
|---|---|---|---|
| PA-02 | ¿Existe una rúbrica oficial de evaluación? | Puede añadir criterios de aceptación. | Se usan los criterios de P-08. |
| PA-04 | ¿Son adecuados los límites de texto (descripción de 500 caracteres, mensaje de solicitud de 300)? | RN-015, RF-014. | 500 y 300. |
| PA-06 | ¿Se aceptan las métricas por validar (tiempos, volumen de 200 mascotas, contraste, navegadores)? | [06](06-non-functional-requirements.md) | Las propuestas del documento 06. |
| PA-11 | ¿Qué nombres y características exactas tendrán los usuarios y mascotas de ejemplo? | Datos iniciales (RF-021). | Los define el equipo, con datos ficticios. |
| PA-12 | ¿Habrá conexión a internet en la demostración? | Mapa base (INT-01, SUP-02). | Se asume que sí. |

## 6. Preguntas resueltas

| ID | Resolución |
|---|---|
| PA-05 | D-32 |
| PA-07 | D-30 |
| PA-08 | D-27 |
| PA-09 | D-29 |
| PA-10 | D-28 |
| PA-01 | D-41 |
| PA-03 | D-40 |
| PA-13 | D-39 |

## 7. Funcionalidades para versión posterior

Registradas por decisión del cliente para una implementación futura:

| ID | Funcionalidad | Origen |
|---|---|---|
| POST-01 | Administrador y moderación de publicaciones. | D-03 |
| POST-02 | Refugios y organizaciones como responsables. | D-04 |
| POST-03 | Eliminación de publicaciones. | P-04 |
| POST-04 | Cancelación de solicitudes por el interesado. | D-21 |
| POST-05 | Avisos por canales externos. | D-18 |
