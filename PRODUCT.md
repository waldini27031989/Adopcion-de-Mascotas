# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personas naturales de Cochabamba (incluye barrios de Tiquipaya) que publican perros o gatos para adopción o buscan adoptar uno. No hay tipo de usuario fijo: la misma persona es «responsable» respecto de sus mascotas e «interesada» respecto de las ajenas. Los textos deben ser comprensibles para personas no técnicas. Audiencia secundaria confirmada: el docente o jurado del diplomado que evalúa la demostración.

## Product Purpose

Plataforma web demostrativa (solo frontend) de adopción responsable de mascotas. Centraliza la oferta dispersa en un lugar donde se publica, se explora y se pide adoptar. Éxito: demostrar de punta a punta publicar → explorar → solicitar → decidir → acceder al contacto, con varias sesiones simultáneas (una por pestaña) que comparten datos y se actualizan en vivo.

## Positioning

El contacto del responsable solo se libera cuando él acepta una solicitud. La exploración es visual y sobre los mismos datos: catálogo de tarjetas, Cover Flow tipo swipe y mapa por zona.

## Operating Context

Demo local en navegador: datos semilla en JSON y persistencia en LocalStorage; sesión simulada por pestaña (elegir usuario de ejemplo o registrarse con datos mínimos, sin contraseña). Sincronización entre pestañas. Mapa Leaflet/OpenStreetMap; es lo único que necesita red (el resto funciona sin conexión). Ubicación aproximada por zona, no exacta.

## Capabilities and Constraints

- Solo perros y gatos; etapa de vida: cachorro, joven, adulto, senior.
- Solicitud con estados Pendiente, Aceptada, Rechazada; aviso interno (sin canales externos).
- Fuera de alcance: autenticación real, chat, notificaciones externas, moderación, refugios, eliminar publicaciones, cancelar solicitudes, distancias o navegación.
- Stack existente: React, TypeScript, Vite, Tailwind, Lucide. Fuente de verdad de requisitos y decisiones: `docs/` (decisiones D-01 a D-41 en `docs/requirements/13-open-questions.md`).
- Textos de interfaz en español; código y comentarios en inglés.

## Brand Commitments

Identidad visual ya definida en `docs/04-prototipado-visual.md` y tokens en `src/index.css` (paleta Plum, Mineral White y Acid Lime). Este archivo no la redefine.

## Evidence on Hand

Datos semilla y catálogo de zonas en `src/data/seed/` y `data/source/`. No hay usuarios reales, testimonios ni métricas; no inventarlos.

## Product Principles

1. El responsable decide: el contacto nunca se muestra sin una solicitud aceptada.
2. Una sola fuente de datos para catálogo, exploración y mapa.
3. Toda acción con consecuencias se confirma y explica qué ocurrirá.
4. Ninguna vista queda en blanco: siempre hay estado de carga, vacío o error.
5. Lo que se hace con un gesto tiene alternativa con botón o teclado.

## Accessibility & Inclusion

WCAG 2.1 AA (contraste vigilado por `src/contrast.test.ts`), textos alternativos en las fotos, uso completo con teclado, alternativa con botón a todo gesto de deslizar, movimiento reducido respetado, textos en español claros para no técnicos.
