# 05 — Requerimientos funcionales

| Campo | Valor |
|---|---|
| Versión | 0.2 (borrador) |
| Relacionado con | [04](04-business-processes.md) · [06](06-non-functional-requirements.md) · [07](07-business-rules.md) · [08](08-user-stories.md) · [09](09-acceptance-criteria.md) · [10](10-conceptual-data-model.md) |

## 1. Convenciones

- **PC-01 (precondición común):** el usuario tiene una sesión activa en la pestaña. Se omite en cada requerimiento salvo en RF-001 y RF-002.
- **Prioridad (MoSCoW):** propuesta del analista, por confirmar. El detalle del MVP está en [15-mvp-and-roadmap.md](15-mvp-and-roadmap.md).
- Los mensajes al usuario van en español. Los textos exactos se definirán en el diseño de interfaz.
- Los comportamientos que nacieron como propuesta del analista llevan su identificador de decisión (D-26 a D-33), confirmado por el cliente; se listan en la sección 4.

## 2. Resumen

| ID | Nombre | Proceso | Actor | Prioridad |
|---|---|---|---|---|
| RF-001 | Iniciar sesión simulada | PR-01 | Usuario | Must |
| RF-002 | Registrar usuario con datos mínimos | PR-01 | Usuario | Must |
| RF-003 | Mantener y cerrar la sesión por pestaña | PR-01 | Usuario | Must |
| RF-004 | Publicar mascota | PR-02 | Responsable | Must |
| RF-005 | Editar mascota | PR-03 | Responsable | Must |
| RF-006 | Gestionar disponibilidad | PR-03 | Responsable | Must |
| RF-007 | Listar «Mis mascotas» | PR-03 | Responsable | Must |
| RF-008 | Catálogo de tarjetas | PR-04 | Interesado | Must |
| RF-009 | Perfil detallado de la mascota | PR-04 | Interesado | Must |
| RF-010 | Exploración tipo "swipe" | PR-04 | Interesado | Should |
| RF-011 | Mapa interactivo | PR-04 | Interesado | Should |
| RF-012 | Búsqueda y filtros | PR-04 | Interesado | Must |
| RF-013 | Favoritos | PR-05 | Interesado | Should |
| RF-014 | Solicitar adopción | PR-06 | Interesado | Must |
| RF-015 | Aviso interno de solicitudes nuevas | PR-06 | Responsable, Sistema | Must |
| RF-016 | Ver solicitudes recibidas | PR-07 | Responsable | Must |
| RF-017 | Resolver solicitud | PR-07 | Responsable | Must |
| RF-018 | Cierre automático de solicitudes pendientes | PR-07, PR-03 | Sistema | Must |
| RF-019 | Mis solicitudes y acceso al contacto | PR-08 | Interesado | Must |
| RF-020 | Sincronización entre sesiones | PR-09 | Sistema | Must |
| RF-021 | Datos iniciales y persistencia | PR-09 | Sistema | Must |
| RF-022 | Restaurar datos de demostración | PR-10 | Usuario, Sistema | Should |
| RF-023 | Control de modificaciones concurrentes | PR-09 | Sistema | Must |

---

## 3. Especificación

### RF-001 — Iniciar sesión simulada

| Campo | Detalle |
|---|---|
| Descripción | Al abrir una pestaña sin sesión, la persona elige un usuario de ejemplo de una lista y entra con él, sin contraseña. |
| Justificación | NEC-06, OBJ-05. D-01, D-24. |
| Actor | ACT-01 Usuario |
| Precondiciones | La pestaña no tiene sesión. |
| Flujo principal | 1) Se muestra la pantalla de acceso con la lista de usuarios existentes. 2) La persona elige uno. 3) Se abre la sesión en esa pestaña. 4) Se muestra la vista principal. |
| Alternativos | Elegir «Registrarme» lleva a RF-002. |
| Excepciones | Si no hay usuarios, solo se ofrece el registro. Si los datos de sesión están dañados, se vuelve a la pantalla de acceso. |
| Postcondiciones | Sesión activa solo en esa pestaña; las demás pestañas no cambian. |
| Reglas | RN-002, RN-003 |
| Criterios de aceptación | Dado una pestaña sin sesión, cuando elijo el usuario «Ana», entonces veo que estoy conectado como Ana. Dado otra pestaña con la sesión de Luis, cuando abro Ana en la primera, entonces la segunda sigue como Luis. |

### RF-002 — Registrar usuario con datos mínimos

| Campo | Detalle |
|---|---|
| Descripción | Crear un usuario nuevo indicando nombre y un medio de contacto (teléfono o correo) y entrar con él. |
| Justificación | D-24. Permite a quien evalúa crear sus propias personas de prueba. |
| Actor | ACT-01 Usuario |
| Precondiciones | La pestaña no tiene sesión. |
| Flujo principal | 1) Elige «Registrarme». 2) Ingresa nombre y teléfono o correo. 3) Confirma. 4) Se crea el usuario y se abre su sesión. |
| Alternativos | Puede indicar teléfono, correo o ambos. |
| Excepciones | Nombre vacío; ningún medio de contacto; formato inválido de teléfono o correo; contacto ya usado por otro usuario (D-27): se informa y se sugiere elegirlo de la lista. |
| Postcondiciones | Usuario persistido y visible de inmediato en la pantalla de acceso de las demás pestañas. |
| Reglas | RN-002, RN-003 |
| Criterios de aceptación | Dado el formulario de registro, cuando dejo el nombre vacío, entonces se muestra el error y no se crea el usuario. Dado datos válidos, cuando confirmo, entonces entro con el usuario nuevo y otra pestaña lo lista sin recargar. |

### RF-003 — Mantener y cerrar la sesión por pestaña

| Campo | Detalle |
|---|---|
| Descripción | La sesión sobrevive a la recarga de la pestaña y se cierra de forma independiente en cada pestaña. |
| Justificación | OBJ-05. |
| Actor | ACT-01 Usuario |
| Precondiciones | PC-01. |
| Flujo principal | 1) La persona recarga la pestaña: sigue conectada con el mismo usuario. 2) Elige «Cerrar sesión»: vuelve a la pantalla de acceso. |
| Excepciones | Si el usuario de la sesión ya no existe (ver RF-022, D-32), la pestaña vuelve a la pantalla de acceso con un aviso. |
| Postcondiciones | Cerrar sesión no afecta a las demás pestañas. |
| Reglas | RN-002 |
| Criterios de aceptación | Dado dos pestañas con usuarios distintos, cuando cierro sesión en una, entonces la otra sigue conectada. Dado una sesión activa, cuando recargo, entonces sigo conectado. |

### RF-004 — Publicar mascota

| Campo | Detalle |
|---|---|
| Descripción | El responsable registra una mascota con un formulario sencillo. |
| Justificación | NEC-01, OBJ-02. |
| Actor | ACT-02 Responsable |
| Precondiciones | PC-01. |
| Datos obligatorios | Nombre; especie (perro o gato); etapa de vida (cachorro, joven, adulto, senior); sexo (macho o hembra); descripción breve (máx. 500 caracteres, por validar); al menos una fotografía; zona de Cochabamba; contacto del responsable (nombre y teléfono o correo). |
| Datos opcionales | Tamaño (pequeño, mediano, grande); vacunación, esterilización, convivencia con niños y con otras mascotas (sí, no o no sabe). |
| Flujo principal | 1) El responsable abre el formulario. 2) Completa los datos; el contacto se propone con los datos de su perfil y puede ajustarlo (D-26). 3) Confirma. 4) La mascota se crea como **disponible**, con el usuario como responsable. |
| Excepciones | Campo obligatorio vacío o inválido; foto de formato no admitido o demasiado pesada (D-40); espacio de almacenamiento agotado. |
| Postcondiciones | Mascota visible de inmediato en las vistas públicas de las demás sesiones, sin revisión previa. |
| Reglas | RN-001, RN-012, RN-014, RN-015, RN-021 |
| Criterios de aceptación | Dado el formulario completo, cuando confirmo, entonces la mascota aparece en «Mis mascotas» como disponible y en el catálogo de otra sesión sin recargar. Dado que falta la foto, cuando confirmo, entonces se indica que se necesita al menos una. |

### RF-005 — Editar mascota

| Campo | Detalle |
|---|---|
| Descripción | El responsable modifica los datos de una mascota propia. |
| Justificación | NEC-05, P-04. |
| Actor | ACT-02 Responsable |
| Precondiciones | PC-01. La mascota es suya. |
| Flujo principal | 1) Abre la mascota desde «Mis mascotas». 2) Modifica datos o fotos (puede añadir, reordenar o quitar fotos; siempre queda al menos una). 3) Guarda. |
| Excepciones | Datos inválidos; la mascota fue modificada por otra sesión (RF-023). |
| Postcondiciones | Cambios visibles en todas las sesiones; se actualiza la versión de la mascota. |
| Reglas | RN-012, RN-015, RN-018 |
| Criterios de aceptación | Dado una mascota propia, cuando cambio su descripción y guardo, entonces otra sesión que la ve muestra la nueva descripción sin recargar. |

### RF-006 — Gestionar disponibilidad

| Campo | Detalle |
|---|---|
| Descripción | El responsable marca su mascota como no disponible o vuelve a marcarla como disponible. |
| Justificación | NEC-05, D-22. |
| Actor | ACT-02 Responsable |
| Precondiciones | PC-01. La mascota es suya. |
| Flujo principal | 1) Usa el control de disponibilidad en «Mis mascotas». 2) Si la marca no disponible y hay solicitudes pendientes, se le advierte cuántas se cerrarán y debe confirmar. 3) El estado cambia. |
| Alternativos | Volver a disponible: la mascota reaparece en las vistas públicas. Las solicitudes cerradas siguen cerradas (D-29). |
| Excepciones | La mascota cambió en otra sesión (RF-023). |
| Postcondiciones | La mascota deja de aparecer en las vistas públicas al pasar a no disponible, sin eliminarse. Se activa RF-018 si hay pendientes. |
| Reglas | RN-005, RN-010, RN-012, RN-013 |
| Criterios de aceptación | Dado una mascota con 2 solicitudes pendientes, cuando la marco no disponible y confirmo, entonces desaparece del catálogo y las 2 solicitudes pasan a Rechazada con motivo «Mascota ya no disponible». |

### RF-007 — Listar «Mis mascotas»

| Campo | Detalle |
|---|---|
| Descripción | Lista todas las mascotas del usuario (disponibles y no disponibles) con acceso a editar, cambiar disponibilidad y ver solicitudes. |
| Justificación | P-01. Es el punto de gestión del responsable. |
| Actor | ACT-02 Responsable |
| Flujo principal | 1) Abre «Mis mascotas». 2) Ve cada mascota con foto, nombre, estado y cantidad de solicitudes pendientes. 3) Entra a editar, cambiar disponibilidad o ver solicitudes. |
| Alternativos | Sin mascotas: mensaje y acceso a publicar. |
| Postcondiciones | La lista se actualiza en vivo (RF-020). Orden: más recientes primero. |
| Reglas | RN-012 |
| Criterios de aceptación | Dado un usuario con 3 mascotas, 1 no disponible, cuando abro «Mis mascotas», entonces veo las 3, una marcada como no disponible. |

### RF-008 — Catálogo de tarjetas

| Campo | Detalle |
|---|---|
| Descripción | Muestra varias mascotas disponibles a la vez como tarjetas visuales. |
| Justificación | NEC-02, OBJ-01. |
| Actor | ACT-03 Interesado |
| Flujo principal | 1) Abre el catálogo. 2) Ve tarjetas con foto principal, nombre, especie, etapa de vida y zona. 3) Desde la tarjeta puede abrir el perfil o marcar «Me gusta»; «Quiero adoptar» se pide desde el perfil (VD-16). |
| Alternativos | Aplicar filtros (RF-012). |
| Excepciones | Sin mascotas disponibles o sin resultados: mensaje claro. |
| Postcondiciones | Solo se muestran mascotas disponibles y ajenas (D-28). La lista se actualiza en vivo. |
| Reglas | RN-005, RN-016 |
| Criterios de aceptación | Dado 12 mascotas, 2 no disponibles, cuando abro el catálogo, entonces veo 10 (menos las mías). Dado que otra sesión marca una como no disponible, entonces desaparece sin recargar. |

### RF-009 — Perfil detallado de la mascota

| Campo | Detalle |
|---|---|
| Descripción | Muestra todos los datos de una mascota y las acciones posibles. |
| Justificación | NEC-02, OBJ-03. |
| Actor | ACT-03 Interesado |
| Flujo principal | 1) Abre el perfil desde cualquier vista. 2) Ve todas las fotos, los datos obligatorios y los opcionales informados, y el nombre del responsable. 3) Puede marcar «Me gusta» o «Quiero adoptar». |
| Alternativos | Si el usuario ya tiene una solicitud sobre esa mascota, en lugar del botón ve su estado. Si la solicitud fue aceptada, ve el contacto del responsable. |
| Excepciones | La mascota dejó de estar disponible mientras se miraba: se muestra «Ya no disponible» y se retiran las acciones. |
| Postcondiciones | El contacto del responsable **no** se muestra salvo solicitud aceptada. |
| Reglas | RN-004, RN-005, RN-006, RN-011 |
| Criterios de aceptación | Dado un perfil sin solicitud mía, cuando lo abro, entonces no veo el contacto. Dado mi solicitud aceptada, entonces sí lo veo. |

### RF-010 — Exploración tipo "swipe"

| Campo | Detalle |
|---|---|
| Descripción | Muestra la mascota activa al frente de un carrusel (Cover Flow) para decidir una a una. |
| Justificación | NEC-02, objetivo de exploración visual. D-09. |
| Actor | ACT-03 Interesado |
| Flujo principal | 1) Abre la exploración. 2) Ve una tarjeta con foto, nombre, etapa de vida, especie y zona. 3) Elige «Me gusta», «Pasar» o «Quiero adoptar», con los botones; arrastrar de lado recorre las mascotas. 4) Pasa a la siguiente. 5) Puede abrir el perfil. |
| Alternativos | «Me gusta» guarda el favorito; «Pasar» oculta la mascota durante la sesión; «Quiero adoptar» inicia RF-014. |
| Excepciones | Sin más mascotas: mensaje «No hay más mascotas por ahora». La mascota en pantalla deja de estar disponible: se retira y se pasa a la siguiente. |
| Postcondiciones | Las mascotas pasadas no reaparecen en esa sesión. No hay coincidencias mutuas ni aceptación automática. |
| Cola (D-31) | Disponibles, ajenas, no pasadas en la sesión, sin favorito ni solicitud previos del usuario. Los filtros aplican. |
| Reglas | RN-005, RN-016, RN-017 |
| Criterios de aceptación | Dado una tarjeta, cuando pulso «Pasar», entonces aparece la siguiente y la anterior no vuelve en esa sesión. Dado que recargo la pestaña, entonces las pasadas siguen ocultas; solo reaparecen en una pestaña nueva. |

### RF-011 — Mapa interactivo

| Campo | Detalle |
|---|---|
| Descripción | Muestra las mascotas disponibles como marcadores en un mapa de Cochabamba, en un punto aproximado de su zona. |
| Justificación | NEC-02. D-14, D-15. |
| Actor | ACT-03 Interesado |
| Flujo principal | 1) Abre el mapa. 2) Ve marcadores. 3) Selecciona uno y ve una tarjeta resumida. 4) Abre el perfil completo. |
| Alternativos | Los filtros aplican. Si varias mascotas comparten zona, el mapa debe permitir distinguirlas y elegir cada una (por ejemplo, agrupándolas). |
| Excepciones | El mapa base no puede cargarse: mensaje claro y acceso a las otras vistas. Sin mascotas: mensaje. |
| Postcondiciones | Nunca se muestra una ubicación exacta. No hay rutas, distancias ni seguimiento. |
| Reglas | RN-005, RN-014 |
| Criterios de aceptación | Dado una mascota en la zona «Sarco», cuando abro el mapa, entonces su marcador está en el punto representativo de esa zona. Dado que se marca no disponible en otra sesión, entonces el marcador desaparece sin recargar. |

### RF-012 — Búsqueda y filtros

| Campo | Detalle |
|---|---|
| Descripción | Permite filtrar por especie, etapa de vida y zona, en las tres vistas. |
| Justificación | NEC-02, OBJ-01. P-06. |
| Actor | ACT-03 Interesado |
| Flujo principal | 1) Elige valores en uno o más filtros. 2) Las vistas muestran solo las mascotas que cumplen todos (combinación «y»). 3) Puede limpiarlos con una sola acción. |
| Alternativos | Sin filtro, se muestran todas. |
| Excepciones | Ninguna coincide: mensaje «Sin resultados» con acción de limpiar filtros. |
| Postcondiciones | El filtro vale para las tres vistas mientras dure la sesión de la pestaña. Orden: más recientes primero. Sin búsqueda por texto. |
| Reglas | RN-001, RN-005 |
| Criterios de aceptación | Dado especie «Gato» y zona «Sarco», cuando filtro, entonces solo veo gatos de la zona Sarco en el catálogo, la exploración y el mapa. Dado que ninguna coincide, entonces veo «Sin resultados». |

### RF-013 — Favoritos

| Campo | Detalle |
|---|---|
| Descripción | El interesado marca o desmarca «Me gusta» y consulta su lista de favoritos. |
| Justificación | NEC-02. D-08, D-13. |
| Actor | ACT-03 Interesado |
| Flujo principal | 1) Pulsa «Me gusta» en una tarjeta o perfil. 2) Se agrega a sus favoritos. 3) Abre «Mis favoritos» para verlos. |
| Alternativos | Pulsar de nuevo lo quita. |
| Excepciones | La mascota ya no está disponible: sigue en la lista, marcada «ya no disponible», sin acción «Quiero adoptar». |
| Postcondiciones | Los favoritos son privados: el responsable no los ve. Se asocian al usuario y persisten. |
| Reglas | RN-004, RN-016 |
| Criterios de aceptación | Dado que marco un favorito y luego el responsable la marca no disponible, cuando abro mis favoritos, entonces sigue allí con la marca «ya no disponible». |

### RF-014 — Solicitar adopción

| Campo | Detalle |
|---|---|
| Descripción | El interesado pide adoptar una mascota con «Quiero adoptar». |
| Justificación | NEC-03. D-17. |
| Actor | ACT-03 Interesado |
| Precondiciones | PC-01. La mascota está disponible y no es del usuario; el usuario no tiene una solicitud previa sobre ella. |
| Flujo principal | 1) Pulsa «Quiero adoptar» en el perfil o en la exploración. 2) Se le muestra una confirmación con un mensaje opcional (máx. 300 caracteres, por validar). 3) Confirma. 4) Se crea la solicitud **Pendiente** asociada al interesado (su nombre y contacto se leen siempre de su perfil vigente). 5) Se le informa que verá el contacto si el responsable acepta. |
| Excepciones | Mascota propia (RN-004). Mascota no disponible, también cuando cambió mientras la miraba (RN-011). Ya existe una solicitud suya, incluso rechazada (RN-007). |
| Postcondiciones | Solicitud Pendiente visible para ambos; se activa RF-015. El botón pasa a mostrar el estado. |
| Reglas | RN-004, RN-006, RN-007, RN-008, RN-011, RN-022 |
| Criterios de aceptación | Dado una mascota disponible ajena, cuando pido adoptar, entonces la solicitud queda Pendiente y no veo el contacto. Dado una solicitud previa, cuando pido de nuevo, entonces se me indica que ya existe. |

### RF-015 — Aviso interno de solicitudes nuevas

| Campo | Detalle |
|---|---|
| Descripción | El responsable ve en la propia plataforma que llegaron solicitudes nuevas. |
| Justificación | D-17, D-18. |
| Actor | ACT-02 Responsable; ACT-04 Sistema |
| Flujo principal | 1) Llega una solicitud Pendiente. 2) Aparece un indicador con la cantidad de solicitudes nuevas en «Mis mascotas» y en la mascota correspondiente. 3) Al abrir las solicitudes de esa mascota se consideran vistas y el indicador baja. |
| Excepciones | Solicitud resuelta o cerrada antes de verla: el indicador se ajusta. |
| Postcondiciones | El indicador se actualiza en vivo (RF-020). No hay avisos por correo, SMS ni push (EXC-06). |
| Criterios de aceptación | Dado el responsable con la pestaña abierta, cuando un interesado pide adoptar en otra pestaña, entonces el indicador sube en menos de 1 s sin recargar. |

### RF-016 — Ver solicitudes recibidas

| Campo | Detalle |
|---|---|
| Descripción | El responsable consulta las solicitudes de cada una de sus mascotas. |
| Justificación | NEC-03. D-17. |
| Actor | ACT-02 Responsable |
| Flujo principal | 1) Abre las solicitudes de una mascota. 2) Ve nombre, contacto, mensaje, fecha y estado de cada solicitud, la más reciente primero. |
| Excepciones | Sin solicitudes: mensaje. |
| Postcondiciones | Solo el responsable ve estos datos del interesado. Las solicitudes cerradas siguen visibles, con su estado (D-22). |
| Reglas | RN-008, RN-012 |
| Criterios de aceptación | Dado 3 solicitudes de personas distintas, cuando abro la mascota, entonces veo las 3 con nombre, contacto, mensaje y fecha. |

### RF-017 — Resolver solicitud

| Campo | Detalle |
|---|---|
| Descripción | El responsable acepta («Dar en adopción») o rechaza («Rechazar») una solicitud pendiente. |
| Justificación | NEC-03, NEC-04. D-17, D-19, D-20. |
| Actor | ACT-02 Responsable |
| Precondiciones | La solicitud está Pendiente y la mascota es suya. |
| Flujo principal | 1) Elige una acción sobre la solicitud. 2) El sistema pide confirmación, explicando las consecuencias. 3) Si acepta: la solicitud pasa a Aceptada, la mascota a no disponible y se ejecuta RF-018. 4) Si rechaza: la solicitud pasa a Rechazada y la mascota sigue disponible. |
| Excepciones | La solicitud ya no está pendiente por un cambio de otra sesión (RN-022). Versión desactualizada (RF-023). |
| Postcondiciones | El interesado ve el nuevo estado en «Mis solicitudes»; si fue aceptado, ve el contacto. Los estados finales no cambian. |
| Reglas | RN-006, RN-008, RN-009, RN-012, RN-022 |
| Criterios de aceptación | Dado 3 solicitudes pendientes, cuando acepto una, entonces esa pasa a Aceptada, las otras 2 a Rechazada con motivo «Mascota ya dada en adopción» y la mascota desaparece del catálogo. Dado que rechazo una, entonces la mascota sigue disponible. |

### RF-018 — Cierre automático de solicitudes pendientes

| Campo | Detalle |
|---|---|
| Descripción | El sistema cierra las solicitudes pendientes de una mascota cuando ya no puede ser adoptada. |
| Justificación | D-19, D-22. |
| Actor | ACT-04 Sistema |
| Disparadores | Se acepta una solicitud (RF-017) o se marca la mascota como no disponible (RF-006). |
| Flujo principal | 1) El sistema localiza las solicitudes Pendientes de la mascota. 2) Las pasa a Rechazada con motivo del sistema: «Mascota ya dada en adopción» o «Mascota ya no disponible». |
| Excepciones | Si no se puede completar el cambio completo, no se aplica ninguno (RNF-029). |
| Postcondiciones | Los interesados ven el estado y el motivo en «Mis solicitudes». |
| Reglas | RN-008, RN-009, RN-010 |
| Criterios de aceptación | Dado una mascota con 2 pendientes, cuando se marca no disponible, entonces ambas pasan a Rechazada con motivo «Mascota ya no disponible» y ninguna queda Pendiente. |

### RF-019 — Mis solicitudes y acceso al contacto

| Campo | Detalle |
|---|---|
| Descripción | El interesado consulta sus solicitudes, su estado y, si fue aceptada, el contacto del responsable. |
| Justificación | NEC-03, NEC-04. D-12, D-17. |
| Actor | ACT-03 Interesado |
| Flujo principal | 1) Abre «Mis solicitudes». 2) Ve cada una con mascota, fecha y estado. 3) En las aceptadas ve nombre y contacto del responsable. |
| Alternativos | En las rechazadas por el sistema ve el motivo. **Confirmado (D-30):** indicador de solicitudes resueltas no vistas. |
| Excepciones | Sin solicitudes: mensaje. |
| Postcondiciones | El estado se actualiza en vivo. El contacto nunca aparece en solicitudes Pendientes o Rechazadas. |
| Reglas | RN-006, RN-008 |
| Criterios de aceptación | Dado una solicitud Pendiente, cuando la veo, entonces no hay contacto. Dado que el responsable la acepta en otra pestaña, entonces el estado cambia y el contacto aparece sin recargar. |

### RF-020 — Sincronización entre sesiones

| Campo | Detalle |
|---|---|
| Descripción | Todo cambio de datos hecho en una pestaña llega a las demás pestañas abiertas sin recargar. |
| Justificación | NEC-06, OBJ-05. D-16. |
| Actor | ACT-04 Sistema |
| Flujo principal | 1) Una sesión realiza una operación que modifica datos. 2) La operación se conserva. 3) La sesión origen actualiza sus vistas. 4) Las demás sesiones detectan el cambio y actualizan sus vistas en menos de 1 s. |
| Alcance | Usuarios, mascotas, solicitudes, favoritos y avisos. La sesión de cada pestaña no se sincroniza (RN-002). |
| Excepciones | Si una sesión tiene un formulario en curso, la actualización no debe borrar lo que la persona está escribiendo. |
| Postcondiciones | Todas las sesiones muestran el mismo estado de los datos. |
| Criterios de aceptación | Dado dos pestañas abiertas, cuando una publica una mascota, entonces la otra la muestra en menos de 1 s sin recargar y sin perder lo que escribía. |

### RF-021 — Datos iniciales y persistencia

| Campo | Detalle |
|---|---|
| Descripción | La plataforma arranca con datos de ejemplo y conserva los cambios al recargar o reabrir el navegador. |
| Justificación | OBJ-04. D-24. |
| Actor | ACT-04 Sistema |
| Flujo principal | 1) Al abrir, el sistema comprueba si ya hay datos guardados. 2) Si los hay, los usa. 3) Si no, carga los datos iniciales (alrededor de 4 usuarios y 12 mascotas, con algunas no disponibles y algunas solicitudes y favoritos; H-02) y los guarda. |
| Excepciones | Datos guardados dañados o ilegibles: se informa y se ofrece restaurar los datos de demostración (RF-022). |
| Postcondiciones | Los datos iniciales **nunca** sobrescriben los guardados. |
| Reglas | RN-020 |
| Criterios de aceptación | Dado datos de ejemplo cargados y una mascota nueva publicada, cuando recargo, entonces la mascota sigue y los datos de ejemplo no se vuelven a cargar. |

### RF-022 — Restaurar datos de demostración

| Campo | Detalle |
|---|---|
| Descripción | Cualquier usuario puede volver los datos al estado inicial. |
| Justificación | D-25. |
| Actor | ACT-01 Usuario; ACT-04 Sistema |
| Flujo principal | 1) Elige «Restaurar datos de demostración». 2) El sistema advierte que se perderán los cambios y que afecta a todas las sesiones abiertas, y pide confirmación explícita. 3) Se cargan los datos iniciales. 4) Todas las sesiones se actualizan. |
| Alternativos | Cancelar: no cambia nada. Disponible también desde la pantalla de acceso. |
| Excepciones | Una sesión cuyo usuario fue creado por registro y ya no existe vuelve a la pantalla de acceso con un aviso (D-32). Las sesiones de usuarios de ejemplo continúan. |
| Postcondiciones | Se pierden los usuarios, mascotas, solicitudes y favoritos creados después de la carga inicial. |
| Reglas | RN-019, RN-020 |
| Criterios de aceptación | Dado datos modificados, cuando restauro y confirmo, entonces vuelven los datos de ejemplo en todas las pestañas. Dado que cancelo, entonces nada cambia. |

### RF-023 — Control de modificaciones concurrentes

| Campo | Detalle |
|---|---|
| Descripción | Evita que dos sesiones se sobrescriban sin darse cuenta al modificar el mismo registro. |
| Justificación | Integridad de datos. RN-018, RN-022. |
| Actor | ACT-04 Sistema |
| Flujo principal | 1) Una sesión abre un registro para modificarlo. 2) Otra sesión lo modifica y guarda antes. 3) Al guardar la primera, el sistema detecta que su versión quedó desactualizada. 4) No sobrescribe: informa «Este registro fue modificado en otra sesión» y ofrece cargar la versión actual. |
| Alcance | Mascotas, solicitudes y usuarios. Las acciones que dependen del estado de un registro (pedir adoptar, aceptar, rechazar) también se validan contra la versión actual. |
| Postcondiciones | Cada registro modificable guarda quién y cuándo lo modificó por última vez y su versión. |
| Reglas | RN-018, RN-022 |
| Criterios de aceptación | Dado dos pestañas del mismo responsable editando la misma mascota, cuando guarda la primera y luego la segunda, entonces la segunda recibe el aviso y no pisa el cambio de la primera. |

---

## 4. Decisiones confirmadas en la revisión de la tanda 2

Propuestas del analista que el cliente aceptó en bloque.

| Decisión | Origen | Tema | Resultado |
|---|---|---|---|
| D-26 | H-04 | Contacto de la publicación | Se propone con los datos del perfil del usuario y puede ajustarse en cada mascota. |
| D-27 | H-06 / PA-08 | Contacto duplicado al registrarse | Se rechaza si otro usuario ya lo usa. |
| D-28 | H-07 / PA-10 | Mascotas propias en las vistas públicas | No aparecen en catálogo, exploración ni mapa; se gestionan solo en «Mis mascotas». |
| D-29 | PA-09 | Reactivar una mascota o cierre del sistema | Las solicitudes cerradas no se reabren y esas personas no pueden volver a solicitar (RN-007 aplica a todo estado). |
| D-30 | PA-07 | Aviso al interesado | Indicador de solicitudes resueltas no vistas en «Mis solicitudes». |
| D-31 | H-08 | Cola de la exploración | Excluye pasadas, favoritas y con solicitud del usuario. |
| D-32 | PA-05 | Usuario inexistente tras restaurar | La sesión vuelve a la pantalla de acceso. |
| D-33 | RNF | Requerimientos no funcionales propuestos | Aceptados (ver [06](06-non-functional-requirements.md)); sus métricas «por validar» siguen pendientes de medición. |
