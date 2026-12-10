# 03 — Modelo de datos (estructura JSON)

| Campo | Valor |
|---|---|
| Versión | 0.2 (aprobado) |
| Estado | Las decisiones MD-01 a MD-08 están aprobadas. |
| Relacionado con | [02-arquitectura](02-arquitectura.md) · [10-conceptual-data-model](requirements/10-conceptual-data-model.md) · [05](requirements/05-functional-requirements.md) · [07](requirements/07-business-rules.md) · [13](requirements/13-open-questions.md) |
| Alcance | Forma exacta de los datos guardados, de los archivos de semilla y de la sesión de cada pestaña. No incluye código. |

El documento 10 describe el modelo **conceptual** (qué entidades hay y cómo se relacionan). Este documento fija su **forma técnica**: nombres de campos, tipos, valores permitidos, ejemplos y reglas de integridad.

## 1. Convenciones

| ID | Convención | Detalle |
|---|---|---|
| MD-01 | Las colecciones son **arreglos** de registros | Se leen bien en la semilla. El índice por `id` se arma en memoria al cargar. |
| MD-02 | Los **valores de enumeración están en inglés** en los datos | Es código. Las etiquetas en español («Perro», «Cachorro») viven en `i18n/es.ts` (RNF-014, RNF-026). |
| MD-03 | La foto referencia a la mascota, no al revés | La mascota no guarda la lista de sus fotos. Se buscan por `petId`. Evita datos duplicados entre dos claves de almacenamiento. |
| MD-04 | La solicitud **no copia** datos del interesado | Se leen del usuario. Muestran siempre el dato vigente (RF-016). |
| MD-05 | El contacto de la publicación va **anidado** en la mascota | Es distinto del perfil del usuario (D-26). |
| MD-06 | Validación escrita a mano, sin librería de esquemas | El número de reglas es pequeño y no se añaden dependencias. |

Reglas generales de formato:

- **Identificadores:** texto único. En datos creados por el usuario son UUID; en la semilla son fijos y legibles (`usr-ana`). Nunca dependen de la posición en una lista (RNF-031).
- **Fechas:** texto ISO 8601 en UTC, por ejemplo `2026-03-14T15:20:00.000Z`.
- **Sin dato:** el valor es `null`. Nunca se omite el campo ni se usa texto vacío.
- **Booleanos:** `true` o `false`, nunca texto.
- **Texto del usuario:** se guarda tal cual, recortado de espacios en los extremos. Se muestra siempre como texto (RNF-004).

## 2. Campos de control comunes (RNF-027, TEC-06)

Todo registro modificable de `adopt.db` y `adopt.photos` lleva estos cinco campos. Los pone la capa de persistencia, nunca la pantalla.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | texto | Identificador único. |
| `version` | entero ≥ 1 | Empieza en 1 y sube en 1 con cada modificación (RN-018). |
| `createdAt` | fecha | Momento de creación. No cambia. |
| `updatedAt` | fecha | Momento de la última modificación. |
| `updatedBy` | texto | `id` del usuario que modificó, o `"system"` si fue el sistema (semilla, cierre automático). |

En las tablas siguientes se escribe **«+ control»** para indicar que el registro lleva estos cinco campos además de los propios.

## 3. Contenedores de almacenamiento

| Almacén | Clave | Estructura | Compartido |
|---|---|---|---|
| LocalStorage | `adopt.db` | `{ schemaVersion, rev, users, pets, requests, favorites }` | Sí |
| LocalStorage | `adopt.photos` | `{ schemaVersion, photos }` | Sí |
| Empaquetado | `zones.json` | Arreglo de zonas | No se guarda (solo lectura) |
| SessionStorage | `adopt.session` | `{ userId }` | No (por pestaña) |
| SessionStorage | `adopt.passed` | Arreglo de `id` de mascotas | No (por pestaña) |
| SessionStorage | `adopt.filters` | `{ species, lifeStage, zoneId }` | No (por pestaña) |
| SessionStorage | `adopt.view` | Texto: `catalog`, `cards` o `map` | No (por pestaña) |

### 3.1 `adopt.db`

| Campo | Tipo | Descripción |
|---|---|---|
| `schemaVersion` | entero | Versión de la estructura. Hoy es `1`. |
| `rev` | entero ≥ 1 | Revisión global. Sube en 1 con **cada** escritura. La usa el motor de transacciones para detectar escrituras intercaladas (arquitectura 6.3). No sustituye al `version` de cada registro. |
| `users` | arreglo de User | Ver 4.1. |
| `pets` | arreglo de Pet | Ver 4.2. |
| `requests` | arreglo de Request | Ver 4.4. |
| `favorites` | arreglo de Favorite | Ver 4.5. |

```json
{
  "schemaVersion": 1,
  "rev": 1,
  "users": [],
  "pets": [],
  "requests": [],
  "favorites": []
}
```

### 3.2 `adopt.photos`

| Campo | Tipo | Descripción |
|---|---|---|
| `schemaVersion` | entero | Versión de la estructura. Hoy es `1`. |
| `photos` | arreglo de Photo | Ver 4.3. |

Esta clave no lleva `rev`: la publicación escribe fotos y luego datos, y el control de escrituras intercaladas se hace sobre `adopt.db` (arquitectura 5.2).

### 3.3 SessionStorage

`adopt.session`:

```json
{ "userId": "usr-marta" }
```

`adopt.passed` (RN-017):

```json
["pet-luna", "pet-simba"]
```

`adopt.filters` (RF-012; `null` significa sin filtro):

```json
{ "species": "cat", "lifeStage": null, "zoneId": "cochabamba--albarrancho" }
```

- `adopt.session` guarda **solo el `id`**. Los datos del usuario se leen siempre de `adopt.db`, de modo que un cambio en el usuario se ve en seguida (RN-002, RNF-003).
- `adopt.view` (texto plano: `catalog`, `cards` o `map`) recuerda en qué vista de Explorar quedó la pestaña; «Explorar» vuelve a ella. Sin valor, o con uno ilegible, se muestra `cards` (Exploración).
- `adopt.passed`, `adopt.filters` y `adopt.view` se vacían al cerrar sesión.
- Si `adopt.session` apunta a un usuario que ya no existe, se descarta y la pestaña vuelve al acceso (D-32).

## 4. Entidades

### 4.1 User (ENT-01)

| Campo | Tipo | Oblig. | Valores y reglas |
|---|---|---|---|
| `name` | texto | Sí | 1 a 80 caracteres. |
| `phone` | texto o `null` | Condicional | Debe haber `phone` o `email`. |
| `email` | texto o `null` | Condicional | Idem. |
| `isSample` | booleano | Sí | `true` si viene de la semilla. |
| + control | | Sí | Sección 2. |

```json
{
  "id": "usr-marta",
  "name": "Marta Rojas",
  "phone": "+591 70000003",
  "email": null,
  "isSample": true,
  "version": 1,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "updatedBy": "system"
}
```

El contacto no se repite en otro usuario (IC-05, D-27). No hay rol ni contraseña (RN-003, D-01, D-24).

**Formato del contacto** (RF-002; aplica también a `contact` de la mascota, 4.2). El RF-002 pide rechazar formatos inválidos sin definirlos; se fija este mínimo:

| Dato | Formato válido | Para comparar (D-27, INV-05) |
|---|---|---|
| `phone` | Solo dígitos, espacios, `-`, `(`, `)` y un `+` inicial opcional; entre 7 y 15 dígitos. | Solo los dígitos. «+591 70000001» y «591-70000001» son el mismo. |
| `email` | `algo@dominio.ext`, sin espacios, hasta 120 caracteres. | En minúsculas. |

La comparación no equipara «70000001» con «+591 70000001» (no se infiere el prefijo del país).

### 4.2 Pet (ENT-02)

| Campo | Tipo | Oblig. | Valores y reglas |
|---|---|---|---|
| `ownerId` | texto | Sí | `id` de un User existente. |
| `name` | texto | Sí | 1 a 60 caracteres. |
| `species` | enumeración | Sí | `dog`, `cat` (RN-001). |
| `lifeStage` | enumeración | Sí | `puppy`, `young`, `adult`, `senior` (D-05). |
| `sex` | enumeración | Sí | `male`, `female`. |
| `description` | texto | Sí | 1 a 500 caracteres (por validar, PA-04). |
| `zoneId` | texto | Sí | `id` de una zona de `zones.json` (RN-014). |
| `contact` | objeto | Sí | `{ name, phone, email }`; `name` obligatorio y al menos `phone` o `email` (D-26, RN-015). |
| `size` | enumeración o `null` | No | `small`, `medium`, `large`. |
| `vaccinated` | enumeración o `null` | No | `yes`, `no`, `unknown`. |
| `sterilized` | enumeración o `null` | No | `yes`, `no`, `unknown`. |
| `goodWithKids` | enumeración o `null` | No | `yes`, `no`, `unknown`. |
| `goodWithPets` | enumeración o `null` | No | `yes`, `no`, `unknown`. |
| `available` | booleano | Sí | `true` al publicar (RN-021). |
| + control | | Sí | Sección 2. |

`null` significa «no se informó». `unknown` significa que el responsable dijo «no sabe». Son cosas distintas y la interfaz las muestra distinto.

```json
{
  "id": "pet-luna",
  "ownerId": "usr-ana",
  "name": "Luna",
  "species": "dog",
  "lifeStage": "adult",
  "sex": "female",
  "description": "Tranquila y cariñosa. Le gusta pasear.",
  "zoneId": "cochabamba--albarrancho",
  "contact": { "name": "Ana Flores", "phone": "+591 70000001", "email": null },
  "size": "medium",
  "vaccinated": "yes",
  "sterilized": "unknown",
  "goodWithKids": "yes",
  "goodWithPets": null,
  "available": true,
  "version": 1,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "updatedBy": "system"
}
```

El modelo **no** tiene dirección, coordenadas ni `photoIds`. La ubicación sale de `zoneId` y las fotos se buscan por `petId` (RNF-002, MD-03).

### 4.3 Photo (ENT-03)

| Campo | Tipo | Oblig. | Valores y reglas |
|---|---|---|---|
| `petId` | texto | Sí | `id` de una Pet existente. |
| `order` | entero ≥ 0 | Sí | La foto con `order` 0 es la principal. Único por mascota. |
| `kind` | enumeración | Sí | `static` (archivo empaquetado) o `data` (imagen subida por el usuario). |
| `src` | texto | Sí | Con `static`: ruta relativa, por ejemplo `seed/pets/pet-luna-1.jpg`. Con `data`: URL de datos JPEG, PNG o WebP ya reducida (D-40). |
| `alt` | texto | Sí | Texto alternativo (RNF-018). Si el usuario no lo escribe, se genera con el formato «{nombre}, {especie} {etapa} en {zona}» (por ejemplo «Luna, perra adulta en Albarrancho»). |
| + control | | Sí | Sección 2. |

```json
{
  "id": "pho-luna-1",
  "petId": "pet-luna",
  "order": 0,
  "kind": "static",
  "src": "seed/pets/pet-luna-1.jpg",
  "alt": "Luna, perra adulta de pelaje marrón",
  "version": 1,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "updatedBy": "system"
}
```

Las rutas `static` se resuelven contra la base de la aplicación, no contra la raíz del sitio.

### 4.4 Request (ENT-05)

| Campo | Tipo | Oblig. | Valores y reglas |
|---|---|---|---|
| `petId` | texto | Sí | `id` de una Pet existente. |
| `requesterId` | texto | Sí | `id` del User interesado. |
| `status` | enumeración | Sí | `pending`, `accepted`, `rejected` (RN-008). |
| `message` | texto o `null` | No | Hasta 300 caracteres (por validar, PA-04). |
| `closeReason` | enumeración o `null` | Condicional | `pet_adopted` («Mascota ya dada en adopción»), `pet_unavailable` («Mascota ya no disponible»). Solo si el **sistema** cerró la solicitud (RNF-028). |
| `resolvedAt` | fecha o `null` | Condicional | Momento en que pasó a `accepted` o `rejected`. |
| `seenByOwner` | booleano | Sí | Alimenta el aviso del responsable (RF-015). |
| `seenByRequester` | booleano | Sí | Alimenta el aviso de solicitudes resueltas del interesado (D-30). |
| + control | | Sí | Sección 2. |

```json
{
  "id": "req-marta-rocky",
  "petId": "pet-rocky",
  "requesterId": "usr-marta",
  "status": "pending",
  "message": "Tengo patio y mucho tiempo libre.",
  "closeReason": null,
  "resolvedAt": null,
  "seenByOwner": false,
  "seenByRequester": true,
  "version": 1,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "updatedBy": "usr-marta"
}
```

No hay campo de «quién resolvió»: lo indican `updatedBy` (el responsable o `"system"`) y `closeReason`.

**Indicadores de aviso:**

| Momento | `seenByOwner` | `seenByRequester` |
|---|---|---|
| Se crea la solicitud | `false` | `true` (no hay nada nuevo para el interesado) |
| El responsable la acepta o la rechaza | sin cambio | `false` |
| El sistema la cierra como rechazada | sin cambio | `false` |
| El responsable abre «Solicitudes recibidas» | `true` | sin cambio |
| El interesado abre «Mis solicitudes» | sin cambio | `true` |

El contador del responsable es la cantidad de solicitudes `pending` con `seenByOwner = false` sobre sus mascotas. El del interesado es la cantidad de solicitudes no `pending` con `seenByRequester = false`.

### 4.5 Favorite (ENT-06)

| Campo | Tipo | Oblig. | Valores y reglas |
|---|---|---|---|
| `userId` | texto | Sí | Quien marca. |
| `petId` | texto | Sí | Mascota marcada. |
| + control | | Sí | Sección 2. |

```json
{
  "id": "fav-marta-luna",
  "userId": "usr-marta",
  "petId": "pet-luna",
  "version": 1,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "updatedBy": "usr-marta"
}
```

Quitar un favorito **elimina** el registro (RF-013). Junto con quitar una foto al editar una mascota propia (siempre queda al menos una, INV-06), es el único borrado que el usuario puede provocar.

### 4.6 Zone (ENT-04)

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | texto | Estable. Forma: municipio y barrio en minúsculas, sin tildes, con guiones, separados por `--`. |
| `name` | texto | Nombre del barrio, con la codificación corregida. |
| `municipality` | texto | `Cochabamba` o `Tiquipaya`. |
| `province` | texto | `Cercado` o `Quillacollo`. |
| `lat` | número | Latitud del punto representativo, con 4 decimales. |
| `lng` | número | Longitud del punto representativo, con 4 decimales. |

```json
{
  "id": "cochabamba--albarrancho",
  "name": "ALBARRANCHO",
  "municipality": "Cochabamba",
  "province": "Cercado",
  "lat": -17.4272,
  "lng": -66.2445
}
```

Las zonas no llevan campos de control: son de solo lectura y vienen empaquetadas. No tienen contorno (se descarta al generarlas). Cuatro decimales equivalen a unos 10 metros, que es más fino que un barrio; el punto ya es una aproximación por construcción (RN-014). El proceso de generación está en [02-arquitectura, sección 7](02-arquitectura.md).

## 5. Relaciones

```mermaid
erDiagram
    USER ||--o{ PET : "publica (ownerId)"
    USER ||--o{ REQUEST : "solicita (requesterId)"
    USER ||--o{ FAVORITE : "marca (userId)"
    PET ||--|{ PHOTO : "tiene (petId)"
    PET ||--o{ REQUEST : "recibe (petId)"
    PET ||--o{ FAVORITE : "es marcada (petId)"
    ZONE ||--o{ PET : "ubica (zoneId)"
```

Todas las referencias son por `id`. No hay referencias circulares ni anidadas, salvo `contact` dentro de Pet.

## 6. Invariantes de integridad

Se comprueban al arrancar (sección 7) y se vuelven a comprobar en las pruebas tras cada operación y tras restaurar (RNF-032).

| ID | Invariante | Origen |
|---|---|---|
| INV-01 | Los `id` son únicos dentro de su colección. | IC-14, RNF-031 |
| INV-02 | `pet.ownerId` apunta a un usuario existente. | IC-01 |
| INV-03 | `pet.species` es `dog` o `cat`. | IC-03, RN-001 |
| INV-04 | `pet.zoneId` existe en `zones.json`. | IC-04, RN-014 |
| INV-05 | Todo usuario tiene `phone` o `email`; ningún contacto se repite en otro usuario (comparación normalizada, 4.1). | IC-05, D-27 |
| INV-06 | Toda mascota tiene al menos una foto, y sus `order` no se repiten. | IC-02, RN-015 |
| INV-07 | `photo.petId` apunta a una mascota existente. | IC-15 |
| INV-08 | Existe como máximo una solicitud por par (`requesterId`, `petId`), en cualquier estado. | IC-06, RN-007 |
| INV-09 | `request.requesterId` no es el responsable de la mascota. | IC-07, RN-004 |
| INV-10 | Una mascota tiene como máximo una solicitud `accepted`. | IC-10 |
| INV-11 | Una mascota con una solicitud `accepted` está en `available: false`, salvo que el responsable la haya vuelto a ofrecer (D-29). | IC-10 |
| INV-12 | Una mascota con `available: false` no tiene solicitudes `pending`. | IC-11, RN-010 |
| INV-13 | `closeReason` solo existe con `status: rejected`. Una `rejected` con `updatedBy: "system"` tiene `closeReason`. | IC-12, RNF-028 |
| INV-14 | `resolvedAt` es `null` si y solo si `status` es `pending`. | IC-09, RN-008 |
| INV-15 | Existe como máximo un favorito por par (`userId`, `petId`), y el usuario no es el responsable. | IC-13, RN-016 |
| INV-16 | Toda referencia (`petId`, `userId`, `requesterId`) apunta a un registro existente. | IC-15, RNF-032 |
| INV-17 | Todo registro tiene los cinco campos de control y `version ≥ 1`. | IC-16, RNF-027 |

Las invariantes INV-11 y INV-12 interactúan: tras reactivar una mascota con una solicitud aceptada, INV-11 deja de exigir `available: false` y la solicitud `accepted` se conserva sin cambios.

## 7. Validación al arrancar (RNF-034)

Los validadores viven en `domain/validation`, son funciones puras y no usan librerías (MD-06).

| Resultado | Condición | Acción |
|---|---|---|
| `empty` | No existe `adopt.db` | Cargar la semilla (RF-021, RN-020) |
| `valid` | Estructura correcta, `schemaVersion` conocido e invariantes cumplidas | Usar los datos |
| `corrupt` | JSON ilegible, campos ausentes, tipos erróneos, `schemaVersion` desconocido o invariante rota | Informar y ofrecer restaurar los datos de demostración |

Las dos claves se validan por separado, y además se comprueban entre sí (INV-06 y INV-07). Si solo `adopt.photos` falta o es ilegible, el resultado es `corrupt`: no se reconstruye en silencio.

## 8. Versionado del esquema

- `schemaVersion` vale `1`.
- Hoy no hay migraciones. Un valor distinto de `1` se trata como dañado y se ofrece restaurar.
- Si el modelo cambia después de la entrega, se sube el número y se añade una función de migración por salto, ejecutada una sola vez al arrancar, dentro de una transacción.

No se confunda con el campo `version` de cada registro, que controla modificaciones concurrentes (RN-018), ni con `rev`, que cuenta escrituras de `adopt.db`.

## 9. Datos de semilla (RF-021, D-36, H-02)

Archivos en `src/data/seed/`: `users.json`, `pets.json`, `photos.json`, `requests.json`, `favorites.json` y `zones.json` (este último, generado por el script). Cada uno es un arreglo con la forma de la sección 4.

Reglas de la semilla:

- Identificadores fijos y legibles: `usr-…`, `pet-…`, `pho-…`, `req-…`, `fav-…`. Así restaurar da siempre el mismo estado (RNF-035).
- Fechas fijas, `version: 1`, `updatedBy: "system"` (en solicitudes y favoritos, el usuario que los «hizo»).
- `isSample: true` en todos los usuarios.
- Fotos `kind: static` bajo `public/seed/pets/`. No consumen cuota de LocalStorage.
- Las `zoneId` se eligen entre ids reales de `zones.json` al generar la semilla.
- Todo texto es ficticio. Los nombres y descripciones son provisionales hasta resolver PA-11.

### 9.1 Composición propuesta

| Usuario | Papel en la demostración |
|---|---|
| Ana Flores (`usr-ana`) | Responsable de 4 mascotas |
| Luis Vargas (`usr-luis`) | Responsable de 8 mascotas |
| Marta Rojas (`usr-marta`) | Interesada: favoritos y tres solicitudes |
| Pablo Soliz (`usr-pablo`) | Usuario sin datos: sirve para recorrer el caso práctico desde cero |

| Mascota | Responsable | Especie | Etapa | Disponible | Nota |
|---|---|---|---|---|---|
| Luna | Ana | perro | adulto | Sí | Favorita de Marta |
| Max | Ana | perro | cachorro | Sí | |
| Michi | Ana | gato | joven | Sí | |
| Nina | Ana | gato | adulto | **No** | Dada en adopción a Marta |
| Rocky | Luis | perro | adulto | Sí | Solicitud pendiente de Marta |
| Toby | Luis | perro | senior | Sí | |
| Mia | Luis | gato | cachorro | Sí | Favorita de Marta |
| Simba | Luis | gato | adulto | Sí | |
| Coco | Luis | perro | joven | Sí | |
| Pelusa | Luis | gato | senior | Sí | |
| Bruno | Luis | perro | adulto | **No** | Retirada por el responsable; solicitud rechazada de Marta |
| Kira | Luis | perro | joven | Sí | |

| Solicitud | Estado | Cierre | Qué demuestra |
|---|---|---|---|
| Marta a Rocky | `pending` | — | Aviso al responsable y resolución |
| Marta a Nina | `accepted` | — | Contacto visible para el interesado (RN-006) |
| Marta a Bruno | `rejected` | Decisión del responsable (`closeReason: null`) | Estado final y bloqueo de nueva solicitud (RN-007) |

| Favorito | Qué demuestra |
|---|---|
| Marta, Luna | Favorito normal |
| Marta, Mia | Favorito normal |
| Marta, Nina | Favorito sobre mascota **no disponible**: aparece «ya no disponible» (RN-016) |

La semilla no incluye una solicitud cerrada por el sistema. Ese caso se demuestra en vivo: dos interesados piden la misma mascota y el responsable acepta a uno (CA-003).

Reparto por especie y etapa: 7 perros y 5 gatos; las cuatro etapas de vida están representadas. Las zonas se reparten entre al menos seis barrios distintos, incluido uno de Tiquipaya.

## 10. Tamaño estimado

Estimación sin fotos, con el volumen ampliado de RNF-012. Son órdenes de magnitud, no mediciones.

| Colección | Registros | Caracteres por registro | Total aproximado |
|---|---|---|---|
| `users` | 50 | 250 | 12 000 |
| `pets` | 200 | 900 | 180 000 |
| `requests` | 1 000 | 420 | 420 000 |
| `favorites` | 500 | 250 | 125 000 |
| **`adopt.db`** | | | **unos 740 000** |
| `photos` (metadatos, sin `src` de datos) | 400 | 330 | 130 000 |

`adopt.db` ocupa alrededor de la séptima parte de la cuota habitual de 5 millones de caracteres. Las fotos nuevas (unos 160 000 caracteres cada una, arquitectura 5.3) siguen siendo lo que más espacio consume. Hay margen para el volumen ampliado, pero RIE-01 se mantiene.

Los números se medirán con datos reales al construir la capa de datos. Si difieren mucho, se corrige esta tabla.

## 11. Trazabilidad

| Estructura | Entidad | Requisitos que la usan |
|---|---|---|
| `users[]` | ENT-01 | RF-001, RF-002, RF-016, RN-002, RN-003, IC-05 |
| `pets[]` | ENT-02 | RF-004 a RF-012, RN-001, RN-005, RN-006, RN-012 a RN-015, RN-021 |
| `pets[].contact` | ENT-02 | D-26, RN-006, RNF-001 |
| `pets[].zoneId` | ENT-02, ENT-04 | RF-011, RF-012, RN-014, RNF-002 |
| `pets[].available` | ENT-02 | RF-006, RF-018, RN-005, RN-009, RN-010, RN-013 |
| `photos[]` | ENT-03 | RF-004, RF-005, RF-008, RF-009, RN-015, RNF-013, RNF-018, D-40 |
| `requests[]` | ENT-05 | RF-014 a RF-019, RN-004, RN-007 a RN-011, RN-022, RNF-028 |
| `requests[].seenBy*` | ENT-05 | RF-015, D-30 |
| `favorites[]` | ENT-06 | RF-013, RN-016 |
| `zones.json` | ENT-04 | RF-004, RF-011, RF-012, RN-014, D-41 |
| `adopt.session` | ENT-07 | RF-003, RN-002, RNF-003 |
| `adopt.passed` | ENT-07 | RF-010, RN-017 |
| `adopt.filters` | ENT-07 | RF-012 |
| `adopt.view` | ENT-07 | VD-09 |
| Campos de control | todas | RF-023, RN-018, RN-022, RNF-027, RNF-030, RNF-031 |
| `rev` | contenedor | RF-020, RNF-029 |
| `schemaVersion` | contenedor | RF-021, RNF-034 |
| Semilla | todas | RF-021, RF-022, RN-019, RN-020, RNF-035, D-36 |

## 12. Decisiones adoptadas

| ID | Decisión | Alternativa | Impacto de cambiarla |
|---|---|---|---|
| MD-01 | Colecciones como arreglos | Mapas indexados por `id` | Bajo |
| MD-02 | Enumeraciones en inglés | Valores en español | Bajo, pero rompe la convención de código |
| MD-03 | La foto referencia a la mascota | La mascota lista los `id` de sus fotos | Medio: duplica datos entre dos claves |
| MD-04 | Datos del interesado no copiados a la solicitud | Copiar nombre y contacto al solicitar | Medio: mostraría datos viejos si el usuario cambia |
| MD-05 | Contacto anidado en la mascota | Referencia al usuario | Bajo; perdería el contacto por publicación (D-26) |
| MD-06 | Validación manual | Librería de esquemas | Bajo |
| MD-07 | Texto alternativo obligatorio en cada foto, con valor generado si falta | Opcional | Bajo |
| MD-08 | Dos indicadores de aviso (`seenByOwner`, `seenByRequester`) dentro de la solicitud | Colección de avisos aparte | Medio: duplicaría estado y complicaría la sincronización |
