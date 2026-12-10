---
paths:
  - "src/features/**"
  - "src/components/**"
  - "src/i18n/**"
  - "src/index.css"
---
# Interfaz y textos

- Todo texto visible al usuario (etiquetas, errores, vacíos) va en español y sale de `src/i18n/es.ts`; nunca se escribe directamente en un componente.
- La identidad visual (paleta, tipografía, tokens, Cover Flow, estados de interfaz) está definida en `docs/04-prototipado-visual.md`. No inventar colores, espaciados ni patrones: usar los tokens definidos o proponer añadirlos al documento.
- Usar la skill `aplicar-identidad-visual` para construir o revisar pantallas y componentes.
- Todo componente interactivo cubre sus estados (carga, vacío, error), teclado y reducción de movimiento (RNF de accesibilidad en `docs/requirements/06-non-functional-requirements.md`).
