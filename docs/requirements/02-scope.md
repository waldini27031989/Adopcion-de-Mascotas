# 02 — Alcance

| Campo | Valor |
|---|---|
| Versión | 0.1 (borrador) |
| Relacionado con | [00](00-business-overview.md) · [04](04-business-processes.md) · [15](15-mvp-and-roadmap.md) |

## 1. Dentro del alcance

| ID | Capacidad | Proceso |
|---|---|---|
| ALC-01 | Inicio de sesión simulado (elegir usuario de ejemplo) y registro con datos mínimos, por pestaña. | PR-01 |
| ALC-02 | Publicación de mascotas con foto, características y zona. | PR-02 |
| ALC-03 | Edición de la mascota y gestión de su disponibilidad. | PR-03 |
| ALC-04 | Catálogo de tarjetas, exploración tipo "swipe" y mapa interactivo, sobre los mismos datos. | PR-04 |
| ALC-05 | Búsqueda y filtros por especie, etapa de vida y zona. | PR-04 |
| ALC-06 | Favoritos personales («Me gusta»). | PR-05 |
| ALC-07 | Solicitud «Quiero adoptar» con aviso interno al responsable. | PR-06 |
| ALC-08 | Decisión del responsable: «Dar en adopción» o «Rechazar». | PR-07 |
| ALC-09 | «Mis solicitudes» con estado y acceso al contacto cuando es aceptada. | PR-08 |
| ALC-10 | Sincronización en vivo entre sesiones y persistencia de los datos. | PR-09 |
| ALC-11 | Restauración de los datos de demostración. | PR-10 |

## 2. Fuera del alcance (no se implementará)

| ID | Exclusión | Nota |
|---|---|---|
| EXC-01 | Autenticación real (contraseñas, recuperación de acceso). | La sesión simulada no es autenticación. |
| EXC-02 | Validación de identidad de los adoptantes. | |
| EXC-03 | Evaluación o calificación de solicitudes. | |
| EXC-04 | Aprobación formal de adopciones, entrevistas o seguimiento. | La decisión simple aceptar/rechazar del responsable sí está dentro. |
| EXC-05 | Chat o mensajería interna. | |
| EXC-06 | Notificaciones por canales externos (correo, SMS, push). | El aviso dentro de la plataforma sí está dentro (D-18). |
| EXC-07 | Seguimiento posterior a la adopción. | |
| EXC-08 | Coincidencias mutuas estilo Tinder. | |
| EXC-09 | Servidor de búsqueda real o servicios externos de búsqueda. | |
| EXC-10 | Navegación, cálculo de distancias o seguimiento geográfico. | |
| EXC-11 | Ubicación exacta del responsable. | La ubicación es aproximada por zona (D-15). |

## 3. Versión posterior (Won't Have en el MVP)

| ID | Funcionalidad | Origen |
|---|---|---|
| POST-01 | Administrador y moderación de publicaciones. | D-03 |
| POST-02 | Refugios y organizaciones como responsables. | D-04 |
| POST-03 | Eliminación de publicaciones por el responsable. | P-04 |
| POST-04 | Cancelación de una solicitud por el interesado. | D-21 |
| POST-05 | Avisos por canales externos. | EXC-06 |

## 4. Cambios respecto a la visión original

Las decisiones de la sesión modifican el documento [docs/01-vision-y-alcance.md](../01-vision-y-alcance.md). Ese documento se actualizó en consecuencia.

| Tema | Visión original | Ahora |
|---|---|---|
| Autenticación | Sin registro ni autenticación complejos. | Sesión simulada por pestaña con usuarios de ejemplo y registro de datos mínimos (D-24). |
| Solicitud de adopción | Se registra y el responsable la ve junto con el contacto del interesado; no implica aceptación. | Estados Pendiente, Aceptada, Rechazada. El responsable decide (D-17). |
| Contacto del responsable | Accesible desde el perfil. | Solo para el interesado con solicitud aceptada (D-17, RN-006). |
| Notificaciones | Excluidas. | Aviso interno dentro de la plataforma permitido; externas excluidas (D-18). |
| Edad | Dato libre. | Etapa de vida: cachorro, joven, adulto, senior (D-05). |
| Ubicación | Ciudad o ubicación con coordenadas. | Zona (barrio de Cochabamba o Tiquipaya); punto aproximado en el mapa (D-14, D-15, D-41). |
| Datos | JSON inicial, sin persistencia definida. | JSON como datos iniciales; se conservan los cambios (D-24). |
| Uso | Un usuario. | Varias sesiones simultáneas con datos compartidos y actualización en vivo. |

## 5. Límites del aviso interno

El aviso consiste en un indicador visible dentro de la plataforma (por ejemplo, un contador de solicitudes nuevas en «Mis mascotas») que se actualiza en vivo. No incluye envíos fuera de la plataforma.
