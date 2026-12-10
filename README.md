# Adopción de Mascotas

Demo **solo frontend** de una plataforma web de adopción responsable de mascotas en la ciudad de Cochabamba. Centraliza las publicaciones de perros y gatos, permite solicitar la adopción y, si el responsable acepta, acceder a su contacto.

> Proyecto final del diplomado. Estado actual: iteraciones **IMP-01 a IMP-20** completadas, más la navegación avanzada ([VD-22](docs/06-navegacion-avanzada.md)) y la fase táctil y responsive ([VD-23](docs/07-experiencia-tactil-responsive.md)). Los criterios de aceptación CA-001 a CA-008 (hito de MVP) pasan, con pruebas e2e en `e2e/`. El orden de construcción está en el [plan de implementación](docs/05-plan-de-implementacion.md).

## Tecnologías

- React 19 + TypeScript (modo estricto) + Vite
- Tailwind CSS 4
- React Router
- Leaflet / react-leaflet con OpenStreetMap
- Lucide (iconos)
- Vitest + Testing Library
- Playwright (e2e con dos pestañas sobre el Chrome del sistema)
- ESLint con reglas de capas y de almacenamiento

## Requisitos

- Node.js 24 o superior (ver `.nvmrc`)

## Puesta en marcha

```bash
npm install
npm run dev
```

## Comandos

| Comando | Para qué |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprobación de tipos y build de producción (base `/Adopcion-de-Mascotas/`) |
| `npm run preview` | Vista previa del build |
| `npm run typecheck` | Solo tipos |
| `npm run lint` | ESLint (falla si se usa `localStorage` fuera de `src/data/storage/`, `sessionStorage` fuera de `src/session/` o se rompe una dependencia entre capas) |
| `npm test` | Pruebas con Vitest (una ejecución) |
| `npm run test:watch` | Pruebas en modo observación |
| `npm run e2e` | Pruebas e2e con Playwright (arrancan su propio servidor en el puerto 5199; incluye el recorrido solo con teclado) |
| `npm run build:zones` | Regenera `src/data/seed/zones.json` desde `data/source/` |

## Documentación

Todo el detalle está en [docs/](docs/00-indice.md). Empieza por el [índice](docs/00-indice.md), que indica qué documento leer según la tarea.

- [Visión y alcance](docs/01-vision-y-alcance.md)
- [Arquitectura](docs/02-arquitectura.md)
- [Modelo de datos](docs/03-modelo-de-datos.md)
- [Prototipado visual](docs/04-prototipado-visual.md)
- [Plan de implementación](docs/05-plan-de-implementacion.md)
- [Casos de verificación](docs/08-casos-de-verificacion.md)
- [Intervenciones con IA](docs/09-intervenciones-ia.md)
- [Requisitos](docs/requirements/00-business-overview.md)

## Alcance

Es una demo sin backend: los datos se guardan en el navegador a través de una capa de persistencia, y la sesión es simulada. Quedan fuera autenticación real, chat, notificaciones externas, moderación y refugios. Solo se admiten perros y gatos. Ver [alcance](docs/requirements/02-scope.md).
