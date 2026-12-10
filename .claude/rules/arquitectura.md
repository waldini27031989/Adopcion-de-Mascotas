---
paths:
  - "src/**"
  - "e2e/**"
  - "scripts/**"
  - "data/**"
---
# Restricciones de arquitectura

Resumen operativo de `docs/02-arquitectura.md` y `docs/03-modelo-de-datos.md` (mandan ellos). Si el código obliga a cambiar algo de esto, se actualiza primero el documento.

- **Capas:** `domain/` (puro, sin I/O) → `data/` → `services/` → `hooks/` → `features/` y `components/`. Los componentes no escriben datos: usan servicios. Los servicios son la única vía de escritura.
- **Almacenamiento:** solo `data/storage/` usa `localStorage`; solo `session/` usa `sessionStorage` (regla de linter). Claves: `adopt.db`, `adopt.photos`; de sesión, `adopt.session`, `adopt.passed`, `adopt.filters`, `adopt.view`. Toda escritura de varios pasos pasa por `transact`.
- **Semilla:** los JSON de `src/data/seed/` solo inicializan; nunca sobrescriben lo ya persistido.
- **Modelo:** colecciones como arreglos; enumeraciones en inglés en los datos y etiquetas en español en `i18n/es.ts`; todo registro modificable lleva `id`, `version`, `createdAt`, `updatedAt`, `updatedBy`, con control optimista de versión. Respetar INV-01 a INV-17.
- **Multi-pestaña:** sesión en SessionStorage (nunca en LocalStorage); sincronización con el evento `storage`, sin polling.
- **Contacto protegido por tipos:** las tarjetas reciben `PublicPet`; solo `ContactCard` recibe `PetWithContact`. `viewPetFor` (`domain/views.ts`) es el único lugar que decide si se ve el contacto (RN-006); `ContactCard` es el único sitio donde se muestra.
- **Búsqueda:** módulo `search/` puro; sin servidor ni servicio real.
- **Zonas:** catálogo de solo lectura generado por `scripts/build-zones.mjs`; la mascota guarda solo `zoneId`.
- **Tres vistas, un solo `PetActions`:** catálogo, Cover Flow y mapa comparten componente de tarjeta y acciones; la tarjeta del catálogo no lleva «Quiero adoptar».
- **Pruebas:** unitarias junto al archivo (`*.test.ts`); Playwright con dos pestañas en `e2e/`.
