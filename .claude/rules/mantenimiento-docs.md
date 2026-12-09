---
paths:
  - "docs/**"
  - "CLAUDE.md"
  - "AGENTS.md"
  - ".claude/**"
  - ".agents/**"
---
# Mantenimiento de la documentación

- Se escribe en español. Los archivos de `docs/` llevan prefijo numérico; `README.md` es la única excepción fuera de `docs/`.
- Un hecho se define en **un** documento (la tabla de precedencia está en `docs/00-indice.md`); los demás lo enlazan. No duplicar contenido entre `CLAUDE.md`, reglas y skills: referenciar.
- Al cambiar un identificador (RF, RN, CA, D, AD, MD, VD, IMP, INV), buscar todas sus referencias con `grep -rn "<ID>" docs CLAUDE.md .claude` y actualizarlas en el mismo cambio.
- Al cambiar el alcance o una decisión: registrar primero en `docs/requirements/13-open-questions.md`, luego propagar, y avisar al usuario.
- Al añadir, renombrar o dividir un documento: actualizar `docs/00-indice.md` y los enlaces de `CLAUDE.md`.
- Commits solo cuando el usuario los pida.
