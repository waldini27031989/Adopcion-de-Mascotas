# 07 — Reglas de negocio

| Campo | Valor |
|---|---|
| Versión | 0.2 (borrador) |
| Relacionado con | [04](04-business-processes.md) · [05](05-functional-requirements.md) · [08](08-user-stories.md) · [09](09-acceptance-criteria.md) |

Una regla de negocio describe una política que condiciona el comportamiento, independientemente de cómo se implemente. Las funcionalidades están en [05](05-functional-requirements.md).

## 1. Reglas de acceso e identidad

| ID | Nombre | Descripción | Condición de aplicación | Comportamiento esperado | Excepciones | RF relacionados |
|---|---|---|---|---|---|---|
| RN-002 | Sesión simulada por pestaña | La identidad es una sesión simulada, sin contraseña, y es independiente en cada pestaña. | Siempre que se use la plataforma. | Cada pestaña tiene su propio usuario; recargar conserva la sesión; cerrar sesión solo afecta a esa pestaña. Sin sesión no se accede a las vistas (no hay navegación anónima). | Ninguna. | RF-001, RF-002, RF-003 |
| RN-003 | Usuario sin tipo fijo | Un usuario puede publicar mascotas y también pedir adoptar. Su rol depende de la mascota. | Siempre. | Es responsable de sus mascotas e interesado en las ajenas. | Ninguna. | RF-001, RF-004, RF-014 |
| RN-012 | Solo el responsable decide sobre lo suyo | Solo el responsable puede editar su mascota, cambiar su disponibilidad y resolver sus solicitudes. | Siempre. | Las acciones de gestión no se ofrecen ni se aceptan a otros usuarios. | Solo el sistema cambia la disponibilidad al aceptar. | RF-005, RF-006, RF-007, RF-016, RF-017 |

## 2. Reglas de publicación y disponibilidad

| ID | Nombre | Descripción | Condición | Comportamiento esperado | Excepciones | RF |
|---|---|---|---|---|---|---|
| RN-001 | Especies permitidas | Solo se publican perros y gatos. | Al publicar o editar. | La especie es perro o gato; no hay otras opciones. | Ninguna. | RF-004, RF-005, RF-012 |
| RN-015 | Campos obligatorios | Una mascota requiere nombre, especie, etapa de vida, sexo, descripción, al menos una foto, zona y contacto (nombre y teléfono o correo). | Al publicar o editar. | Sin todos los obligatorios no se guarda. Los datos adicionales son opcionales. | Ninguna. | RF-004, RF-005 |
| RN-021 | Publicación inmediata | Una mascota recién publicada queda disponible y visible sin revisión previa. | Al publicar. | Disponible = verdadero; visible de inmediato. | Ninguna (sin moderación, POST-01). | RF-004 |
| RN-005 | Solo disponibles en las vistas públicas | Catálogo, exploración y mapa muestran únicamente mascotas disponibles y ajenas (D-28). | Al listar mascotas en las vistas públicas. | Las no disponibles y las propias no aparecen, pero se conservan. | Los favoritos y las solicitudes del usuario siguen mostrando la mascota, marcada «ya no disponible». | RF-006, RF-008, RF-010, RF-011, RF-013 |
| RN-013 | Las publicaciones no se eliminan | El responsable no puede eliminar una mascota; solo marcarla no disponible. | Siempre. | No existe acción de eliminar para el responsable. | Solo la restauración de datos reemplaza el conjunto. | RF-006, RF-022 |
| RN-014 | Ubicación por zona, aproximada | La ubicación de una mascota es una zona (barrio) de una lista predefinida de Cochabamba y Tiquipaya (D-41), y el mapa usa un punto representativo de la zona. | Al publicar y al mostrar el mapa. | Nunca se solicita ni muestra una dirección o ubicación exacta. | Ninguna. | RF-004, RF-011, RF-012 |

## 3. Reglas de exploración y favoritos

| ID | Nombre | Descripción | Condición | Comportamiento esperado | Excepciones | RF |
|---|---|---|---|---|---|---|
| RN-016 | Favoritos privados | «Me gusta», favorito e interés son un solo concepto, personal del interesado. El responsable no los ve. | Al marcar un favorito. | Se guarda para el usuario. Si la mascota deja de estar disponible, sigue en la lista marcada «ya no disponible». | No se puede marcar como favorita una mascota propia. | RF-008, RF-010, RF-013 |
| RN-017 | «Pasar» dura la sesión | «Pasar» oculta una mascota de la exploración durante esa sesión de la pestaña. | Al pasar en la exploración. | No vuelve a aparecer mientras dure la sesión de la pestaña, también tras recargarla. No se guarda de forma permanente: una pestaña nueva empieza sin pasadas. | Ninguna. | RF-010 |

## 4. Reglas de la solicitud de adopción

| ID | Nombre | Descripción | Condición | Comportamiento esperado | Excepciones | RF |
|---|---|---|---|---|---|---|
| RN-004 | No solicitar la propia mascota | Una persona no puede pedir adoptar una mascota que publicó. | Al pulsar «Quiero adoptar». | La acción no se ofrece o se rechaza con un aviso. | Ninguna. | RF-009, RF-014 |
| RN-011 | Solo mascotas disponibles | Solo se puede solicitar una mascota disponible. | Al pedir adoptar. | Si dejó de estar disponible, incluso por un cambio simultáneo, se rechaza con el aviso «Esta mascota ya no está disponible» y la vista se actualiza. | Ninguna. | RF-014 |
| RN-007 | Una solicitud por usuario y mascota | Cada usuario tiene como máximo una solicitud por mascota. Tras un rechazo no puede volver a solicitar. | Al pedir adoptar. | Si ya existe una solicitud, en cualquier estado, se bloquea y se informa. | Reactivar la mascota o un cierre del sistema no reabren la solicitud (D-29). | RF-014 |
| RN-008 | Estados de la solicitud | La solicitud tiene tres estados: Pendiente, Aceptada y Rechazada. Solo el responsable resuelve una Pendiente; el sistema puede cerrarla como Rechazada. | Siempre. | Pendiente → Aceptada o Pendiente → Rechazada. Aceptada y Rechazada son finales. Un cierre del sistema guarda el motivo. | Cancelar es versión posterior (POST-04). | RF-014, RF-016, RF-017, RF-018, RF-019 |
| RN-009 | Aceptar entrega la mascota | Al aceptar una solicitud, la mascota pasa a no disponible y las demás solicitudes pendientes se cierran como Rechazadas. | Al aceptar. | Todo en un solo paso. El motivo de las cerradas es «Mascota ya dada en adopción». | Ninguna. | RF-017, RF-018 |
| RN-010 | No disponible cierra las pendientes | Si el responsable marca la mascota como no disponible sin aceptar a nadie, las solicitudes pendientes se cierran como Rechazadas. | Al marcar no disponible. | Motivo «Mascota ya no disponible». Se pide confirmación si hay pendientes. | Ninguna. | RF-006, RF-018 |
| RN-006 | Contacto protegido | El contacto del responsable lo ve únicamente el interesado cuya solicitud fue Aceptada (y el propio responsable). | Al mostrar datos de la mascota o de la solicitud. | En perfil, tarjeta, mapa y solicitudes Pendientes o Rechazadas no aparece. El responsable sí ve el contacto del interesado desde que llega la solicitud. | Ninguna. | RF-009, RF-014, RF-017, RF-019 |

## 5. Reglas de datos y concurrencia

| ID | Nombre | Descripción | Condición | Comportamiento esperado | Excepciones | RF |
|---|---|---|---|---|---|---|
| RN-018 | Control de versión | Un registro modificado por otra sesión desde que se abrió no se sobrescribe en silencio. | Al guardar un registro. | Se informa «Este registro fue modificado en otra sesión» y se ofrece cargar la versión actual. | Ninguna. | RF-005, RF-006, RF-023 |
| RN-022 | Acción sobre un estado desactualizado | Una acción que depende del estado de un registro (solicitar, aceptar, rechazar) se rechaza si el estado cambió en otra sesión. | Al ejecutar la acción. | Se informa del cambio y la vista se actualiza con el estado actual. | Ninguna. | RF-014, RF-017, RF-023 |
| RN-020 | Los datos iniciales no pisan los guardados | Los datos de ejemplo se cargan solo si no hay datos guardados. | Al abrir la plataforma. | Si hay datos guardados se usan. Los de ejemplo no los reemplazan. | Restaurar (RN-019). | RF-021, RF-022 |
| RN-019 | Restaurar exige confirmación | Restaurar los datos de demostración requiere confirmación explícita y afecta a todas las sesiones. | Al restaurar. | Se advierte la pérdida de cambios y se pide confirmar. Cancelar no cambia nada. | Ninguna. | RF-022 |

## 6. Control de calidad

| Criterio | Resultado |
|---|---|
| Cobertura | Las 22 reglas del catálogo de [04](04-business-processes.md) están definidas. |
| Duplicidades | RN-009 y RN-010 comparten el efecto de cierre, pero con disparadores distintos; se mantienen separadas por su motivo. |
| Contradicciones | Ninguna detectada. |
| Reglas ajustadas por decisiones de revisión | RN-005 (D-28), RN-007 (D-29). |
