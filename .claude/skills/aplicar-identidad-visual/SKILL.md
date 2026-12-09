---
name: aplicar-identidad-visual
description: Construye o revisa interfaces respetando la identidad visual documentada del proyecto - paleta, tipografía, espaciado, iconos, tokens, patrones de navegación, wireframes y estados de interfaz. Úsala siempre que se cree, estilice o revise una pantalla o componente, o cuando el usuario hable de colores, estilo, diseño, tema, tokens, responsive o "que se vea como el prototipo", aunque no mencione la identidad visual.
---

# Aplicar la identidad visual

En un proyecto con identidad definida, la consistencia manda sobre la creatividad: el documento de diseño es la especificación, no una sugerencia.

## Procedimiento
1. **Localizar el diseño.** Con el índice, abre el documento de prototipado/identidad visual y lee solo: tokens (color, tipografía, espaciado), la sección de la pantalla o componente, y los estados de interfaz. Si el proyecto no tiene documento de diseño, dilo y pide al usuario definir una base mínima antes de inventar una.
2. **Revisar el estado del diseño.** Si el documento indica que sigue pendiente de confirmación, usa lo que dice pero menciona al usuario qué decisiones visuales de la tarea dependen de esa confirmación.
3. **Tokens, no valores.** Toda propiedad de color, tipografía, radio, sombra y espaciado sale de los tokens ya configurados (el archivo real de estilos o tema). Si falta un token, propón añadirlo al documento y al tema; no pongas un valor literal.
4. **Seguir el wireframe.** Estructura, jerarquía y acciones de la pantalla como en el documento. Solo se desvía el wireframe con aprobación.
5. **Estados completos:** carga, vacío, error, hover, foco, deshabilitado, y los estados de datos que el diseño liste. Respeta las reglas de contraste y de movimiento reducido que el diseño y los RNF establezcan.
6. **Responsive:** los puntos de quiebre y la rejilla del documento, no los de otro sistema.
7. **Craft sin romper la marca.** Para calidad de acabado (jerarquía, micro-interacciones, detalles), puedes apoyarte en `frontend-design`, pero la paleta, tipografía y patrones del proyecto prevalecen sobre sus sugerencias estéticas genéricas.

## Revisión de consistencia (modo auditoría)
Recorre el código de interfaz buscando: colores o tamaños literales, fuentes no definidas, componentes que reinventan uno compartido, iconos de otra familia, estados faltantes, textos en duro. Entrega una lista `archivo:línea → qué token o componente debería usarse`.

Para detectar literales: `grep -rnE "#[0-9a-fA-F]{3,8}\b|rgb\(|px\b" src` y descarta lo que sea la definición de tokens.
