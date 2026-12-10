---
name: revisar-requerimientos
description: Revisa si el código o un cambio cumple los requisitos - RF, reglas de negocio, decisiones y exclusiones de alcance - y entrega una matriz de cumplimiento con evidencia. Úsala cuando el usuario pida "revisa si cumple", "falta algo del requerimiento", "verifica la iteración", "auditoría de requisitos", cobertura de RF/RN, o al terminar una iteración antes de darla por cerrada. Es una revisión estática (trazar requisito → código); la ejecución de pruebas y escenarios es de verificar-aceptacion.
---

# Revisar el cumplimiento de requerimientos

Responde a: «¿lo que está construido hace lo que los requisitos dicen, y nada más?».

## Procedimiento
1. **Delimitar** qué se revisa: una iteración, un RF, un diff (`git diff`), un módulo. Para todo el proyecto, avanza por funcionalidad.
2. **Cargar los requisitos** con `analizar-requerimientos` (paquete mínimo). Obtén la lista de RF y RN a comprobar.
3. **Trazar cada requisito al código** con `grep`/lectura dirigida: dónde se implementa (archivo:línea), dónde se prueba. Para cada RN busca la función o validación que la hace cumplir, y que no pueda saltarse desde otro camino (otra vista, otro servicio).
4. **Clasificar** cada requisito: Cumple, Parcial, No cumple, No aplica aún (por orden del plan). Un «Cumple» exige citar evidencia (código y prueba). Sin prueba, queda como «Cumple sin prueba».
5. **Buscar sobrantes:** comportamiento implementado que ningún RF pide, o que cae en la lista de fuera de alcance. Es un hallazgo igual que una falta.
6. **Comprobar decisiones D-xx** relevantes (no reemplazadas) y RNF aplicables.

## Entrega
Matriz `Requisito | Estado | Evidencia (archivo:línea) | Prueba | Observación`, seguida de:
- faltantes y parciales, ordenados por impacto;
- sobrantes o fuera de alcance;
- si hay discrepancia con la documentación: indica qué debe cambiar, el código o el documento, y pregunta (no decidas).

No corrijas código durante la revisión salvo que el usuario lo pida.
