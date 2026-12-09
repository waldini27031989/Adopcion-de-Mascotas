# CLAUDE.md

Guía para Claude Code en este repositorio. Es solo el punto de entrada: el detalle está en `docs/`, y se consulta por partes.

## Estado actual

Demo **solo frontend** de una plataforma web de adopción de mascotas (React + TypeScript + Vite + Tailwind, Leaflet/OpenStreetMap, Lucide). Aún no hay código ni `package.json`: solo documentación y `src/data/barrios_cochabamba.json` (se mueve a `data/source/` en IMP-03). Los comandos de build, lint y prueba se añaden aquí cuando IMP-01 cree el proyecto.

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

Código, comentarios y nombres de pruebas en inglés; documentación y textos al usuario en español.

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
