# CLAUDE.md

Guía para Claude Code en este repositorio. Es solo el punto de entrada: el detalle está en `docs/`, y se consulta por partes.

## Estado actual

Demo **solo frontend** de una plataforma web de adopción de mascotas (React + TypeScript + Vite + Tailwind, Leaflet/OpenStreetMap, Lucide). IMP-01 a IMP-20 hechos: proyecto base con TypeScript estricto, Tailwind 4, ESLint con reglas de capas y de almacenamiento, y Vitest; `domain/` con tipos, errores y validadores (RN-001, RN-015) e `i18n/es.ts` inicial. Persistencia en `src/data/persistence.ts` (`createPersistence`, `transact`, control de versión; semilla en `src/data/seed/`, arranque `bootstrap` en `src/data/boot.ts`, sincronización entre pestañas con `persistence.startSync()` (oyente único de `storage`, ya llamado desde `main.tsx`) y hooks base en `src/hooks/`). Acceso simulado y sesión por pestaña (`src/session/`, `authService`, rutas con hash y guardia en `src/routes.tsx` y `src/app/`); `main.tsx` llama a `bootstrap` y `startSync`. Si los datos están dañados se informa y se ofrece restaurar. Tema visual: tokens en `src/index.css` (Plum principal, Lime de acento, VD-18) y componentes de presentación en `src/components/`, con `PublicPet` en `src/domain/views.ts`; la prueba `src/contrast.test.ts` vigila el contraste (RNF-018). Fotos: `photoService` (formato, 5 MB, reducir y recomprimir con canvas, `addPhotos`, estado del espacio con aviso al 80 %), `useStorageUsage` y `PhotoUploader` en `src/features/pets/`. Publicar: `petService.publish` (valida RN-001/RN-015/RN-014, escribe fotos y mascota con compensación), `ZoneCombobox` (en `components/`, recibe `search` y `getZone`), `PetForm` reutilizable para editar en IMP-10, rutas `/publicar`, `/mis-mascotas` y `/mis-mascotas/:id/editar` y enlaces de navegación en `AppShell`. Gestionar: `petService.update` (control de versión, fotos añadidas, reordenadas o quitadas con `transactAll`), `petService.setAvailability` (cierra las pendientes, RN-010), `useMyPets`/`usePetWithPhotos`, `Dialog`, `MyPetsPage` y `EditPetPage`. Búsqueda: módulo puro `src/search/` (`search`, `emptyQuery`, `hasActiveFilters`; filtros «y» entre sí y «o» dentro de uno, orden por más reciente, conteos por faceta que ignoran su propio filtro); `browseService` (candidatas: disponibles y ajenas) la usa. Explorar: `BrowseLayout`, `ViewSwitcher`, `FilterBar` y `CatalogView` en `src/features/browse/` (rutas `/explorar/catalogo`; Mapa en `/explorar/mapa`), filtros por pestaña en `adopt.filters` (`session.getFilters/setFilters`, hook `useBrowseFilters`), `PetActions` (solo «Me gusta», desactivado hasta IMP-17). Perfil: `viewPetFor` y `PetWithContact` en `domain/views.ts` (único lugar que decide si se ve el contacto, RN-006), `usePetDetail`, `PetDetailPage` (`/mascotas/:id`, en `src/features/pet-detail/`), `PhotoGallery` y `ContactCard` (único sitio donde se muestra un contacto). Solicitar: `adoptionService.request` (valida RN-004, RN-007, RN-011 en una transacción; devuelve `{ ok, reason }`), `RequestDialog` (mensaje opcional, 300 caracteres) y botón «Quiero adoptar» en el perfil; en la exploración llega con IMP-18. Resolver: `adoptionService.accept/reject` (estado leído dentro de la transacción: una solicitud ya resuelta se rechaza con `already_resolved`, RN-022; aceptar cierra las demás como «pet_adopted», RN-009), `noticeService.markOwnerSeen`, `domain/notices.ts` (`ownerNotices`), hooks `useOwnerNotices`/`useReceivedRequests`, `ReceivedRequestsPage` (`/mis-mascotas/:id/solicitudes`), contador en el enlace «Mis mascotas» y en cada mascota. Mis solicitudes: `MyRequestsPage` (`/mis-solicitudes`, contacto solo con solicitud aceptada vía `viewPetFor`), `useMyRequests`, `useRequesterNoticeIds`, `noticeService.markRequesterSeen`, contador en el enlace «Solicitudes» y etiqueta «nuevo» durante la visita (D-30). Con IMP-16 pasan CA-001 a CA-008 (hito de MVP; e2e en `e2e/adoption.spec.ts`). Favoritos: `favoriteService` (`like`, `unlike`, `toggle`; impide favoritar lo propio, un registro por usuario y mascota), hooks `useFavorites`/`useFavoritePetIds`, `FavoritesPage` (`/favoritos`, con «Deshacer» y las no disponibles marcadas) y «Me gusta» activo en el catálogo y el perfil vía `PetActions`. Exploración: `CoverFlow` (en `components/`, genérico: geometría `slotStyle`, arrastre, flechas, solo la activa enfocable, movimiento reducido), `ExplorationView` (`/explorar/exploracion`; cola D-31 con `explorationQueue` en `browseService`; atajos `P`, `L`, `Enter`), «Pasadas» en `adopt.passed` (`session.getPassed/pass`, hook `usePassedPets`) y `PetActions` completo («Pasar», «Me gusta», «Quiero adoptar»). Mapa: `MapView` (Leaflet; un marcador por zona con el número de mascotas, en el punto de la zona; lista de zonas como vía de teclado y panel con las mascotas de la zona elegida) se carga en diferido con `MapViewLazy` (con `React.lazy` y un límite de error), `groupByZone` en `browseService`, `MapUnavailable` si el mapa base no carga (RNF-011) y `EmptyResults` compartido por las vistas. Restaurar: `demoService.reset` (semilla en una escritura, RF-022), `RestoreDemoDialog`/`RestoreDemoButton` en `src/features/demo/` (exige escribir «RESTAURAR», RN-019) en el acceso, el pie de `AppShell` y la pantalla de datos dañados; las pestañas sin usuario vuelven al acceso (D-32). Pruebas e2e con `npm run e2e` (Playwright, dos pestañas). Navegación avanzada (VD-22, `docs/06-navegacion-avanzada.md`): atrás/adelante con View Transitions (`src/motion/popstateTransitions.ts`), dirección en `html[data-nav]`, scroll por entrada de historial (`NavigationTracker`), elemento compartido de ida y vuelta, vistas de Explorar que se deslizan en `#vista`, `useSlidingIndicator` para los indicadores y `useModalLock` en `Dialog`. Táctil y responsive (VD-23, `docs/07-experiencia-tactil-responsive.md`): `useSwipe` (`src/motion/`) compartido por `Dialog`, `CoverFlow` y `Toast`; barra inferior `BottomBar` y hoja `AccountSheet` en menos de 768 px (`AppShell`, `useMediaQuery` en `src/lib/`); filtros como botón junto a «Explorar» que abre un popup anclado (hoja inferior en menos de 768 px), seguido del selector de vista de iconos; la última vista se guarda por pestaña en `adopt.view` (`session.getView/setView`, `useLastView`) y por defecto es Exploración; utilidades `pressable` y `pad-safe-x`. Zonas: origen en `data/source/`, catálogo en `src/data/zones/` (generado con `npm run build:zones`).

## Comandos

| Comando | Para qué |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprobación de tipos y build de producción (base `/Adopcion-de-Mascotas/`) |
| `npm run typecheck` | Solo tipos |
| `npm run lint` | ESLint (falla si se usa `localStorage` fuera de `src/data/storage/`, `sessionStorage` fuera de `src/session/` o se rompe una dependencia entre capas) |
| `npm test` | Vitest (una ejecución) |
| `npm run e2e` | Playwright con dos pestañas sobre el Chrome del sistema (arranca su propio servidor en el puerto 5199) |
| `npm run build:zones` | Regenera `src/data/seed/zones.json` desde `data/source/` (se versiona; falla ante ids repetidos o nombres dañados) |

## Cómo trabajar

1. **No cargues `docs/` completo.** Abre [docs/00-indice.md](docs/00-indice.md), localiza el documento que toca y lee solo esa sección (`grep -n "RF-014" docs/requirements/05-*.md` y lectura por rango).
2. **Usa la skill que corresponda** (tabla abajo) en lugar de improvisar el procedimiento.
3. **Una funcionalidad por vez**, con el método y la definición de terminado de [docs/05-plan-de-implementacion.md](docs/05-plan-de-implementacion.md) (§1).
4. **Solo haces commit o push cuando el usuario lo pide.**

## Fuente oficial y contradicciones

La precedencia está en la sección 1 del índice: decisiones (`docs/requirements/13-open-questions.md`, D-01 a D-41) → arquitectura y datos (`docs/02`, `docs/03`) → requisitos (`docs/requirements/05` a `09`) → alcance → identidad visual → plan. Ante una contradicción o un hueco, **no improvises en el código**: detén la tarea, corrige primero el documento (o propón la corrección) y avisa al usuario. Cambiar una decisión también se hace primero en el documento.

## Restricciones que no se negocian

Detalle en `.claude/rules/` (se cargan solos según el archivo que se toque):

- Alcance y exclusiones → `alcance-y-decisiones.md` (siempre cargada).
- Capas, almacenamiento y datos → `arquitectura.md`. Resumen: los módulos no usan `localStorage`/`sessionStorage` directamente; todo pasa por la capa de persistencia y `transact`; las tarjetas solo reciben `PublicPet`.
- Interfaz y textos → `interfaz-y-textos.md`.
- Documentación → `mantenimiento-docs.md`.

Código, nombres de pruebas y **todos los comentarios, siempre en inglés** (también en archivos de configuración como `.gitignore`, `.yml` o `.json` con comentarios); documentación y textos al usuario en español.

## Skills del proyecto

Invócalas por nombre (`/analizar-requerimientos`) o déjalas activarse por su descripción. Cada una dice qué documentos consultar.

| Necesitas… | Skill |
|---|---|
| Saber qué requisitos, reglas y dependencias afectan a una tarea | `analizar-requerimientos` |
| Buscar ambigüedades, contradicciones y vacíos | `detectar-vacios` |
| Construir una funcionalidad completa (HU, RF o IMP) | `implementar-historia` |
| Crear o extraer un componente reutilizable | `crear-componente` |
| Construir o revisar UI según la identidad visual | `aplicar-identidad-visual` |
| Comprobar que el código cumple RF, RN y alcance | `revisar-requerimientos` |
| Validar capas, estructura y decisiones AD | `revisar-arquitectura` |
| Detectar duplicación y problemas de calidad | `revisar-calidad` |
| Verificar CA y ejecutar pruebas | `verificar-aceptacion` |

Complementarias ya instaladas: `frontend-conventions`, `react-expert`, `frontend-design` (acabado visual; la identidad del proyecto prevalece) y `scope-discipline`.
