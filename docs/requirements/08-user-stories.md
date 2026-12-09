# 08 — Historias de usuario

| Campo | Valor |
|---|---|
| Versión | 0.3 (borrador) |
| Relacionado con | [05](05-functional-requirements.md) · [07](07-business-rules.md) · [09](09-acceptance-criteria.md) · [14](14-requirements-traceability.md) |

## 1. Convenciones

- Una historia describe el valor para una persona; el detalle de comportamiento está en los RF ([05](05-functional-requirements.md)).
- Prioridad MoSCoW heredada del RF principal.
- Todas las historias suponen una sesión activa (PC-01), salvo HU-001 y HU-002.
- Los criterios están en formato Dado / Cuando / Entonces. Los escenarios de punta a punta están en [09](09-acceptance-criteria.md).

## 2. Resumen

| ID | Historia (resumen) | RF | Prioridad |
|---|---|---|---|
| HU-001 | Entrar eligiendo un usuario de ejemplo | RF-001 | Must |
| HU-002 | Registrarme con datos mínimos | RF-002 | Must |
| HU-003 | Mantener y cerrar mi sesión | RF-003 | Must |
| HU-004 | Publicar una mascota | RF-004 | Must |
| HU-005 | Editar mi mascota | RF-005 | Must |
| HU-006 | Cambiar la disponibilidad de mi mascota | RF-006 | Must |
| HU-007 | Ver mis mascotas | RF-007 | Must |
| HU-008 | Ver el catálogo | RF-008 | Must |
| HU-009 | Ver el perfil de una mascota | RF-009 | Must |
| HU-010 | Explorar mascotas una a una | RF-010 | Should |
| HU-011 | Ver las mascotas en un mapa | RF-011 | Should |
| HU-012 | Filtrar mascotas | RF-012 | Must |
| HU-013 | Guardar mascotas favoritas | RF-013 | Should |
| HU-014 | Pedir adoptar una mascota | RF-014 | Must |
| HU-015 | Enterarme de solicitudes nuevas | RF-015 | Must |
| HU-016 | Ver las solicitudes de mi mascota | RF-016 | Must |
| HU-017 | Dar en adopción a un solicitante | RF-017, RF-018 | Must |
| HU-018 | Rechazar una solicitud | RF-017 | Must |
| HU-019 | Saber por qué se cerró mi solicitud | RF-018, RF-019 | Must |
| HU-020 | Consultar mis solicitudes y el contacto | RF-019 | Must |
| HU-021 | Ver los cambios de otras personas sin recargar | RF-020 | Must |
| HU-022 | Conservar mis datos al recargar | RF-021 | Must |
| HU-023 | Restaurar los datos de demostración | RF-022 | Should |
| HU-024 | Evitar pisar cambios de otra sesión | RF-023 | Must |

---

## 3. Historias

### HU-001 — Entrar eligiendo un usuario de ejemplo

**Como** persona que abre la plataforma, **quiero** elegir un usuario de ejemplo de una lista, **para** usar la plataforma sin crear una cuenta ni contraseña.

- **Contexto:** pestaña sin sesión (PR-01).
- **Reglas:** RN-002, RN-003.
- **Criterios**
  - Dado una pestaña sin sesión, cuando abro la plataforma, entonces veo la lista de usuarios y la opción de registrarme.
  - Dado la lista, cuando elijo «Ana», entonces entro como Ana y veo la vista principal.
  - Dado otra pestaña con Luis, cuando entro como Ana en la primera, entonces la segunda sigue como Luis.

### HU-002 — Registrarme con datos mínimos

**Como** persona nueva, **quiero** registrarme con mi nombre y un medio de contacto, **para** publicar o pedir adoptar con mi propia identidad.

- **Reglas:** RN-002, RN-003; D-27.
- **Criterios**
  - Dado el formulario, cuando indico nombre y teléfono o correo válidos, entonces entro con el usuario nuevo.
  - Dado el formulario, cuando dejo el nombre vacío o ningún contacto, entonces veo qué corregir y no se crea el usuario.
  - Dado un contacto que ya usa otro usuario, cuando confirmo, entonces se me informa y se me sugiere elegirlo de la lista.
  - Dado que me registro, entonces otra pestaña ve mi usuario en la lista sin recargar.

### HU-003 — Mantener y cerrar mi sesión

**Como** usuario, **quiero** que mi sesión se conserve al recargar y cerrarla sin afectar a otras pestañas, **para** trabajar con varias personas a la vez.

- **Reglas:** RN-002; D-32.
- **Criterios**
  - Dado una sesión activa, cuando recargo la pestaña, entonces sigo conectado.
  - Dado dos pestañas con usuarios distintos, cuando cierro sesión en una, entonces la otra sigue conectada.

### HU-004 — Publicar una mascota

**Como** responsable, **quiero** registrar mi mascota con un formulario sencillo, **para** ofrecerla en adopción y que otras personas la vean.

- **Contexto:** PR-02.
- **Reglas:** RN-001, RN-014, RN-015, RN-021; D-26.
- **Criterios**
  - Dado el formulario con todos los obligatorios, cuando confirmo, entonces la mascota queda disponible en «Mis mascotas».
  - Dado que publiqué, cuando otra sesión mira el catálogo, entonces la ve sin recargar.
  - Dado que falta un obligatorio (por ejemplo la foto), cuando confirmo, entonces se me indica cuál falta y no se guarda.
  - Dado que no hay espacio para guardar las fotos, cuando confirmo, entonces se me informa con un mensaje claro y no pierdo lo escrito.

### HU-005 — Editar mi mascota

**Como** responsable, **quiero** corregir o ampliar los datos de mi mascota, **para** mantener la información al día.

- **Reglas:** RN-012, RN-015, RN-018.
- **Criterios**
  - Dado una mascota mía, cuando cambio su descripción y guardo, entonces el cambio se ve en las otras sesiones sin recargar.
  - Dado una mascota que no es mía, entonces no se me ofrece editarla.

### HU-006 — Cambiar la disponibilidad de mi mascota

**Como** responsable, **quiero** marcar mi mascota como no disponible o volver a ofrecerla, **para** que el catálogo muestre solo lo que sigue en adopción.

- **Reglas:** RN-005, RN-010, RN-012, RN-013; D-29.
- **Criterios**
  - Dado una mascota disponible sin solicitudes, cuando la marco no disponible, entonces desaparece del catálogo y se conserva en «Mis mascotas».
  - Dado 2 solicitudes pendientes, cuando la marco no disponible, entonces se me advierte que se cerrarán y debo confirmar.
  - Dado que confirmo, entonces las 2 pasan a Rechazada con motivo «Mascota ya no disponible».
  - Dado una mascota no disponible, cuando la vuelvo a marcar disponible, entonces reaparece, y las solicitudes cerradas siguen cerradas.

### HU-007 — Ver mis mascotas

**Como** responsable, **quiero** ver todas mis mascotas con su estado y sus solicitudes, **para** gestionarlas desde un solo lugar.

- **Criterios**
  - Dado 3 mascotas mías, 1 no disponible, cuando abro «Mis mascotas», entonces veo las 3 y una marcada como no disponible.
  - Dado que no tengo mascotas, entonces veo un mensaje y el acceso para publicar.

### HU-008 — Ver el catálogo

**Como** interesado, **quiero** ver varias mascotas disponibles en tarjetas, **para** compararlas de un vistazo.

- **Reglas:** RN-005; D-28.
- **Criterios**
  - Dado 12 mascotas, 2 no disponibles y 1 mía, cuando abro el catálogo, entonces veo 9.
  - Dado que otra sesión marca una como no disponible, entonces desaparece de mi catálogo sin recargar.

### HU-009 — Ver el perfil de una mascota

**Como** interesado, **quiero** ver todos los datos de una mascota, **para** decidir si quiero adoptarla.

- **Reglas:** RN-004, RN-006, RN-011.
- **Criterios**
  - Dado un perfil sin solicitud mía, cuando lo abro, entonces veo fotos y datos, pero no el contacto del responsable.
  - Dado mi solicitud aceptada, cuando abro el perfil, entonces veo el contacto.
  - Dado una mascota que dejó de estar disponible mientras la miraba, entonces veo «Ya no disponible» y no las acciones.

### HU-010 — Explorar mascotas una a una

**Como** interesado, **quiero** ver una mascota por tarjeta y decidir con botones, **para** descubrir mascotas de forma ágil.

- **Reglas:** RN-016, RN-017; D-09, D-31.
- **Criterios**
  - Dado una tarjeta, cuando elijo «Me gusta», entonces se guarda como favorita y aparece la siguiente.
  - Dado una tarjeta, cuando elijo «Pasar», entonces aparece la siguiente y la anterior no vuelve en esa sesión.
  - Dado que ya no quedan mascotas, entonces veo «No hay más mascotas por ahora».
  - Dado que no puedo deslizar, entonces dispongo de botones para las mismas acciones.

### HU-011 — Ver las mascotas en un mapa

**Como** interesado, **quiero** ver dónde están las mascotas en un mapa de Cochabamba, **para** elegir las cercanas a mi zona.

- **Reglas:** RN-005, RN-014; D-15.
- **Criterios**
  - Dado una mascota en una zona, cuando abro el mapa, entonces su marcador está en el punto aproximado de la zona, nunca en una dirección exacta.
  - Dado un marcador, cuando lo selecciono, entonces veo una tarjeta resumida y puedo abrir el perfil.
  - Dado que el mapa base no carga, entonces veo un aviso y sigo pudiendo usar las otras vistas.

### HU-012 — Filtrar mascotas

**Como** interesado, **quiero** filtrar por especie, etapa de vida y zona, **para** ver solo las que se ajustan a lo que busco.

- **Reglas:** RN-001, RN-005.
- **Criterios**
  - Dado «Gato» y «Sarco», cuando filtro, entonces el catálogo, la exploración y el mapa muestran solo gatos de la zona Sarco.
  - Dado que ninguna coincide, entonces veo «Sin resultados» y puedo limpiar los filtros.

### HU-013 — Guardar mascotas favoritas

**Como** interesado, **quiero** marcar mascotas con «Me gusta», **para** volver a ellas después.

- **Reglas:** RN-016; D-08, D-13.
- **Criterios**
  - Dado una mascota ajena, cuando pulso «Me gusta», entonces aparece en «Mis favoritos».
  - Dado un favorito que pasa a no disponible, entonces sigue en mi lista marcado «ya no disponible» y sin «Quiero adoptar».
  - Dado que soy responsable de una mascota, entonces no puedo marcarla como favorita.
  - Dado que el responsable consulta su mascota, entonces no ve quién la marcó.

### HU-014 — Pedir adoptar una mascota

**Como** interesado, **quiero** pulsar «Quiero adoptar», **para** que el responsable sepa que quiero adoptarla.

- **Contexto:** PR-06.
- **Reglas:** RN-004, RN-006, RN-007, RN-008, RN-011, RN-022; D-10, D-20.
- **Criterios**
  - Dado una mascota disponible y ajena, cuando pido adoptar y confirmo, entonces la solicitud queda Pendiente y no veo el contacto.
  - Dado que ya pedí adoptar esa mascota, entonces se me indica que ya existe una solicitud.
  - Dado que mi solicitud fue rechazada, cuando intento pedir de nuevo, entonces no puedo.
  - Dado una mascota mía, entonces no se me ofrece «Quiero adoptar».
  - Dado que el responsable la marcó no disponible un instante antes, cuando confirmo, entonces se me informa «Esta mascota ya no está disponible».

### HU-015 — Enterarme de solicitudes nuevas

**Como** responsable, **quiero** ver un aviso cuando llega una solicitud, **para** responder sin tener que revisar manualmente.

- **Reglas:** RN-008; D-18.
- **Criterios**
  - Dado que tengo la plataforma abierta, cuando un interesado pide adoptar en otra pestaña, entonces el indicador de «Mis mascotas» sube en menos de 1 s sin recargar.
  - Dado que abro las solicitudes de esa mascota, entonces el indicador baja.
  - Dado que el aviso es solo interno, entonces no se envía nada por correo, SMS ni notificación fuera de la plataforma.

### HU-016 — Ver las solicitudes de mi mascota

**Como** responsable, **quiero** ver quién quiere adoptar mi mascota, su contacto y su mensaje, **para** decidir con información.

- **Reglas:** RN-008, RN-012.
- **Criterios**
  - Dado 3 solicitudes, cuando abro la mascota, entonces veo nombre, contacto, mensaje, fecha y estado de cada una, la más reciente primero.
  - Dado que no soy el responsable, entonces no puedo ver esas solicitudes.

### HU-017 — Dar en adopción a un solicitante

**Como** responsable, **quiero** aceptar una solicitud, **para** entregar mi mascota a esa persona y que pueda contactarme.

- **Reglas:** RN-006, RN-008, RN-009, RN-012, RN-022; D-17, D-19.
- **Criterios**
  - Dado 3 solicitudes pendientes, cuando elijo «Dar en adopción» en una y confirmo, entonces esa pasa a Aceptada y la mascota a no disponible.
  - Dado lo anterior, entonces las otras 2 pasan a Rechazada con motivo «Mascota ya dada en adopción».
  - Dado que se aceptó, entonces el interesado aceptado ve mi contacto y los demás no.
  - Dado que otra sesión ya resolvió esa solicitud, cuando intento aceptarla, entonces se me informa y la vista se actualiza.

### HU-018 — Rechazar una solicitud

**Como** responsable, **quiero** rechazar una solicitud, **para** seguir ofreciendo la mascota a otras personas.

- **Reglas:** RN-007, RN-008, RN-022; D-20.
- **Criterios**
  - Dado una solicitud pendiente, cuando elijo «Rechazar» y confirmo, entonces pasa a Rechazada y la mascota sigue disponible.
  - Dado que rechacé, entonces esa persona no puede volver a solicitar esa mascota.

### HU-019 — Saber por qué se cerró mi solicitud

**Como** interesado, **quiero** ver el motivo cuando mi solicitud se cierra sin que el responsable la haya rechazado, **para** entender qué pasó.

- **Reglas:** RN-008, RN-009, RN-010; D-19, D-22.
- **Criterios**
  - Dado que el responsable dio la mascota a otra persona, cuando abro «Mis solicitudes», entonces mi solicitud aparece Rechazada con «Mascota ya dada en adopción».
  - Dado que el responsable marcó la mascota no disponible, entonces el motivo es «Mascota ya no disponible».

### HU-020 — Consultar mis solicitudes y el contacto

**Como** interesado, **quiero** ver el estado de mis solicitudes y, si me aceptan, el contacto del responsable, **para** coordinar la adopción fuera de la plataforma.

- **Reglas:** RN-006, RN-008; D-12, D-30.
- **Criterios**
  - Dado una solicitud Pendiente, cuando la veo, entonces no aparece el contacto.
  - Dado que el responsable la acepta en otra pestaña, entonces el estado cambia y el contacto aparece sin recargar.
  - Dado una solicitud Rechazada, entonces no aparece el contacto.
  - Dado una solicitud resuelta que aún no vi, entonces aparece un indicador en «Mis solicitudes».

### HU-021 — Ver los cambios de otras personas sin recargar

**Como** usuario, **quiero** que lo que otra persona hace se refleje en mi pantalla, **para** trabajar siempre con información al día.

- **Reglas:** RN-002; RF-020.
- **Criterios**
  - Dado dos pestañas abiertas, cuando una publica una mascota, entonces la otra la muestra en menos de 1 s.
  - Dado que estoy escribiendo un formulario, cuando llega un cambio, entonces no pierdo lo que escribía.

### HU-022 — Conservar mis datos al recargar

**Como** usuario, **quiero** que lo que registro siga ahí al recargar o reabrir el navegador, **para** no repetir el trabajo.

- **Reglas:** RN-020.
- **Criterios**
  - Dado datos de ejemplo cargados y una mascota nueva publicada, cuando recargo, entonces la mascota sigue y los datos de ejemplo no se vuelven a cargar.
  - Dado datos guardados dañados, entonces se me informa y se me ofrece restaurar los datos de demostración.

### HU-023 — Restaurar los datos de demostración

**Como** usuario, **quiero** volver los datos al estado inicial, **para** repetir la demostración desde cero.

- **Reglas:** RN-019, RN-020; D-25, D-32.
- **Criterios**
  - Dado datos modificados, cuando restauro y confirmo, entonces vuelven los datos de ejemplo en todas las pestañas.
  - Dado que cancelo, entonces nada cambia.
  - Dado una pestaña con un usuario registrado que ya no existe, entonces esa pestaña vuelve a la pantalla de acceso con un aviso.

### HU-024 — Evitar pisar cambios de otra sesión

**Como** responsable, **quiero** que se me avise si otra sesión cambió mi mascota mientras la editaba, **para** no perder sus cambios ni los míos sin darme cuenta.

- **Reglas:** RN-018, RN-022.
- **Criterios**
  - Dado dos pestañas del mismo responsable editando la misma mascota, cuando guarda la primera y luego la segunda, entonces la segunda recibe «Este registro fue modificado en otra sesión» y no pisa el cambio de la primera.
  - Dado el aviso, entonces puedo cargar la versión actual y volver a aplicar mi cambio.
