# 11 — Integraciones y dependencias

| Campo | Valor |
|---|---|
| Versión | 0.4 (borrador) |
| Relacionado con | [02](02-scope.md) · [06](06-non-functional-requirements.md) · [12](12-assumptions-and-constraints.md) |

## 1. Integraciones externas

La plataforma no usa backend, API propia ni servicios externos de negocio (RES-05). Solo hay una dependencia externa de apoyo:

| ID | Servicio | Para qué | Funciones que lo usan | Si falla |
|---|---|---|---|---|
| INT-01 | Proveedor de cartografía (mapa base) | Dibujar el mapa de Cochabamba sobre el que se colocan los marcadores. | RF-011 | Se informa con un aviso claro y el resto de la plataforma sigue funcionando (RNF-011, CA-020). |

Integraciones que **no** existen en esta versión: correo, SMS o notificaciones push (EXC-06), servidor de búsqueda (EXC-09), servicios de identidad (EXC-01, EXC-02), servicios de cálculo de rutas o distancias (EXC-10).

## 2. Dependencias del entorno de ejecución

| ID | Dependencia | Detalle | Efecto sobre el negocio |
|---|---|---|---|
| DEP-01 | Navegador web moderno | Debe conservar datos locales y avisar a las pestañas de cambios en esos datos. | Sin esto no hay persistencia ni sincronización (RF-020, RF-021). |
| DEP-02 | Mismo navegador y mismo sitio | Las pestañas que comparten datos deben abrirse en el mismo navegador y bajo la misma dirección. | Pestañas en navegadores distintos o en modo privado separado no se ven entre sí (SUP-01). |
| DEP-03 | Capacidad de almacenamiento del navegador | Límite en MB definido por el navegador. | Limita fotos y volumen de datos (RIE-01, RNF-013, RNF-033). |
| DEP-04 | Fotos aportadas por el usuario | El responsable las sube desde su equipo. | Sin foto no se puede publicar (RN-015). |
| DEP-05 | Conexión a internet para el mapa base | Solo para INT-01. | Sin conexión el mapa no se dibuja (PA-12). |

## 3. Dependencias entre funciones

Lectura: la función de la fila necesita las de la columna «Depende de».

| Función | Depende de | Motivo |
|---|---|---|
| RF-001, RF-002, RF-003 | RF-021 | Los usuarios de ejemplo vienen de los datos iniciales y registrados se conservan. |
| RF-004 | RF-001 o RF-002 | Se necesita un usuario con sesión. |
| RF-005, RF-006, RF-007 | RF-004 | Se gestiona una mascota publicada. |
| RF-008, RF-009, RF-010, RF-011 | RF-004, RF-012 | Muestran mascotas publicadas y aplican filtros. |
| RF-013 | RF-008 o RF-010 o RF-009 | Se marca desde una vista o perfil. |
| RF-014 | RF-009, RF-006 | Requiere perfil y disponibilidad de la mascota. |
| RF-015, RF-016 | RF-014 | Existen solicitudes que avisar y listar. |
| RF-017 | RF-016 | Se resuelve una solicitud ya visible. |
| RF-018 | RF-006, RF-017 | Se dispara al marcar no disponible o aceptar. |
| RF-019 | RF-014, RF-017, RF-018 | Muestra estados que ellas producen. |
| RF-020 | RF-021 | Sincroniza lo que se conserva. |
| RF-022 | RF-021, RF-020 | Reemplaza los datos y propaga el cambio. |
| RF-023 | RF-005, RF-006, RF-014, RF-017 | Protege las modificaciones de esos registros. |

## 4. Dependencias entre procesos

| Proceso | Depende de |
|---|---|
| PR-02, PR-04, PR-06 | PR-01 |
| PR-03 | PR-02 |
| PR-05, PR-06 | PR-04 |
| PR-07 | PR-06 |
| PR-08 | PR-06, PR-07 |
| PR-09 | Todo proceso que modifica datos |
| PR-10 | PR-09 |

## 5. Dependencias de decisión externas al equipo

| Dependencia | Responsable | Impacto |
|---|---|---|
| Rúbrica de evaluación (PA-02) | Docente o jurado | Puede añadir criterios de aceptación. |
| Lista final de zonas (PA-01) | Cliente | Define filtros y puntos del mapa. |
| Formato y tamaño de fotos (PA-03) | Cliente | Define RNF-013 y el aviso de espacio. |
