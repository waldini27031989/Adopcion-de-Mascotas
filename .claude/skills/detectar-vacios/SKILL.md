---
name: detectar-vacios
description: Detecta ambigüedades, contradicciones, duplicaciones y vacíos funcionales en requisitos, historias, reglas, decisiones y documentos de diseño. Úsala cuando el usuario pida revisar la documentación, "hay algo ambiguo", "faltan casos", "esto se contradice", validar un requisito antes de construirlo, o cuando durante una implementación aparezca un hueco o una discrepancia entre documentos. También antes de aprobar un documento nuevo o modificado.
---

# Detectar ambigüedades y vacíos

Encuentra los problemas **antes** de que se conviertan en código improvisado. Solo informa; no corrige documentos sin que el usuario lo pida (regla de `mantenimiento-docs`).

## Cuándo usarla
- Un requisito o historia va a implementarse y no está claro.
- Se pide una revisión de coherencia de uno o varios documentos.
- Una iteración se encontró con un hueco o una discrepancia.

## Alcance proporcional
Pregunta o deduce el alcance: un RF, un grupo de documentos o todo. Para todo el repositorio, trabaja documento por documento, no cargues todo a la vez; resume cada uno antes de pasar al siguiente.

## Qué buscar
1. **Contradicciones:** el mismo hecho con valores distintos (cifras, nombres, comportamientos, estados). Resuélvelas según la tabla de precedencia del índice y di cuál gana.
2. **Ambigüedades:** términos sin definir, «debería/podría», cantidades sin número, actores sin nombrar, condiciones sin caso contrario.
3. **Vacíos:** estados sin transición de salida, errores sin mensaje o regla, entidades sin dueño, RF sin criterio de aceptación o sin RN, HU sin RF, CA sin requisito, decisiones citadas que no existen.
4. **Duplicación:** reglas repetidas en varios documentos, con riesgo de divergir. Indica cuál debe ser la fuente.
5. **Referencias rotas:** IDs que no existen o enlaces a secciones inexistentes (`grep -rn "<ID>"`, comprueba que haya una definición).
6. **Terreno de pruebas:** comportamientos que ningún CA cubre.

## Método
- Verifica con evidencia: cita archivo y línea de cada lado de la contradicción. Un hallazgo sin cita no se reporta.
- Antes de reportar un vacío, busca si otro documento lo cubre.
- Distingue **bloqueante** (impide construir correctamente), **importante** y **menor**.

## Entrega
Tabla `# | Tipo | Dónde (archivo:línea) | Problema | Gravedad | Propuesta`, ordenada por gravedad, más una lista de preguntas para el usuario (máximo cinco, las que desbloquean). Termina indicando qué hallazgos tocan la tarea en curso.
