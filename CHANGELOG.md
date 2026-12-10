# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). El proyecto todavía no publica versiones numeradas (`package.json` está en `0.0.0` y no hay tags de Git), por lo que las entradas históricas se agrupan por fecha de commit. El detalle de cada iteración (IMP-xx) está en [docs/05-plan-de-implementacion.md](docs/05-plan-de-implementacion.md).

## [Sin publicar]

### Añadido

- Modal interactivo por zona en el mapa (`/explorar/mapa`) con foto, rasgos públicos, selector para zonas compartidas y botón de favorito; tooltips en la paleta oficial para marcadores (tipo de mascota) y botones de zona (tipo, edad y tamaño), y zoom con rueda del ratón (VD-26, RF-011).
- Prueba e2e del recorrido solo con teclado: enlace de salto, elegir usuario, abrir una mascota, enviar la solicitud de adopción, foco visible y cierre del diálogo con Escape.
- Prueba e2e del registro con datos inválidos (nombre vacío y teléfono mal escrito) y documento de casos de verificación manual con un caso exitoso y uno inválido.

### Corregido

- `npm run lint` ya no falla por los scripts de `entrega/`, que ahora se excluyen del análisis.

### Modificado

- Al volver del perfil de una mascota abierto desde la exploración Cover Flow (escritorio y móvil), la vista se queda en esa mascota en lugar de volver a la primera.

## [2026-12-10]

### Añadido

- Rediseño de la exploración Cover Flow con tarjetas centradas en la foto, controles flotantes y pantalla completa.
- Fase táctil y responsive (VD-23).
- Popover de filtros responsive y persistencia de la última vista.
- Persistencia de la vista y mejora de la navegación en la sección de exploración.

### Corregido

- La mascota a la que se da «me gusta» o se descarta permanece en su lugar mientras se reproducen el sello y el aviso.

### Modificado

- El mapa usa la clase `isolate` para mejorar la maquetación de las capas.
- Actualización del home y del acceso.
- Se descarta la verificación en Safari iOS (T11) y se documenta como tal.
- La sección de estado de `CLAUDE.md` se reduce y la regla de contacto pasa a las reglas de arquitectura.
- Actualización del prototipado visual.

## [2026-12-09]

### Añadido

- Documentación inicial: visión, requisitos, alcance, preguntas abiertas, trazabilidad, hoja de ruta del MVP, arquitectura, identidad visual y plan de implementación.
- Dataset de barrios de Cochabamba como catálogo de zonas (D-41).
- Reglas, skills y configuración de Claude Code (incluidos hooks) y convenciones de frontend.
- Proyecto base con React, Vite y Tailwind CSS; Node 24 fijado con `.nvmrc` y `engines`; favicon y título de página; README.
- Tipos de dominio, validadores y catálogo de zonas (IMP-02, IMP-03).
- Adaptadores de almacenamiento, transacciones y fachada de persistencia (IMP-04).
- Datos semilla, verificación de arranque y fotos de mascotas (IMP-05).
- Sincronización por eventos de almacenamiento y hooks base (IMP-06).
- Sesión, pantallas de acceso y biblioteca de componentes visuales (IMP-07).
- Servicio de fotos, uso de almacenamiento y cargador de fotos (IMP-08).
- Formulario de publicación, combobox de zonas y servicio de mascotas (IMP-09).
- Edición de mascotas, disponibilidad y listado «Mis mascotas» (IMP-10).
- Motor de búsqueda, catálogo con filtros, perfil de mascota y solicitud de adopción (IMP-11 a IMP-14).
- Solicitudes recibidas, avisos al responsable y aceptar/rechazar (IMP-15).
- «Mis solicitudes», avisos al solicitante y acceso al contacto (IMP-16).
- Favoritos, exploración Cover Flow y mapa (IMP-17 a IMP-19).
- Restaurar datos de demostración con confirmación (IMP-20) y prueba e2e de datos dañados.
- Archivo `PRODUCT.md` con la descripción del producto.
- Fases de modernización visual (VD-19, VD-20), diseño de movimiento (VD-21) y navegación avanzada (VD-22).

### Modificado

- Paleta de marca actualizada a Plum, Mineral White y Acid Lime.
- Refinamiento controlado de la interfaz.
- El registro se muestra en línea y se elimina el componente `Dialog`, que no se usaba (IMP-07).
- Pulido del diálogo de restauración (IMP-20).
- Mejora de comentarios en `vite.config.ts`.
- Correcciones de consistencia en la documentación.

### Corregido

- El conmutador de vistas cabe en pantallas estrechas (RNF-021).
- Permiso faltante para crear pestañas en la configuración de Claude Code.

## [2026-12-08]

### Añadido

- Commit inicial del repositorio, archivos subidos y documento de visión movido a `docs/` junto con el primer `CLAUDE.md`.
