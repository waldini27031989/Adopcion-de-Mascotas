---
name: revisar-calidad
description: Detecta código duplicado, complejidad innecesaria, funciones o componentes demasiado grandes, código muerto, nombres confusos, manejo de errores deficiente y otros problemas de mantenibilidad, y propone refactorizaciones concretas. Úsala cuando el usuario pida "revisa la calidad", "hay código repetido", "limpia", "refactoriza", "deuda técnica", o antes de cerrar una iteración. No busca errores de lógica (para eso está code-review) ni cumplimiento de requisitos (revisar-requerimientos).
---

# Revisar calidad y duplicación

Enfócate en mantenibilidad. Respeta la disciplina de alcance: el código nuevo o en el alcance de la tarea se corrige; el código preexistente ajeno solo se señala como deuda.

## Procedimiento
1. **Delimitar** el alcance (diff, carpeta, iteración) y separar código nuevo de preexistente.
2. **Leer las convenciones** del proyecto: reglas de `.claude/rules/`, `CLAUDE.md`, configuración de linter y las skills de convenciones disponibles (`frontend-conventions`, `scope-discipline`). Lo que ya impone el linter no se re-revisa.
3. **Duplicación.** Si el proyecto tiene `jscpd` o similar, úsalo (`npx jscpd <carpeta> --min-tokens 50`); si no, busca a mano bloques repetidos: validaciones, formateos, mapeos, JSX o plantillas casi idénticas, constantes repetidas. Para cada duplicado, propone dónde debe vivir la versión única según la arquitectura.
4. **Tamaño y complejidad:** archivos, funciones o componentes que hacen más de una cosa; anidamiento profundo; listas largas de parámetros o propiedades; condicionales que repiten la misma comprobación.
5. **Claridad:** nombres que no dicen qué hacen, comentarios que explican lo que el código debería decir, números y cadenas mágicas (las cadenas de interfaz van al módulo de textos).
6. **Robustez:** errores tragados, estados no manejados (carga/vacío/error), `any` o casts sin justificar, dependencias no usadas, código muerto, TODOs sin dueño.
7. **Pruebas:** lógica de dominio sin pruebas, pruebas frágiles o que prueban la implementación en vez del comportamiento.

## Entrega
Hallazgos ordenados por impacto: `archivo:línea | problema | por qué importa | cambio propuesto (pequeño y concreto)`. Separa «corregir ahora» (en el alcance) de «deuda a anotar». Aplica los cambios solo si el usuario lo pide, y verifica tipos, linter y pruebas después.
