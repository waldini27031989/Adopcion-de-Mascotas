# 09 — Criterios de aceptación (escenarios de punta a punta)

| Campo | Valor |
|---|---|
| Versión | 0.3 (borrador) |
| Relacionado con | [05](05-functional-requirements.md) · [07](07-business-rules.md) · [08](08-user-stories.md) · [14](14-requirements-traceability.md) |

## 1. Propósito y convenciones

Los criterios simples por requerimiento están en [05](05-functional-requirements.md) y por historia en [08](08-user-stories.md). Este documento reúne los **escenarios completos** que combinan varias funciones, incluidos los negativos y de concurrencia, y que sirven como guion de prueba y de demostración.

- **Datos de partida:** los datos de ejemplo (RF-021). Usuarios de referencia: **Ana** y **Luis** (con mascotas publicadas), **Marta** (con favoritos y solicitudes) y **Pablo** (sin datos). Los nombres exactos se fijan en el modelo de datos ([10](10-conceptual-data-model.md)).
- **Pestaña A / Pestaña B:** dos pestañas del mismo navegador, cada una con su usuario.

## 2. Caso práctico de adopción (OBJ-04, OBJ-05)

### CA-001 — Adopción completa con dos sesiones

**Cubre:** RF-001, RF-004, RF-007, RF-008, RF-014, RF-015, RF-016, RF-017, RF-019, RF-020; RN-005, RN-006, RN-009.

1. **Dado** la pestaña A con Ana y la pestaña B con Pablo.
2. **Cuando** Ana publica una mascota «Pipo» con los datos obligatorios y una foto, **entonces** Pipo aparece disponible en «Mis mascotas» de Ana y, en menos de 1 s y sin recargar, en el catálogo de Pablo.
3. **Cuando** Pablo abre el perfil de Pipo, **entonces** ve datos y fotos, pero **no** el contacto de Ana.
4. **Cuando** Pablo pulsa «Quiero adoptar», escribe un mensaje y confirma, **entonces** su solicitud queda Pendiente y su botón muestra el estado.
5. **Entonces** el indicador de «Mis mascotas» de Ana sube sin recargar.
6. **Cuando** Ana abre las solicitudes de Pipo, **entonces** ve el nombre, contacto y mensaje de Pablo.
7. **Cuando** Ana elige «Dar en adopción» y confirma, **entonces** la solicitud pasa a Aceptada y Pipo pasa a no disponible.
8. **Entonces** en la pestaña B, sin recargar, Pipo desaparece del catálogo, «Mis solicitudes» muestra la solicitud Aceptada y se ve el contacto de Ana.

## 3. Solicitudes de adopción

### CA-002 — Aceptar con varias solicitudes pendientes

**Cubre:** RF-017, RF-018, RF-019; RN-008, RN-009.

- **Dado** una mascota de Ana con 3 solicitudes Pendientes (de Luis, Marta y Pablo).
- **Cuando** Ana acepta la de Marta, **entonces** la de Marta pasa a Aceptada, las de Luis y Pablo a Rechazada con motivo «Mascota ya dada en adopción», y la mascota a no disponible.
- **Entonces** ninguna solicitud de esa mascota queda Pendiente y solo Marta ve el contacto de Ana.

### CA-003 — Rechazar y no poder repetir

**Cubre:** RF-014, RF-017; RN-007, RN-008; D-20.

- **Dado** una solicitud Pendiente de Pablo sobre una mascota de Ana.
- **Cuando** Ana la rechaza y confirma, **entonces** la solicitud pasa a Rechazada y la mascota sigue disponible.
- **Cuando** Pablo intenta pedir adoptar esa mascota de nuevo, **entonces** se le informa que ya existe una solicitud y no se crea otra.
- **Entonces** el contacto de Ana no se muestra a Pablo.

### CA-004 — Marcar no disponible con solicitudes pendientes

**Cubre:** RF-006, RF-018, RF-019; RN-010; D-22.

- **Dado** una mascota de Ana con 2 solicitudes Pendientes.
- **Cuando** Ana la marca no disponible, **entonces** se le advierte que se cerrarán 2 solicitudes y debe confirmar.
- **Cuando** confirma, **entonces** la mascota desaparece de las vistas públicas y las 2 pasan a Rechazada con motivo «Mascota ya no disponible».
- **Cuando** Ana vuelve a marcarla disponible, **entonces** reaparece, las 2 solicitudes siguen Rechazadas y esas personas no pueden volver a solicitarla (D-29).

### CA-005 — Pedir adoptar y que la mascota deje de estar disponible a la vez

**Cubre:** RF-014, RF-023; RN-011, RN-022.

- **Dado** el perfil de una mascota abierto en la pestaña B por Pablo, y la misma mascota abierta en la pestaña A por Ana.
- **Cuando** Ana la marca no disponible y, antes de que la vista de Pablo se actualice, Pablo confirma «Quiero adoptar», **entonces** la solicitud **no** se crea, se le informa «Esta mascota ya no está disponible» y su vista se actualiza.

### CA-006 — Aceptar una solicitud que otra sesión ya resolvió

**Cubre:** RF-017, RF-023; RN-022.

- **Dado** el mismo responsable (Ana) con la solicitud de Pablo abierta en dos pestañas.
- **Cuando** en la pestaña 1 la acepta y en la pestaña 2 intenta rechazarla, **entonces** la segunda acción se rechaza con aviso, la vista se actualiza y la solicitud sigue Aceptada.

### CA-007 — No solicitar la propia mascota

**Cubre:** RF-009, RF-014; RN-004; D-23, D-28.

- **Dado** Ana con una mascota publicada.
- **Cuando** Ana revisa catálogo, exploración y mapa, **entonces** su mascota no aparece en ellos y en «Mis mascotas» no se le ofrece «Quiero adoptar» ni «Me gusta».

### CA-008 — Contacto protegido

**Cubre:** RF-008, RF-009, RF-011, RF-019; RN-006; RNF-001.

- **Dado** una mascota con solicitud Pendiente de Pablo.
- **Cuando** Pablo revisa catálogo, exploración, mapa, perfil y «Mis solicitudes», **entonces** el contacto del responsable no aparece en ninguna.
- **Cuando** la solicitud es aceptada, **entonces** el contacto aparece solo en el perfil y en «Mis solicitudes» de Pablo, y no en las de otros usuarios.

## 4. Exploración, filtros y favoritos

### CA-009 — Filtros combinados en las tres vistas

**Cubre:** RF-008, RF-010, RF-011, RF-012; RN-001, RN-005; D-31.

- **Dado** mascotas de ambas especies, varias etapas y zonas.
- **Cuando** Marta filtra «Gato», «Joven» y «Sarco», **entonces** el catálogo, la exploración y el mapa muestran solo las que cumplen los tres criterios.
- **Cuando** ninguna coincide, **entonces** ve «Sin resultados» y una acción para limpiar filtros.
- **Cuando** limpia los filtros, **entonces** vuelve a ver todas las disponibles y ajenas, de la más reciente a la más antigua.

### CA-010 — «Pasar» y «Me gusta» en la exploración

**Cubre:** RF-010, RF-013; RN-016, RN-017; D-09, D-31.

- **Dado** la exploración abierta por Marta.
- **Cuando** pasa una mascota, **entonces** no vuelve a aparecer en esa sesión; tras recargar la pestaña sigue oculta; en una pestaña nueva puede volver.
- **Cuando** da «Me gusta» a otra, **entonces** aparece en «Mis favoritos» y ya no se le propone en la exploración.
- **Entonces** el responsable de esa mascota no ve que fue marcada.

### CA-011 — Favorito que deja de estar disponible

**Cubre:** RF-013; RN-016; D-13.

- **Dado** una mascota en los favoritos de Marta.
- **Cuando** su responsable la marca no disponible, **entonces** en «Mis favoritos» sigue visible marcada «ya no disponible» y sin «Quiero adoptar».

### CA-012 — Mapa con ubicación aproximada

**Cubre:** RF-011; RN-014; D-15; RNF-002.

- **Dado** dos mascotas de la misma zona y una de otra.
- **Cuando** Marta abre el mapa, **entonces** cada marcador está en el punto representativo de su zona y las dos de la misma zona se pueden distinguir y elegir.
- **Entonces** en ningún lugar se muestra una dirección o ubicación exacta, y el marcador abre una tarjeta resumida y el perfil.

## 5. Sesiones, sincronización y datos

### CA-013 — Sesiones independientes

**Cubre:** RF-001, RF-002, RF-003; RN-002; RNF-003.

- **Dado** la pestaña A con Ana y la pestaña B con Luis.
- **Cuando** Ana recarga su pestaña, **entonces** sigue como Ana.
- **Cuando** Ana cierra sesión, **entonces** la pestaña B sigue como Luis.
- **Cuando** una pestaña nueva se abre sin sesión, **entonces** pide elegir o registrar un usuario y no entra automáticamente con el usuario de otra pestaña.

### CA-014 — Sincronización sin perder lo que se escribe

**Cubre:** RF-020; RNF-007.

- **Dado** Pablo con el formulario de publicación a medio llenar en la pestaña B.
- **Cuando** Ana publica una mascota en la pestaña A, **entonces** el catálogo de B se actualiza en menos de 1 s y el formulario de Pablo conserva lo escrito.

### CA-015 — Persistencia y no sobrescritura

**Cubre:** RF-021; RN-020.

- **Dado** que Ana publicó «Pipo» y Pablo pidió adoptarlo.
- **Cuando** se recarga la página y se cierra y reabre el navegador, **entonces** Pipo y la solicitud siguen como estaban. Las pestañas recargadas conservan su sesión, y una pestaña nueva pide elegir un usuario.
- **Entonces** los datos de ejemplo no se cargan de nuevo ni reemplazan nada.

### CA-016 — Restaurar datos de demostración

**Cubre:** RF-022, RF-003; RN-019, RN-020; D-25, D-32.

- **Dado** datos modificados, y una pestaña con un usuario registrado después de la carga inicial.
- **Cuando** Luis elige restaurar, **entonces** se le advierte que se perderán los cambios y que afecta a todas las sesiones, y debe confirmar.
- **Cuando** cancela, **entonces** nada cambia.
- **Cuando** confirma, **entonces** todas las pestañas muestran los datos de ejemplo, las sesiones de usuarios de ejemplo continúan y la pestaña del usuario registrado vuelve a la pantalla de acceso con un aviso.
- **Entonces** no quedan solicitudes ni favoritos que referencien registros inexistentes.

### CA-017 — Edición simultánea de una mascota

**Cubre:** RF-005, RF-023; RN-018; RNF-030.

- **Dado** Ana con la misma mascota abierta para editar en dos pestañas.
- **Cuando** guarda en la primera y luego en la segunda, **entonces** la segunda recibe «Este registro fue modificado en otra sesión», no pisa el cambio de la primera y ofrece cargar la versión actual.

### CA-018 — Registro con contacto repetido

**Cubre:** RF-002; D-27.

- **Dado** el usuario Ana con un contacto registrado.
- **Cuando** alguien intenta registrarse con ese mismo contacto, **entonces** se le informa y se le sugiere elegir a Ana de la lista; no se crea un usuario nuevo.

## 6. Fallos y casos límite

### CA-019 — Almacenamiento agotado

**Cubre:** RF-004; RNF-013, RNF-033.

- **Dado** que el espacio del navegador está casi lleno.
- **Cuando** Ana publica una mascota con fotos que no caben, **entonces** se le informa con un mensaje claro, no se guarda la mascota y los datos existentes siguen intactos.

### CA-020 — Mapa base no disponible

**Cubre:** RF-011; RNF-011.

- **Dado** que el mapa base no puede cargarse.
- **Cuando** Marta abre el mapa, **entonces** ve un aviso claro y puede seguir usando el catálogo y la exploración sin errores.

### CA-021 — Datos guardados dañados

**Cubre:** RF-021, RF-022; RNF-034.

- **Dado** datos guardados ilegibles.
- **Cuando** se abre la plataforma, **entonces** se informa del problema y se ofrece restaurar los datos de demostración; la aplicación no queda inutilizable.

### CA-022 — Entradas no válidas o maliciosas

**Cubre:** RF-004, RF-014; RNF-004; RN-015.

- **Dado** el formulario de publicación y el mensaje de la solicitud.
- **Cuando** se escribe texto con marcado o scripts, **entonces** se muestra literalmente y no se ejecuta.
- **Cuando** se escribe una descripción de más de 500 caracteres o un mensaje de más de 300 (límites por validar), **entonces** se indica el límite y no se guarda.

## 7. Matriz de escenarios

| Escenario | RF | RN | HU |
|---|---|---|---|
| CA-001 | RF-001, RF-004, RF-007, RF-008, RF-014 a RF-017, RF-019, RF-020 | RN-005, RN-006, RN-009 | HU-004, HU-009, HU-014 a HU-017, HU-020, HU-021 |
| CA-002 | RF-017, RF-018, RF-019 | RN-008, RN-009 | HU-017, HU-019 |
| CA-003 | RF-014, RF-017 | RN-007, RN-008 | HU-014, HU-018 |
| CA-004 | RF-006, RF-018, RF-019 | RN-010 | HU-006, HU-019 |
| CA-005 | RF-014, RF-023 | RN-011, RN-022 | HU-014 |
| CA-006 | RF-017, RF-023 | RN-022 | HU-017, HU-024 |
| CA-007 | RF-009, RF-014 | RN-004 | HU-014 |
| CA-008 | RF-008, RF-009, RF-011, RF-019 | RN-006 | HU-009, HU-020 |
| CA-009 | RF-008, RF-010, RF-011, RF-012 | RN-001, RN-005 | HU-012 |
| CA-010 | RF-010, RF-013 | RN-016, RN-017 | HU-010, HU-013 |
| CA-011 | RF-013 | RN-016 | HU-013 |
| CA-012 | RF-011 | RN-014 | HU-011 |
| CA-013 | RF-001 a RF-003 | RN-002 | HU-001 a HU-003 |
| CA-014 | RF-020 | RN-002 | HU-021 |
| CA-015 | RF-021 | RN-020 | HU-022 |
| CA-016 | RF-022, RF-003 | RN-019, RN-020 | HU-023 |
| CA-017 | RF-005, RF-023 | RN-018 | HU-005, HU-024 |
| CA-018 | RF-002 | — | HU-002 |
| CA-019 | RF-004 | — | HU-004 |
| CA-020 | RF-011 | — | HU-011 |
| CA-021 | RF-021, RF-022 | — | HU-022 |
| CA-022 | RF-004, RF-014 | RN-015 | HU-004, HU-014 |
