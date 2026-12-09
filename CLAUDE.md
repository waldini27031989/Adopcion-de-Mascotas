# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado actual

El repositorio aún no tiene código ni `package.json`: solo documentación y el archivo de datos `barrios_cochabamba.json` (hoy en `src/data/`; se moverá a `data/source/` en IMP-03). No hay comandos de build, lint o test definidos; agregarlos aquí cuando se cree el proyecto Vite.

La fuente de verdad del alcance es [docs/01-vision-y-alcance.md](docs/01-vision-y-alcance.md), actualizado con las decisiones del levantamiento. Los requerimientos se están generando en [docs/requirements/](docs/requirements/00-business-overview.md) (archivos 00 a 15). El registro de decisiones vigentes (D-01 a D-41) está en `docs/requirements/13-open-questions.md`. Leer ambos antes de proponer funcionalidades. La identidad visual (paleta Acid Lime / Plum / Chalk / Black, estilo Cover Flow, navegación, wireframes y componentes) está en [docs/04-prototipado-visual.md](docs/04-prototipado-visual.md).

Diseño técnico aprobado, que se debe seguir al construir:

- [docs/02-arquitectura.md](docs/02-arquitectura.md): pila tecnológica (AD-01 a AD-16), capas, estructura de archivos, servicios, componentes y orden de construcción por olas.
- [docs/03-modelo-de-datos.md](docs/03-modelo-de-datos.md): estructura JSON exacta, campos de control, invariantes INV-01 a INV-17 y composición de la semilla.

- [docs/05-plan-de-implementacion.md](docs/05-plan-de-implementacion.md): plan de construcción en 20 iteraciones (IMP-01 a IMP-20), una funcionalidad por vez, y fases de pruebas, auditoría, documentación y despliegue en GitHub Pages. Seguir su plantilla y su definición de terminado.

Si el código y estos documentos discrepan, o hay que cambiar una decisión, actualizar primero el documento y avisar al usuario.

## Convenciones del repositorio

- Toda la documentación va en `docs/`, excepto el `README.md`. Los archivos llevan prefijo numérico (`01-`, `02-`, ...) para mantener el orden.
- La documentación y los textos de interfaz/errores para el usuario van en español; comentarios de código, nombres de tests y logs de desarrollo, en inglés (según el CLAUDE.md global).

## Proyecto: plataforma web de adopción de mascotas

Demo **solo frontend** (sin backend ni base de datos): React + TypeScript + Vite + Tailwind CSS, Leaflet/OpenStreetMap para el mapa y Lucide React para iconos.

Decisiones de arquitectura que condicionan el diseño:

- **Datos**: los archivos JSON de `src/data/seed/` son solo los datos iniciales. Se conservan en el navegador (LocalStorage) y nunca sobrescriben lo ya persistido al recargar. Los módulos no acceden a LocalStorage directamente: usan una capa de persistencia con `get`, `getById`, `create`, `update`, `delete`, `subscribe` y `reset`. Solo `data/storage/` puede usar `localStorage` y solo `session/` puede usar `sessionStorage` (regla de linter).
- **Claves de almacenamiento**: `adopt.db` (usuarios, mascotas, solicitudes y favoritos en una sola clave, para que las operaciones multi-registro se escriban de una vez) y `adopt.photos` (fotos, aparte). En SessionStorage: `adopt.session`, `adopt.passed`, `adopt.filters`. Toda escritura de varios pasos pasa por el motor de transacciones (`transact`); los servicios son la única vía de escritura.
- **Modelo**: colecciones como arreglos; valores de enumeración en inglés en los datos (`dog`, `cat`, `puppy`, `pending`...), etiquetas en español en `i18n/es.ts`. La disponibilidad es el booleano `available`. Todo registro modificable lleva `id`, `version`, `createdAt`, `updatedAt` y `updatedBy`.
- **Multiusuario simulado**: la sesión de cada pestaña vive en SessionStorage (nunca en LocalStorage, para no compartir identidad). Las pestañas se sincronizan con el evento `storage` (sin polling); la pestaña que origina el cambio actualiza su propio estado. Registros con `id` único, `version`, `updatedAt` y `updatedBy`, con control optimista de versión.
- **Acceso**: sin contraseña. Al abrir una pestaña se elige un usuario de ejemplo o se registra uno con datos mínimos (nombre y teléfono o correo). No hay navegación anónima.
- **Búsqueda**: filtrado por especie, etapa de vida (cachorro, joven, adulto, senior) y zona, aplicado a las tres vistas, con un módulo `search/` puro que imita Elasticsearch (consulta, resultado con conteos por faceta). No usar un servidor ni servicio de búsqueda real.
- **Zonas**: son los 453 barrios de Cochabamba y Tiquipaya (D-41), generados una vez con `scripts/build-zones.mjs` a partir de `barrios_cochabamba.json`. El catálogo (`zones.json`) no lleva contornos, es de solo lectura y no se guarda en LocalStorage. La mascota guarda solo `zoneId`. El filtro y el formulario usan un selector con búsqueda por texto.
- **Fotos**: JPEG, PNG o WebP, hasta 5 MB, reducidas a 1280 px y recomprimidas al subir (D-40). Las fotos de ejemplo son archivos estáticos en `public/seed/` y no consumen cuota de LocalStorage.
- **Contacto protegido por tipos**: los componentes de tarjeta solo reciben `PublicPet` (sin contacto). Solo `ContactCard` recibe `PetWithContact`, y solo para el responsable o para quien tenga una solicitud aceptada.
- **Tres vistas sobre los mismos datos y acciones**: catálogo de tarjetas, exploración tipo Cover Flow (VD-05) y mapa (Leaflet; punto aproximado por zona, nunca la ubicación exacta). Las tres comparten el componente de tarjeta y un único `PetActions` con «Me gusta»/favorito, «Pasar» (solo en exploración) y «Quiero adoptar»; la tarjeta del catálogo no lleva «Quiero adoptar» (se pide desde el perfil o la exploración, VD-16).
- **Disponibilidad**: cada mascota tiene un booleano `available`. Las vistas públicas muestran solo las disponibles; las no disponibles se conservan en los datos y no se eliminan.
- **Solicitud de adopción**: «Quiero adoptar» crea una solicitud `Pendiente`; el responsable la ve con los datos del interesado y elige «Dar en adopción» (Aceptada) o «Rechazar» (Rechazada). Al aceptar, la mascota pasa a no disponible y las demás pendientes se cierran como rechazadas con motivo del sistema. El contacto del responsable solo lo ve el interesado con solicitud aceptada. No se puede solicitar la propia mascota ni repetir una solicitud (tampoco tras un rechazo).
- **Avisos**: solo dentro de la plataforma, nunca por canales externos. No tienen almacén propio: se derivan de `seenByOwner` y `seenByRequester` de cada solicitud.
- **Pruebas**: Vitest y Testing Library para dominio, búsqueda y datos; Playwright con dos pestañas para CA-001. Las pruebas unitarias van junto al archivo (`*.test.ts`).
- Especies soportadas: perro o gato.

## Fuera de alcance (no implementar)

Autenticación real con contraseñas, validación de identidad, aprobación formal de adopciones (entrevistas, requisitos), chat, notificaciones por canales externos, seguimiento posterior, coincidencias mutuas tipo Tinder, Elasticsearch real, navegación/cálculo de distancias en el mapa, ubicación exacta del responsable, administrador/moderación, refugios u organizaciones, eliminar publicaciones y cancelar solicitudes (estas dos últimas, versión posterior). Los únicos borrados permitidos son quitar un favorito, quitar una foto de una mascota propia al editarla (siempre queda al menos una) y restaurar los datos de demostración.
