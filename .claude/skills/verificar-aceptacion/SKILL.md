---
name: verificar-aceptacion
description: Verifica criterios de aceptación y pruebas - identifica los escenarios CA de una funcionalidad, comprueba que existe una prueba por cada uno, ejecuta las pruebas y reporta evidencia de qué pasa y qué no. Úsala cuando el usuario pida "verifica los criterios", "corre las pruebas de esta iteración", "¿pasa CA-xxx?", "cobertura de pruebas", o al cerrar cualquier funcionalidad. También para decidir qué pruebas faltan y de qué tipo (unitaria, componente, extremo a extremo).
---

# Verificar criterios de aceptación y pruebas

Un criterio cumple cuando hay una prueba **ejecutada y en verde** que lo demuestra, no cuando el código parece correcto.

## Procedimiento
1. **Reunir los CA** de la tarea con `analizar-requerimientos` (o desde el documento de criterios de aceptación citando el ID). Para cada CA anota precondición, pasos y resultado esperado.
2. **Tipo de prueba.** Consulta el plan de pruebas del proyecto (índice → plan de implementación, sección de pruebas) para saber qué herramienta cubre cada CA. Si no hay plan, elige: dominio puro → unitaria; interfaz y estados → de componente; flujos entre pantallas o pestañas/usuarios → extremo a extremo.
3. **Inventario.** Para cada CA, busca la prueba que lo cubre (`grep -rn "CA-0" --include=*.test.* --include=*.spec.* .` o por nombre del escenario). Marca: con prueba, sin prueba, prueba que no comprueba el resultado esperado.
4. **Completar lo que falta** si el usuario lo pidió (o si forma parte de implementar la historia): escribe las pruebas que faltan, mapeadas al CA, con nombre en inglés y referencia al ID.
5. **Ejecutar.** Usa los comandos definidos en `CLAUDE.md` o `package.json` (tipos, linter, pruebas unitarias, y las e2e solo cuando el escenario las exija y el entorno lo permita). Si un comando no existe aún, dilo; no inventes uno.
6. **Escenarios manuales.** Para lo que solo se verifica en el navegador, entrega una lista de pasos concretos para el usuario o, si hay herramienta de navegador, ejecútalos tú. Verifica estados vacío/error y teclado cuando el CA lo implique.
7. **Si algo falla:** reporta con la plantilla de evidencia del plan del proyecto (resumen, pasos, esperado, obtenido, salida del error). No ajustes la prueba para que pase sin justificar por qué la prueba estaba mal.

## Entrega
Tabla `CA | Prueba (archivo) | Resultado | Evidencia`, con totales (en verde, en rojo, sin prueba, no ejecutable), el comando exacto ejecutado y su salida resumida. Declara con claridad lo que no se pudo ejecutar y por qué.
