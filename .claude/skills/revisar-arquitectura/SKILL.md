---
name: revisar-arquitectura
description: Valida que el código respeta la arquitectura documentada - capas y dependencias, estructura de carpetas, acceso a almacenamiento o APIs, responsabilidades de servicios, componentes y modelos, y las decisiones AD. Úsala cuando el usuario pida "valida la arquitectura", "revisa dependencias entre capas", "¿está bien ubicado esto?", o tras agregar módulos, mover archivos o antes de cerrar una iteración que toca varias capas.
---

# Revisar la arquitectura

La arquitectura de referencia es la documentada y aprobada; el stack concreto se deduce de la configuración real. No impongas patrones que el proyecto no justifique.

## Procedimiento
1. **Leer la referencia:** del índice, las secciones de arquitectura sobre restricciones, capas, estructura de archivos y las reglas de `.claude/rules/arquitectura.md`. Anota las reglas comprobables (ej. «solo la capa X accede a Y»).
2. **Leer la realidad:** `package.json`, configuración de linter/tipos/rutas y el árbol real de `src`. Anota las diferencias entre estructura documentada y real.
3. **Convertir cada regla en una comprobación mecánica** y ejecútala con `grep`/`find` o con el linter del proyecto, por ejemplo:
   - uso prohibido de una API fuera de su capa (`grep -rn "localStorage" src --include=*.ts*` y excluir la capa permitida);
   - imports que suben de capa (dominio importando de datos o de interfaz);
   - componentes que escriben datos sin pasar por servicios;
   - archivos fuera de su carpeta según la estructura.
   Si el linter ya impone la regla, ejecútalo; que pase no basta si la regla no está configurada: comprueba que exista.
4. **Responsabilidades:** servicios sin lógica de interfaz, componentes sin lógica de negocio, reglas de dominio como funciones puras testeables.
5. **Decisiones AD/MD:** comprueba que el código no las contradice; las discrepancias se registran, no se «arreglan» cambiando el documento en silencio.
6. **Cambios de arquitectura:** si algo justifica cambiarla, propónlo como cambio al documento primero.

## Entrega
Lista de violaciones `Regla | archivo:línea | Evidencia | Corrección propuesta`, y una lista aparte de «diferencias entre estructura documentada y real» (puede ser el documento quien deba actualizarse). Si no hay código todavía, indícalo y revisa en su lugar la coherencia interna de los documentos de arquitectura (→ `detectar-vacios`).
