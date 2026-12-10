# AGENTS.md

Punto de entrada para Antigravity y agentes compatibles con `AGENTS.md`.

La fuente única de verdad de instrucciones, reglas y skills de este repositorio vive en `CLAUDE.md`, `.claude/rules/` y `.claude/skills/` (sin duplicar contenido, según `.claude/rules/mantenimiento-docs.md`). Cualquier actualización se hace en esos archivos y aplica por igual a Claude Code y a Antigravity.

> Si tu entorno no expande automáticamente las inclusiones `@[...](...)`, lee los archivos enlazados a continuación antes de iniciar cualquier tarea.

## Instrucciones principales del proyecto

@[CLAUDE.md](CLAUDE.md)

## Reglas del proyecto (`.claude/rules/`)

Estas reglas se cargan automáticamente en Claude Code y se incluyen aquí para que Antigravity aplique exactamente las mismas restricciones:

@[alcance-y-decisiones](.claude/rules/alcance-y-decisiones.md)

@[arquitectura](.claude/rules/arquitectura.md)

@[interfaz-y-textos](.claude/rules/interfaz-y-textos.md)

@[mantenimiento-docs](.claude/rules/mantenimiento-docs.md)

## Skills compartidas

Las skills del proyecto en `.claude/skills/` se registran para Antigravity mediante `.agents/skills.json` (sin duplicar carpetas). Invócalas o aplícalas siguiendo la tabla de `CLAUDE.md`.
