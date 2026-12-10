# 02 — Arquitectura de la solución

| Campo | Valor |
|---|---|
| Versión | 0.2 (aprobada) |
| Estado | Las decisiones AD-01 a AD-16 están aprobadas. Si el código obliga a cambiar una, se actualiza primero este documento. |
| Entrada | [requisitos](requirements/00-business-overview.md), en especial [05](requirements/05-functional-requirements.md), [06](requirements/06-non-functional-requirements.md), [10](requirements/10-conceptual-data-model.md), [12](requirements/12-assumptions-and-constraints.md) (TEC-01 a TEC-08) y [13](requirements/13-open-questions.md) (D-01 a D-41) |
| Alcance | Tecnologías, estructura de archivos, módulos y responsabilidades. No incluye código. |

Los identificadores RF, RN, RNF, TEC, D y CA remiten a los documentos de requisitos. Los identificadores **AD-xx** son decisiones de arquitectura de este documento.

## 1. Restricciones que dan forma a la arquitectura

| Restricción | Origen | Consecuencia de diseño |
|---|---|---|
| Solo frontend, sin servidor ni base de datos | Visión, RNF-010 | Aplicación estática; los datos viven en el navegador. |
| LocalStorage como almacén compartido; SessionStorage para la sesión de cada pestaña | TEC-01, TEC-02 | Dos «mundos» de datos separados: compartido y por pestaña. |
| Los datos iniciales nunca pisan los guardados | TEC-03, RN-020 | Rutina de arranque con tres resultados: vacío, válido o dañado. |
| Sincronización con el evento `storage`, sin polling | TEC-04, RF-020 | La pestaña origen se actualiza a sí misma; las demás reaccionan al evento. |
| Ningún módulo toca el almacenamiento directamente | TEC-05, RNF-025 | Una sola capa de persistencia, con la regla comprobada por el linter. |
| `id`, `version`, `updatedAt`, `updatedBy`; control optimista | TEC-06, RN-018, RN-022 | Toda escritura pasa por un único motor de transacciones. |
| Operaciones multi-registro completas o ninguna | RNF-029 | El estado compartido se escribe en una sola clave, de una sola vez. |
| Contacto visible solo con solicitud aceptada | RN-006, RNF-001 | Se impone con tipos distintos, no solo con condiciones en la interfaz. |
| Tres vistas con los mismos componentes y acciones | RNF-024 | Una sola tarjeta y un solo conjunto de acciones. |
| Búsqueda en el cliente que imita un motor de búsqueda | TEC-08 | Módulo de búsqueda puro, con filtros y conteos por faceta. |
| Cuota de LocalStorage limitada | RIE-01, RNF-033 | Fotos de ejemplo como archivos estáticos; fotos nuevas comprimidas; aviso de espacio. |

## 2. Pila tecnológica propuesta

| ID | Elemento | Elección | Motivo |
|---|---|---|---|
| AD-01 | Lenguaje y base | **React**, **TypeScript** en modo estricto, **Vite** | Pila de la visión (TEC-07). Modo estricto para que los tipos protejan el modelo de dominio. |
| AD-02 | Estilos | **Tailwind CSS** con su plugin para Vite | Pila de la visión. Los componentes base se construyen sobre él. |
| AD-03 | Rutas | **React Router** con enrutado por *hash* | Sitio estático sin configuración de servidor; cada pestaña tiene su propia dirección. |
| AD-04 | Estado | Almacén propio y `useSyncExternalStore` de React. Sin Redux ni librerías de estado. | La fuente de verdad ya es la capa de persistencia con `subscribe`; otra capa duplicaría el estado. |
| AD-05 | Mapa | **Leaflet** con **react-leaflet**, teselas de OpenStreetMap | Pila de la visión (INT-01). Un marcador por zona (AD-15). |
| AD-06 | Iconos | **Lucide React** | Pila de la visión. |
| AD-07 | Gesto de deslizar | *Pointer Events* propios, sin librería, con botones equivalentes | RNF-019 exige alternativa con botón; el gesto es pequeño y evita una dependencia. |
| AD-08 | Pruebas | **Vitest**, **Testing Library** y **Playwright** | Vitest para dominio, búsqueda y capa de datos. Playwright es necesario para CA-001, que exige **dos pestañas** reales. |
| AD-09 | Calidad | **ESLint** (con regla que prohíbe `localStorage` y `sessionStorage` fuera de dos carpetas) y comprobación de tipos | Hace verificable RNF-025 y RNF-003. |
| AD-10 | Textos de interfaz | Un solo archivo de textos en español, sin librería de internacionalización | RNF-014. Un solo idioma; no hay traducción prevista. |
| AD-11 | Datos de zonas | Script que transforma `barrios_cochabamba.json` en un catálogo reducido (sección 7) | D-41. El archivo original pesa 4,3 MB. |

No se añaden librerías de formularios, de validación, de componentes ni de fechas. Las versiones exactas se fijan al crear el proyecto, comprobando que `react-leaflet` sea compatible con la versión de React instalada.

## 3. Vista general por capas

```mermaid
flowchart TD
    UI["features/ y components/<br/>pantallas y componentes"]
    HOOKS["hooks/<br/>lectura reactiva de datos y sesión"]
    SVC["services/<br/>casos de uso: publicar, solicitar, resolver..."]
    DOM["domain/<br/>tipos, reglas y validaciones puras"]
    SRCH["search/<br/>motor de filtros y facetas"]
    DATA["data/<br/>transacciones, repositorios, semilla, sincronización"]
    ADP["data/storage/<br/>adaptador de LocalStorage"]
    SES["session/<br/>SessionStorage de la pestaña"]

    UI --> HOOKS
    UI --> SVC
    HOOKS --> DATA
    HOOKS --> SRCH
    HOOKS --> SES
    SVC --> DOM
    SVC --> DATA
    SVC --> SES
    SRCH --> DOM
    DATA --> DOM
    DATA --> ADP
```

Reglas de dependencia (se comprueban con el linter):

1. `domain/` no importa nada de React, del almacenamiento ni de otras capas.
2. Solo `data/storage/` usa `localStorage`, y solo `session/` usa `sessionStorage` (RNF-025, RNF-003).
3. Las pantallas nunca escriben datos: llaman a un servicio. Los servicios son la única vía de escritura.
4. Los componentes de `components/` no conocen servicios ni datos: reciben todo por propiedades.

## 4. Estructura de archivos

```
proyecto-final-1/
├── data/source/barrios_cochabamba.json   # origen de las zonas (se mueve desde src/data/ en IMP-03)
├── scripts/build-zones.mjs               # genera src/data/seed/zones.json
├── public/seed/pets/                     # fotos de ejemplo como archivos estáticos
├── e2e/                                  # pruebas Playwright con dos pestañas
├── src/
│   ├── main.tsx · App.tsx · routes.tsx
│   ├── app/                              # proveedores, guardia de sesión, límite de errores
│   ├── domain/
│   │   ├── types.ts                      # User, Pet, Photo, Zone, AdoptionRequest, Favorite
│   │   ├── views.ts                      # PublicPet, PetWithContact y funciones que los producen
│   │   ├── rules/                        # una función pura por regla RN
│   │   ├── validation/                   # validadores de formularios (RN-001, RN-015)
│   │   └── errors.ts                     # DomainError y sus tipos
│   ├── data/
│   │   ├── storage/                      # StorageAdapter, LocalStorageAdapter, MemoryAdapter
│   │   ├── db/                           # esquema, instantánea, motor de transacciones, canal de sincronización
│   │   ├── repositories/                 # users, pets, photos, requests, favorites
│   │   ├── seed/                         # users.json, pets.json, photos.json, requests.json, favorites.json, zones.json
│   │   ├── zones/                        # catálogo de zonas (solo lectura)
│   │   └── persistence.ts                # fachada: get, getById, create, update, delete, subscribe, reset
│   ├── session/                          # sesión de la pestaña, mascotas «pasadas», filtros
│   ├── services/                         # authService, petService, photoService,
│   │                                     # adoptionService, favoriteService, noticeService, demoService
│   ├── search/                           # motor de búsqueda: consulta, filtros, facetas, normalización de texto
│   ├── hooks/                            # useSession, usePets, useRequests, useNotices, useSearch...
│   ├── features/
│   │   ├── auth/                         # acceso simulado y registro
│   │   ├── home/                         # portada pública de inicio y carrusel de fotos (VD-24)
│   │   ├── pets/                         # publicar, editar, «Mis mascotas»
│   │   ├── browse/                       # catálogo, exploración, mapa, filtros, selector de vista
│   │   ├── pet-detail/                   # perfil detallado
│   │   ├── requests/                     # recibidas, mías, resolver
│   │   ├── favorites/                    # mis favoritos
│   │   └── demo/                         # restaurar datos de demostración
│   ├── components/                       # PetCard, PetActions, StatusBadge, ContactCard, Dialog, Toast, EmptyState...
│   ├── i18n/es.ts                        # todos los textos al usuario
│   └── lib/                              # id, reloj, imagen (canvas), formato de fechas
└── docs/
```

Las pruebas unitarias viven junto al archivo que prueban (`*.test.ts`). `e2e/` contiene solo pruebas de extremo a extremo.

## 5. Modelo de almacenamiento

### 5.1 Claves

La forma exacta de cada clave está en [03-modelo-de-datos](03-modelo-de-datos.md).

| Almacén | Clave | Contenido | Compartido |
|---|---|---|---|
| LocalStorage | `adopt.db` | `{ schemaVersion, rev, users, pets, requests, favorites }` | Sí |
| LocalStorage | `adopt.photos` | `{ schemaVersion, photos }`: arreglo de fotos, cada una con `petId` | Sí |
| SessionStorage | `adopt.session` | `{ userId }`: usuario activo de esta pestaña | No |
| SessionStorage | `adopt.passed` | Arreglo de `id` de mascotas «pasadas» en esta pestaña (RN-017) | No |
| SessionStorage | `adopt.filters` | `{ species, lifeStage, zoneId }` de esta pestaña (RF-012) | No |
| SessionStorage | `adopt.view` | Última vista de Explorar de esta pestaña (`catalog`, `cards` o `map`); por defecto `cards` (Exploración) | No |

Las zonas no se guardan: son un catálogo de referencia empaquetado con la aplicación (ENT-04, D-41).

### 5.2 Por qué una sola clave para los datos y otra para las fotos (AD-12)

- **Una clave para usuarios, mascotas, solicitudes y favoritos.** Aceptar una solicitud cambia varios registros a la vez (RN-009). Escribir una sola clave en una sola llamada es lo más cercano a una transacción que ofrece LocalStorage. Con varias claves, un fallo a mitad dejaría datos inconsistentes (RNF-029, RNF-032). El volumen previsto (200 mascotas, 50 usuarios, 1 000 solicitudes, RNF-012) pesa pocos cientos de KB sin fotos.
- **Fotos en una clave aparte.** Las fotos pesan mucho más que el resto. Si fueran en la misma clave, cada «Me gusta» reescribiría megabytes y cada pestaña volvería a analizarlos al recibir el evento. Separadas, un cambio de datos es barato y un error de cuota por fotos no daña el resto.
- **Publicar una mascota escribe dos claves.** Se guardan primero las fotos y luego los datos. Si la segunda escritura falla, se deshace la primera. Es una compensación manual, y está acotada a un único caso.

### 5.3 Presupuesto de espacio

La cuota de LocalStorage ronda los 5 millones de caracteres por origen. Una foto en base 64 ocupa alrededor de 4/3 de su tamaño en bytes.

| Concepto | Estimación |
|---|---|
| Datos de las cuatro colecciones con volumen ampliado | Menos de 1 millón de caracteres |
| Foto nueva tras reducir a 1 280 px y recomprimir (D-40), objetivo de unos 120 KB | Unos 160 000 caracteres |
| Fotos nuevas que caben antes de agotar la cuota | Alrededor de 20 a 25 |
| Fotos de ejemplo | **No ocupan cuota**: son archivos estáticos en `public/seed/` |

Es suficiente para la demostración, pero no para un uso real. El riesgo se mantiene como RIE-01. Medidas: el servicio de fotos ajusta la calidad hasta alcanzar el tamaño objetivo; el almacén calcula el uso y avisa al pasar del 80 %; si la cuota se agota, la operación falla entera con un mensaje claro y no se pierde nada (RNF-033). Si en la práctica no alcanza, el almacén de fotos se puede pasar a IndexedDB cambiando solo su repositorio, porque nadie más accede a él.

## 6. Capa de datos

### 6.1 Adaptador de almacenamiento

Interfaz mínima de lectura, escritura y borrado de claves de texto, con una implementación sobre LocalStorage y otra en memoria para pruebas. Es el único archivo que conoce el navegador. Captura el error de cuota y lo convierte en un error de dominio de «almacenamiento lleno». También informa del espacio usado y de la capacidad estimada (5 millones de caracteres, porque el navegador no la expone), que alimenta el aviso del 80 %.

### 6.2 Fachada de persistencia (TEC-05)

Expone, por colección: `get`, `getById`, `create`, `update`, `delete`, `subscribe` y, para todo el sistema, `reset`. Los módulos solo conocen esta fachada y los repositorios que cuelgan de ella.

| Operación | Comportamiento |
|---|---|
| `create` | Asigna `id` único, `version = 1`, fechas y `updatedBy`. |
| `update(id, cambios, versionEsperada)` | Falla con conflicto si la versión actual no coincide (RN-018). Si coincide, incrementa `version` y actualiza `updatedAt` y `updatedBy`. |
| `delete` | Ningún servicio elimina mascotas (RN-013). Solo la usan `favoriteService`, al quitar un favorito (RF-013), `photoService`/`petService`, al quitar una foto de una mascota propia (siempre queda al menos una, INV-06), y `reset`. |
| `subscribe` | Avisa de cambios propios y ajenos con la misma firma (sección 6.4). |
| `reset` | Reemplaza todo por los datos iniciales en una sola escritura (RF-022, RNF-035). |

### 6.3 Motor de transacciones

Toda escritura de varios pasos pasa por una función única (`transact`). Su secuencia, ejecutada de forma síncrona:

1. Lee la clave `adopt.db` y la valida.
2. Copia el estado y ejecuta la operación sobre la copia. La operación puede lanzar un error de dominio (por ejemplo, «Esta mascota ya no está disponible»); en ese caso no se escribe nada.
3. Vuelve a leer `rev` y comprueba que nadie escribió entre medias.
4. Escribe la clave completa con `rev + 1`.
5. Actualiza el estado en memoria y avisa a los suscriptores.

Un servicio como «aceptar solicitud» es una sola transacción que modifica la solicitud, la mascota y las demás solicitudes pendientes (RF-017, RF-018, RN-009). Los pasos 1 a 4 ocurren dentro de la misma tarea del navegador, por lo que en la práctica no hay intercalado entre pestañas. LocalStorage no ofrece bloqueos ni transacciones (TEC-06), y este diseño no los supone: lo que garantiza es que la escritura es una sola.

Cuando una operación toca las dos claves (editar una mascota con sus fotos, `transactAll`), primero se escribe `adopt.db` y después `adopt.photos`; si la segunda escritura falla, se repone la primera. El control de versión de la mascota se comprueba antes de tocar nada, de modo que un conflicto no deja rastro.

**Dos niveles de control de versión:**

- **Edición de un registro (RN-018):** el formulario recuerda la `version` con la que abrió el registro y la envía al guardar. Si cambió, se rechaza con «Este registro fue modificado en otra sesión» y se ofrece cargar la versión actual.
- **Acción que depende de un estado (RN-022, RN-011):** la transacción verifica el estado **fresco** dentro de la propia operación (¿sigue disponible?, ¿sigue pendiente?, ¿ya existe una solicitud?), no el que mostraba la pantalla.

### 6.4 Sincronización entre pestañas (RF-020)

| Pestaña | Qué ocurre |
|---|---|
| Origen del cambio | Tras escribir, la propia transacción actualiza el estado en memoria y notifica. El evento `storage` **no** se dispara en esta pestaña. |
| Otras pestañas | Un único oyente del evento `storage` detecta la clave modificada, la relee, valida y reemplaza el estado en memoria. Notifica a los mismos suscriptores. |

No hay *polling*. Una sola instancia del oyente vive en `data/db/`; ningún componente escucha `storage` por su cuenta. El borrado total de LocalStorage (`key = null`) se trata como un restablecimiento externo.

**Formularios en curso:** las pantallas guardan lo escrito en estado propio y no lo derivan del almacén, por lo que una actualización ajena no lo borra (RF-020). Si el registro que se edita cambió en otra pestaña, se muestra un aviso no intrusivo; el choque real se resuelve al guardar (RN-018).

### 6.5 Arranque y datos dañados (RF-021, RNF-034)

```mermaid
flowchart TD
    A[Abrir la aplicación] --> B{Hay datos guardados?}
    B -- No --> C[Cargar semilla y guardar con rev 1]
    B -- Si --> D{Se pueden leer y son validos?}
    D -- Si --> E[Usar los datos guardados]
    D -- No --> F[Mostrar aviso y ofrecer restaurar datos de demostracion]
    C --> G[Mostrar la aplicacion]
    E --> G
    F -- Restaurar --> C
```

La semilla **nunca** se mezcla con datos guardados (RN-020). Los identificadores de la semilla son fijos, de modo que restaurar produce siempre el mismo estado y sin referencias huérfanas (RNF-032, RNF-035).

### 6.6 Identificadores y reloj

Los identificadores son UUID generados con la API del navegador, nunca posiciones en una lista (RNF-031). Las fechas salen de un módulo `lib/clock`, que las pruebas pueden fijar.

## 7. Zonas de Cochabamba (D-41)

`scripts/build-zones.mjs` se ejecuta a mano (`npm run build:zones`) y genera `src/data/seed/zones.json`, que se versiona. El resultado es de unas decenas de KB frente a los 4,3 MB del origen.

| Paso | Detalle |
|---|---|
| 1. Leer | `data/source/barrios_cochabamba.json` (509 registros, MultiPolygon). |
| 2. Corregir nombres | Recodificar los 25 registros (16 nombres distintos) con codificación dañada («URKUPIÃ‘A» a «URKUPIÑA»). |
| 3. Unir | Agrupar por municipio y nombre: quedan 453 zonas. Un barrio con varias piezas es una sola zona. |
| 4. Punto representativo | Calcular un punto **dentro** del polígono (el de mayor área si hay varios), no el centro del rectángulo envolvente, que puede caer fuera del barrio. Se redondea a pocos decimales: es aproximado a propósito (RN-014). |
| 5. Salida | `{ id, name, municipality, province, lat, lng }` por zona. El id es un texto estable, por ejemplo `cochabamba--albarrancho`. Sin contornos. |
| 6. Verificar | El script falla si queda una zona sin punto, un id repetido o un nombre con caracteres dañados. |

El catálogo se importa como módulo y se expone por `data/zones/` en modo solo lectura, con búsqueda por texto sin tildes ni mayúsculas. Como son 453 zonas, tanto el filtro como el campo del formulario usan un **selector con búsqueda** (`ZoneCombobox`), accesible con teclado (RNF-018).

## 8. Búsqueda (RF-012, TEC-08)

`search/` es un módulo puro, sin React ni almacenamiento, con forma similar a la de un motor de búsqueda real:

| Elemento | Detalle |
|---|---|
| Consulta | `{ filters: { species?, lifeStages?, zones? }, sort }`. Un filtro admite un valor o varios (combinados con «o»); los filtros entre sí se combinan con «y». Hoy la interfaz ofrece un valor por filtro. |
| Resultado | `{ total, hits, aggregations }`, con conteos por especie, etapa de vida y zona. |
| Orden | Más recientes primero (RF-012). |
| Candidatas | Antes de filtrar, el servicio quita las no disponibles y las propias (RN-005, D-28). El motor no conoce esas reglas: recibe una lista ya elegible. |
| Texto | La consulta ya reserva un campo de texto sin efecto, para COULD-01. |

Las tres vistas consumen el mismo resultado, con los filtros guardados en `adopt.filters`. La exploración aplica además su cola propia: sin pasadas, sin favoritas y sin solicitud previa del usuario (D-31).

## 9. Protección del contacto (RN-006, RNF-001)

El contacto del responsable no se oculta con condiciones en pantalla: **ni siquiera llega** a los componentes que no deben verlo.

| Tipo | Contenido | Quién lo recibe |
|---|---|---|
| `PublicPet` | Todos los datos de la mascota **sin** contacto | Tarjeta, catálogo, exploración, mapa, perfil |
| `PetWithContact` | `PublicPet` más contacto | Solo `ContactCard`, y solo si el usuario es el responsable (ve su propio contacto) o tiene una solicitud **Aceptada** |

Una única función de dominio decide qué tipo corresponde. Los componentes de tarjeta solo aceptan `PublicPet`, de modo que el compilador impide mostrar el contacto por error. La función se cubre con pruebas para cada estado de solicitud (Pendiente, Rechazada, Aceptada) y para cada tipo de usuario.

Como los datos están en el navegador, esto es una protección de interfaz y no de seguridad (RIE-03, D-37).

## 10. Componentes y responsabilidades

### 10.1 Servicios (casos de uso)

| Servicio | Responsabilidad | RF |
|---|---|---|
| `authService` | Listar usuarios de ejemplo, registrar con datos mínimos, abrir y cerrar la sesión de la pestaña, invalidar la sesión si su usuario ya no existe (D-32). | 001, 002, 003 |
| `petService` | Publicar, editar con versión, cambiar disponibilidad y listar «Mis mascotas». Verifica que solo el responsable actúe (RN-012). Al marcar no disponible con pendientes, cierra las pendientes en la misma transacción (RN-010). | 004 a 007 |
| `photoService` | Validar formato y peso, reducir y recomprimir con *canvas* (D-40), calcular uso de espacio. | 004, 005 |
| `adoptionService` | Solicitar (RN-004, RN-007, RN-011), aceptar, rechazar, cierre automático (RN-009, RN-010) y consultas de solicitudes recibidas y propias. | 014, 016 a 019 |
| `favoriteService` | Marcar y desmarcar (RN-016); impide favoritar lo propio. | 013 |
| `noticeService` | Calcula los contadores de solicitudes nuevas para el responsable y de resueltas no vistas para el interesado, y las marca como vistas. | 015, 019 |
| `demoService` | Restaurar datos de demostración con confirmación previa (RN-019). | 022 |
| `browseService` | Solo lectura (no escribe). Arma las candidatas por usuario y aplica el motor de búsqueda; lo invoca `useBrowse`. | 008, 010, 011, 012 |

Los avisos **no** tienen almacén propio: se derivan de las solicitudes (`seenByOwner`, `seenByRequester`, ENT-05). Así se sincronizan solos entre pestañas.

### 10.2 Pantallas (`features/`)

| Módulo | Pantallas | Responsabilidad | RF |
|---|---|---|---|
| `auth` | `LoginPage`, `UserPicker`, `RegisterForm` | Elegir un usuario de ejemplo o registrarse. Es lo único accesible sin sesión (RN-002). Ofrece también restaurar datos. | 001, 002, 022 |
| `pets` | `PublishPetPage`, `EditPetPage`, `MyPetsPage`, `PetForm`, `PhotoUploader`, `ZoneCombobox` | Formulario único en una pantalla (RNF-015), con aviso de conflicto y de espacio. | 004 a 007 |
| `browse` | `BrowseLayout`, `CatalogView`, `CoverFlowView`, `MapView`, `FilterBar` | Presentar los resultados de búsqueda en tres vistas. El selector de vista y los filtros son comunes. | 008, 010 a 012 |
| `pet-detail` | `PetDetailPage` | Perfil completo y acciones. Muestra `ContactCard` solo si corresponde. | 009 |
| `requests` | `ReceivedRequestsPage`, `MyRequestsPage`, `RequestDialog`, `ResolveDialog` | Enviar, resolver y consultar solicitudes, con confirmaciones (RNF-016). | 014, 016, 017, 019 |
| `favorites` | `FavoritesPage` | Lista con la marca «ya no disponible». | 013 |
| `demo` | `RestoreDemoDialog` | Advertencia y confirmación de la restauración. | 022 |

### 10.3 Componentes compartidos (`components/`)

| Componente | Responsabilidad |
|---|---|
| `PetCard` | Tarjeta única de las tres vistas (RNF-024). Recibe `PublicPet`. Variantes de tamaño, no de comportamiento. |
| `PetActions` | «Me gusta», «Pasar» (solo en exploración) y «Quiero adoptar». Una sola implementación; oculta o desactiva según la mascota y el usuario (RN-004, RN-005). |
| `StatusBadge` | Estado de la solicitud con texto e icono, nunca solo color (RNF-020). |
| `ContactCard` | Único lugar donde se muestra un contacto. |
| `AppShell`, `NavBar`, `NoticeBadge` | Estructura, navegación y contadores en vivo (RF-015). |
| `Dialog`, `ConfirmDialog`, `Toast` | Confirmaciones con explicación (RNF-016) y avisos. |
| `EmptyState`, `ErrorState`, `Skeleton` | Estados de vacío, error y carga en toda vista (RNF-017). |
| `ConflictBanner` | Variante de `Banner` para «modificado en otra sesión» con acción de recargar (RN-018). El catálogo completo de componentes visuales (`CoverFlow`, `PhotoGallery`, `FilterBar`, `ViewSwitcher`, `IconButton`, `BottomBar`, `Banner`...) está en [04-prototipado-visual, sección 10](04-prototipado-visual.md). |
| `Field`, `Button`, `Select`, `Combobox` | Controles accesibles reutilizables (RNF-018). |

### 10.4 Hooks (`hooks/`)

Son la única forma en que una pantalla lee datos: suscripciones a la fachada mediante `useSyncExternalStore`. `useSession` expone el usuario activo; `usePets`, `useRequests`, `useFavorites` y `useNotices` exponen datos ya derivados; `useBrowse` (en `features/browse/`, porque los hooks no pueden importar servicios) combina filtros y candidatas; `useStorageUsage` alimenta el aviso de espacio.

## 11. Flujos clave

### 11.1 Aceptar una solicitud (RF-017, RF-018, RN-009, RN-022)

```mermaid
sequenceDiagram
    actor R as Responsable (pestaña A)
    participant UI as ReceivedRequestsPage
    participant S as adoptionService
    participant T as transact
    participant L as LocalStorage
    actor I as Interesado (pestaña B)

    R->>UI: Dar en adopcion + confirmar
    UI->>S: accept(requestId, versionEsperada)
    S->>T: ejecutar operacion
    T->>L: leer adopt.db
    T->>T: la solicitud sigue Pendiente? el actor es el responsable?
    T->>T: solicitud a Aceptada, mascota a no disponible, otras pendientes a Rechazadas con motivo
    T->>L: escribir adopt.db con rev + 1
    T-->>UI: estado en memoria actualizado
    L-->>I: evento storage
    I->>I: releer, notificar, mostrar contacto
```

Si la solicitud ya no estaba pendiente o la versión cambió, la transacción lanza un error de dominio, no escribe y la pantalla muestra el aviso y se actualiza (RN-022).

### 11.2 Quiero adoptar (RF-014)

Dentro de una transacción: la mascota existe y está disponible (RN-011); el usuario no es el responsable (RN-004); no existe solicitud previa del usuario para esa mascota en ningún estado (RN-007). Si todo se cumple, crea la solicitud Pendiente con `seenByOwner = false`. Cualquier fallo devuelve un mensaje en español y refresca la vista.

### 11.3 Restaurar datos (RF-022)

`demoService.reset` reemplaza `adopt.db` y `adopt.photos` con la semilla. Las demás pestañas reciben el evento. Si el usuario de la sesión de una pestaña ya no existe, `authService` la devuelve a la pantalla de acceso con un aviso (D-32).

## 12. Trazabilidad, orden de construcción y decisiones por confirmar

### 12.1 Orden de construcción

Sigue las olas de [15](requirements/15-mvp-and-roadmap.md); la arquitectura las ordena así:

| Ola | Construir | Verifica |
|---|---|---|
| 0 | Proyecto Vite, linter con reglas de capas, script de zonas, textos y tipos de dominio | Compila, lint y pruebas vacías en verde |
| 1 | `data/` completo, semilla, `session/`, `authService`, acceso, sincronización | CA-013, CA-014, CA-015, CA-018, CA-021 |
| 2 | `petService`, `photoService`, formularios y «Mis mascotas» | CA-017, CA-019, CA-022 |
| 3 | `search/`, `PetCard`, catálogo, perfil, `ZoneCombobox`, filtros | CA-009 (catálogo) |
| 4 | `adoptionService`, avisos, solicitudes recibidas y propias, contacto | **CA-001 a CA-008** (hito de MVP) |
| 5 | Exploración, mapa, favoritos, restaurar | CA-009 a CA-012, CA-016, CA-020 |
| 6 | Medición de RNF-006 y RNF-007, ajustes y revisión final | Repaso de CA-001 a CA-022 |

### 12.2 Cobertura de requisitos no funcionales

| RNF | Dónde se cumple |
|---|---|
| RNF-001, RNF-002 | Tipos `PublicPet` y `PetWithContact`; el modelo no tiene campos de ubicación exacta |
| RNF-003, RNF-025 | Regla de linter y carpetas únicas para cada almacenamiento |
| RNF-004 | React escapa el texto; se prohíbe `dangerouslySetInnerHTML` por linter |
| RNF-007, RNF-023 | Oyente único de `storage`, sin *polling* |
| RNF-013, RNF-033 | `photoService`, uso de espacio, error de cuota convertido en mensaje |
| RNF-024 | `PetCard` y `PetActions` únicos |
| RNF-027, RNF-030, RNF-031 | Fachada de persistencia y control de versión |
| RNF-029, RNF-032, RNF-035 | `transact` en una sola clave, semilla con ids fijos |
| RNF-034 | Flujo de arranque con datos dañados |

### 12.3 Decisiones adoptadas y su alternativa

| ID | Decisión | Alternativa | Impacto de cambiarla |
|---|---|---|---|
| AD-03 | Rutas por *hash* | Rutas normales, que exigen configurar el servidor para el sitio estático | Bajo |
| AD-04 | Almacén propio con `useSyncExternalStore` | Librería de estado | Medio: duplicaría el estado |
| AD-08 | Playwright para pruebas con dos pestañas | Probar solo con simulación de eventos | CA-001 quedaría sin prueba real |
| AD-12 | Una clave de datos y otra de fotos, con fotos en LocalStorage | Fotos en IndexedDB | Bajo ahora (un repositorio); alto si se descubre tarde |
| AD-13 | Filtros y «pasadas» en SessionStorage de la pestaña | Filtros en la dirección | Bajo |
| AD-14 | Selector con búsqueda para las 453 zonas, cada opción con barrio y municipio (15 nombres se repiten entre Cochabamba y Tiquipaya); un valor por filtro en la interfaz | Lista corta de zonas agrupadas | Medio en usabilidad |
| AD-15 | El mapa muestra **un marcador por zona** con el número de mascotas y una lista al abrirlo | Dispersar marcadores alrededor del punto | Respeta RN-014: nunca sugiere una ubicación más exacta que la zona |
| AD-16 | Fotos de ejemplo como archivos estáticos con licencia libre o generadas | Incrustarlas en el JSON de semilla, que consumiría cuota | Alto en espacio |

### 12.4 Asuntos que dependen del cliente

- **PA-11:** nombres, descripciones y fotos de los usuarios y mascotas de ejemplo. Hasta entonces se usan datos ficticios y fotos de marcador.
- **PA-12:** si no hay internet en la demostración, el mapa base no cargará (RNF-011). La plataforma sigue operativa, pero el mapa quedaría sin teselas.
