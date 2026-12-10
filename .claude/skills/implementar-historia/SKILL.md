---
name: implementar-historia
description: Implementa una funcionalidad completa a partir de una historia de usuario, un RF o una iteración del plan, respetando la arquitectura documentada, las reglas de negocio y la definición de terminado. Úsala siempre que el usuario pida "implementa", "construye", "desarrolla", "haz la iteración IMP-xx", "agrega la funcionalidad" o equivalente, incluso si solo menciona el nombre de la funcionalidad. No la uses para crear un componente aislado (crear-componente) ni para revisar código existente.
---

# Implementar una historia

Convierte un requisito en código verificado, con el menor contexto posible y sin salirse de lo documentado.

## Procedimiento
1. **Contexto mínimo.** Ejecuta `analizar-requerimientos` para la tarea (o usa su resultado si ya existe en la conversación). No leas más documentación que la que ese paquete cite.
2. **Detener ante huecos.** Si el paquete muestra contradicciones o dudas bloqueantes, para y consulta con `detectar-vacios`; no improvises en código. Si el plan del proyecto define una plantilla de petición de iteración, úsala.
3. **Derivar el stack del proyecto, no suponerlo.** Lee la sección de pila y estructura de la arquitectura, y los archivos reales (`package.json`, configuración de linter y de tipos, un ejemplo existente similar). Imita lo que ya existe antes de introducir un patrón nuevo.
4. **Cargar convenciones de código.** Si hay skills de convenciones del lenguaje o framework disponibles en el proyecto (p. ej. `frontend-conventions`, `react-expert`, `scope-discipline`), invoca la más específica antes de escribir. Aportan las buenas prácticas y el criterio sobre qué código nuevo o existente tocar; esta skill no las repite.
5. **Plan breve.** Lista archivos a crear o modificar y a qué capa pertenece cada uno (según la arquitectura). Confirma que ningún archivo viola la separación de capas ni toca cosas fuera de alcance. Si el plan es grande o dudoso, muéstralo al usuario antes de seguir.
6. **Construir de dentro hacia fuera:** tipos y reglas puras → datos/servicios → hooks → interfaz. Para la interfaz usa `crear-componente` y `aplicar-identidad-visual`. Escribe cada regla RN como función o validación identificable, no mezclada en la vista.
7. **Pruebas junto con el código.** Cada RN y cada CA citado en el paquete debe tener al menos una prueba. Escribe la prueba de la regla antes o junto con la regla.
8. **Verificar.** Ejecuta los comandos de tipos, linter y pruebas definidos en el proyecto (están en `CLAUDE.md` o `package.json`). Después ejecuta `verificar-aceptacion` para los CA de la tarea.
9. **Cierre.** Cumple la definición de terminado del plan del proyecto. Actualiza `CLAUDE.md` solo si cambió algo que allí se documenta (p. ej. comandos). Entrega un resumen: qué se hizo, qué RF/RN/CA cubre, qué queda pendiente. No hagas commit si el usuario no lo pidió.

## Límites
- Nada que no esté en el RF. Una idea útil fuera del RF se propone, no se construye.
- Si hay que cambiar una decisión o un documento de diseño, se actualiza primero el documento y se avisa.
- Mensajes de usuario y textos de interfaz en el idioma que fije el proyecto; código y pruebas según la regla global de idioma.
