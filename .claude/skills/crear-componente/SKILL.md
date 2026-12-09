---
name: crear-componente
description: Crea o modifica componentes reutilizables de interfaz (en React, Angular, Vue u otro framework) decidiendo si deben existir, dónde viven y cuál es su contrato. Úsala cuando el usuario pida "crea un componente", "extrae esto en un componente", "reutilizable", un botón, tarjeta, formulario, diálogo, lista o similar, o cuando al implementar una pantalla vaya a aparecer UI repetida. Para el aspecto visual (colores, tipografía) combínala con aplicar-identidad-visual.
---

# Crear componentes reutilizables

El mayor riesgo es duplicar lo que ya existe o crear un componente con contrato equivocado. Por eso primero se busca, luego se decide, y solo al final se escribe.

## Procedimiento
1. **Buscar antes de crear.** Revisa la carpeta de componentes compartidos y la lista de componentes de la arquitectura (índice → sección de componentes). Si existe uno que cubra el 80 %, extiéndelo con una propiedad en lugar de crear otro.
2. **Decidir si es reutilizable.** Compartido solo si se usa o se usará en 2+ lugares según los requisitos; si es de una sola pantalla, vive con esa pantalla. No generalices por adelantado.
3. **Definir el contrato** (en el lenguaje de tipos del proyecto): entradas, eventos de salida, estados (carga, vacío, error, deshabilitado) y contenido. Respeta restricciones de la arquitectura sobre qué datos puede recibir (p. ej. tipos que protegen información sensible: consulta la sección de protección de datos de la arquitectura).
4. **Ubicar** según la estructura de archivos documentada y las convenciones de nombres del proyecto, no según el hábito de otro framework.
5. **Implementar** con las convenciones del framework: invoca las skills de convenciones disponibles (`frontend-conventions`, `react-expert`, etc.) o, en su ausencia, imita un componente existente. Componente presentacional sin acceso directo a datos ni almacenamiento; la lógica va en hooks/servicios según la arquitectura.
6. **Accesibilidad y textos:** semántica correcta, teclado, foco visible; textos desde el módulo de i18n del proyecto si existe.
7. **Estilo:** usa `aplicar-identidad-visual`; no escribas valores de diseño sueltos.
8. **Prueba** del componente: renderizado de cada estado y de cada evento, con la herramienta de pruebas del proyecto.

## Antes de terminar
- ¿Hay duplicación con otro componente? Si sí, unifica.
- ¿Algún dato sensible llega al componente sin necesidad?
- ¿Cada propiedad se usa? Quita las que no.
