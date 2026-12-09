# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado actual

El repositorio aún no tiene código, `package.json` ni README: solo documentación. No hay comandos de build, lint o test definidos; agregarlos aquí cuando se cree el proyecto Vite.

La fuente de verdad del alcance es [docs/01-vision-y-alcance.md](docs/01-vision-y-alcance.md). De ahí se derivarán los requerimientos (siguiente paso). Leerlo antes de proponer funcionalidades.

## Convenciones del repositorio

- Toda la documentación va en `docs/`, excepto el `README.md`. Los archivos llevan prefijo numérico (`01-`, `02-`, ...) para mantener el orden.
- La documentación y los textos de interfaz/errores para el usuario van en español; comentarios de código, nombres de tests y logs de desarrollo, en inglés (según el CLAUDE.md global).

## Proyecto: plataforma web de adopción de mascotas

Demo **solo frontend** (sin backend ni base de datos): React + TypeScript + Vite + Tailwind CSS, Leaflet/OpenStreetMap para el mapa y Lucide React para iconos.

Decisiones de arquitectura que condicionan el diseño:

- **Datos**: las mascotas vienen de archivos JSON; las operaciones de consulta se simulan en el cliente.
- **Búsqueda**: filtrado por especie, edad y ciudad implementado con lógica frontend que imita Elasticsearch. No usar un servidor ni servicio de búsqueda real.
- **Tres vistas sobre los mismos datos y acciones**: catálogo de tarjetas, exploración estilo Tinder y mapa (Leaflet, posicionado con las coordenadas de cada mascota). Las tres comparten componentes de tarjeta y las acciones «Me gusta»/favorito y «Quiero adoptar».
- **Disponibilidad**: cada mascota tiene un booleano `disponible`. Las vistas públicas (catálogo, Tinder, mapa) muestran solo las disponibles; las no disponibles se conservan en los datos.
- **Solicitud de adopción**: «Quiero adoptar» registra una solicitud asociada a la mascota y al interesado; el responsable la ve junto con los datos de contacto. No hay aprobación automática.
- Especies soportadas: perro o gato.

## Fuera de alcance (no implementar)

Autenticación compleja, validación de identidad, aprobación formal de adopciones, chat, notificaciones, seguimiento posterior, coincidencias mutuas tipo Tinder, Elasticsearch real, y navegación/cálculo de distancias en el mapa.
