# 04 — Procesos de negocio

| Campo | Valor |
|---|---|
| Versión | 0.1 (borrador) |
| Relacionado con | [03](03-stakeholders-and-actors.md) · [05](05-functional-requirements.md) · [07](07-business-rules.md) |

## 1. Mapa de procesos

| ID | Proceso | Actor principal | Dispara |
|---|---|---|---|
| PR-01 | Acceso (elegir o registrar usuario) | Usuario | Abrir una pestaña nueva sin sesión |
| PR-02 | Publicar mascota | Responsable | Decisión de ofrecer una mascota |
| PR-03 | Gestionar mascota | Responsable | Cambio en la mascota o en su situación |
| PR-04 | Explorar y filtrar | Interesado | Deseo de buscar una mascota |
| PR-05 | Marcar favoritos | Interesado | Interés en una mascota |
| PR-06 | Solicitar adopción | Interesado | Decisión de adoptar una mascota |
| PR-07 | Resolver solicitud | Responsable | Llegada de una solicitud |
| PR-08 | Consultar mis solicitudes | Interesado | Necesidad de ver el estado o el contacto |
| PR-09 | Sincronizar sesiones | Sistema | Cualquier cambio de datos |
| PR-10 | Restaurar datos de demostración | Usuario | Necesidad de volver al estado inicial |

Dependencias principales: PR-01 es previo a todos; PR-02 alimenta PR-04; PR-06 requiere PR-02 y alimenta PR-07; PR-07 y PR-03 pueden cerrar solicitudes; PR-09 acompaña a todos los que modifican datos.

## 2. Estados de la solicitud

```mermaid
stateDiagram-v2
    [*] --> Pendiente: Quiero adoptar
    Pendiente --> Aceptada: Dar en adopción
    Pendiente --> Rechazada: Rechazar
    Pendiente --> Rechazada: Cierre automático (sistema)
    Aceptada --> [*]
    Rechazada --> [*]
```

Los estados Aceptada y Rechazada son finales (D-20, D-21). El cierre automático ocurre cuando otra solicitud de la misma mascota se acepta (D-19) o cuando el responsable marca la mascota como no disponible sin aceptar a nadie (D-22). Se registra con un motivo del sistema: «Mascota ya dada en adopción» o «Mascota ya no disponible».

## 3. Detalle de procesos

### PR-01 — Acceso

| Elemento | Detalle |
|---|---|
| Entrada | Pestaña nueva sin sesión. |
| Flujo principal | 1) Se muestra la pantalla de acceso. 2) El usuario elige un usuario de ejemplo. 3) Se abre su sesión en esa pestaña. |
| Flujo alternativo | Registrarse: ingresa nombre y un medio de contacto (teléfono o correo); se crea el usuario y se abre su sesión. |
| Excepciones | Datos mínimos incompletos: no se crea. Recarga de la pestaña: se conserva la sesión. Cerrar sesión: solo cierra esa pestaña. |
| Salida | Sesión activa de un usuario en la pestaña. |
| Reglas | RN-002, RN-003 |
| Requerimientos | RF-001, RF-002, RF-003 |

### PR-02 — Publicar mascota

| Elemento | Detalle |
|---|---|
| Entrada | Datos de la mascota: nombre, especie, etapa de vida, sexo, descripción breve, al menos una foto, zona, contacto del responsable; opcionales: tamaño, vacunación, esterilización, convivencia con niños y con otras mascotas. |
| Flujo principal | 1) El responsable abre el formulario. 2) Completa los campos. 3) Confirma. 4) La mascota queda **disponible** y visible de inmediato en las vistas públicas. |
| Excepciones | Campo obligatorio faltante o inválido; foto no admitida o sin espacio de almacenamiento. |
| Salida | Mascota publicada; las demás sesiones la ven sin recargar. |
| Reglas | RN-001, RN-014, RN-015, RN-021 |
| Requerimientos | RF-004, RF-020 |

### PR-03 — Gestionar mascota

| Elemento | Detalle |
|---|---|
| Entrada | Una mascota propia. |
| Flujo principal | 1) El responsable abre «Mis mascotas». 2) Edita datos o cambia la disponibilidad. 3) Guarda. |
| Flujos alternativos | Marcar no disponible: se cierran las solicitudes pendientes (D-22). Volver a disponible: la mascota reaparece en las vistas públicas. |
| Excepciones | La mascota cambió en otra sesión (conflicto de versión, RN-018); no hay eliminación (RN-013). |
| Salida | Mascota actualizada y vistas sincronizadas. |
| Reglas | RN-005, RN-010, RN-012, RN-013, RN-018 |
| Requerimientos | RF-005, RF-006, RF-007, RF-018, RF-023 |

### PR-04 — Explorar y filtrar

| Elemento | Detalle |
|---|---|
| Entrada | Filtros opcionales: especie, etapa de vida, zona. |
| Flujo principal | 1) El interesado elige una vista: catálogo, exploración tipo "swipe" o mapa. 2) Aplica filtros, que valen para las tres vistas. 3) Abre el perfil de una mascota. 4) Puede marcar «Me gusta» desde cualquier vista y pedir «Quiero adoptar» desde el perfil o la exploración. |
| Flujos alternativos | En la exploración, «Pasar» descarta la mascota por esa sesión (RN-017). |
| Excepciones | Sin resultados: mensaje y opción de limpiar filtros. Una mascota deja de estar disponible mientras se ve (RN-005). |
| Orden | De la más reciente a la más antigua. |
| Salida | Mascotas disponibles y ajenas, visibles. |
| Reglas | RN-005, RN-014, RN-017, RN-022 |
| Requerimientos | RF-008, RF-009, RF-010, RF-011, RF-012 |

### PR-05 — Marcar favoritos

| Elemento | Detalle |
|---|---|
| Flujo principal | El interesado marca o desmarca «Me gusta» sobre una mascota; consulta su lista de favoritos. |
| Excepciones | Mascota favorita que ya no está disponible: sigue en la lista, marcada «ya no disponible» (D-13). |
| Reglas | RN-016 |
| Requerimientos | RF-013 |

### PR-06 — Solicitar adopción

| Elemento | Detalle |
|---|---|
| Entrada | Una mascota disponible y ajena; nombre y medio de contacto del interesado (tomados de su sesión), mensaje opcional. |
| Flujo principal | 1) El interesado pulsa «Quiero adoptar». 2) Confirma o completa el mensaje. 3) Se crea la solicitud **Pendiente**. 4) El responsable recibe un aviso interno. |
| Excepciones | Mascota propia (RN-004). Mascota no disponible (RN-011). Ya existe una solicitud suya sobre esa mascota, incluso rechazada (RN-007). |
| Salida | Solicitud Pendiente visible para ambos. El interesado **no** ve aún el contacto. |
| Reglas | RN-004, RN-006, RN-007, RN-008, RN-011 |
| Requerimientos | RF-014, RF-015 |

### PR-07 — Resolver solicitud

| Elemento | Detalle |
|---|---|
| Entrada | Solicitud Pendiente. |
| Flujo principal | 1) El responsable abre «Solicitudes recibidas». 2) Ve nombre, contacto y mensaje del interesado. 3) Elige «Dar en adopción» o «Rechazar». |
| Si acepta | La solicitud pasa a Aceptada; la mascota pasa a no disponible; las demás pendientes pasan a Rechazada con motivo del sistema; el interesado aceptado ve el contacto (RN-006, RN-009). |
| Si rechaza | La solicitud pasa a Rechazada. La mascota sigue disponible. El interesado no puede volver a solicitar (RN-007). |
| Excepciones | La solicitud ya no está pendiente por un cambio concurrente (RN-022). |
| Requerimientos | RF-016, RF-017, RF-018 |

### PR-08 — Consultar mis solicitudes

| Elemento | Detalle |
|---|---|
| Flujo principal | El interesado abre «Mis solicitudes» y ve cada solicitud con su estado. Si fue aceptada, ve el contacto del responsable. |
| Si fue rechazada por cierre automático | Ve el motivo del sistema. |
| Reglas | RN-006, RN-008 |
| Requerimientos | RF-019 |

### PR-09 — Sincronizar sesiones

| Elemento | Detalle |
|---|---|
| Disparador | Cualquier operación que modifique datos. |
| Comportamiento | El cambio se conserva, se refleja en la sesión que lo hizo y llega a las demás sesiones abiertas sin recargar, en menos de 1 s (D-16). |
| Conflictos | Edición simultánea de un mismo registro: no se sobrescribe en silencio (RN-018). |
| Requerimientos | RF-020, RF-021, RF-023 |

### PR-10 — Restaurar datos de demostración

| Elemento | Detalle |
|---|---|
| Flujo principal | 1) Un usuario elige restaurar. 2) El sistema pide confirmación explícita, advirtiendo que afecta a todas las sesiones. 3) Se vuelven a cargar los datos iniciales. 4) Las sesiones abiertas se actualizan. |
| Excepciones | Si se cancela la confirmación, no cambia nada. Si el usuario de una sesión ya no existe tras la restauración, esa sesión vuelve a la pantalla de acceso (ver D-32). |
| Reglas | RN-019, RN-020 |
| Requerimientos | RF-022 |

## 4. Catálogo de identificadores previstos

Los siguientes documentos desarrollarán estos identificadores.

**Requerimientos funcionales**

| ID | Nombre |
|---|---|
| RF-001 | Iniciar sesión simulada |
| RF-002 | Registrar usuario con datos mínimos |
| RF-003 | Mantener y cerrar la sesión por pestaña |
| RF-004 | Publicar mascota |
| RF-005 | Editar mascota |
| RF-006 | Gestionar disponibilidad |
| RF-007 | Listar «Mis mascotas» |
| RF-008 | Catálogo de tarjetas |
| RF-009 | Perfil detallado de la mascota |
| RF-010 | Exploración tipo "swipe" |
| RF-011 | Mapa interactivo |
| RF-012 | Búsqueda y filtros |
| RF-013 | Favoritos |
| RF-014 | Solicitar adopción |
| RF-015 | Aviso interno de solicitudes nuevas |
| RF-016 | Ver solicitudes recibidas |
| RF-017 | Resolver solicitud |
| RF-018 | Cierre automático de solicitudes pendientes |
| RF-019 | Mis solicitudes y acceso al contacto |
| RF-020 | Sincronización entre sesiones |
| RF-021 | Datos iniciales y persistencia |
| RF-022 | Restaurar datos de demostración |
| RF-023 | Control de modificaciones concurrentes |

**Reglas de negocio**

| ID | Regla |
|---|---|
| RN-001 | Especies permitidas: perro y gato |
| RN-002 | Sesión simulada, sin contraseña, independiente por pestaña |
| RN-003 | El usuario no tiene tipo fijo; el rol surge de la situación |
| RN-004 | No se puede solicitar la propia mascota |
| RN-005 | Las vistas públicas muestran solo mascotas disponibles |
| RN-006 | El contacto del responsable solo es visible para el interesado con solicitud aceptada |
| RN-007 | Una sola solicitud por usuario y mascota; tras un rechazo no se puede repetir |
| RN-008 | Estados y transiciones de la solicitud |
| RN-009 | Al aceptar, la mascota pasa a no disponible y se cierran las demás pendientes |
| RN-010 | Marcar no disponible cierra las pendientes |
| RN-011 | Solo se solicita una mascota disponible |
| RN-012 | Solo el responsable modifica su mascota y resuelve sus solicitudes |
| RN-013 | Las publicaciones no se eliminan |
| RN-014 | La ubicación es una zona de Cochabamba; el mapa es aproximado |
| RN-015 | Campos obligatorios de la publicación |
| RN-016 | Los favoritos son privados; los no disponibles siguen visibles, marcados |
| RN-017 | «Pasar» oculta la mascota durante esa sesión |
| RN-018 | Control de versión: no se sobrescribe en silencio un registro modificado por otra sesión |
| RN-019 | Restaurar datos exige confirmación y afecta a todas las sesiones |
| RN-020 | Los datos iniciales no sobrescriben los datos persistidos |
| RN-021 | Una mascota recién publicada queda disponible y visible sin revisión previa |
| RN-022 | Una acción sobre un registro cuyo estado cambió en otra sesión se rechaza con aviso |
