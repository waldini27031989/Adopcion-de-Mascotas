# 01 — Contexto del negocio

| Campo | Valor |
|---|---|
| Versión | 0.1 (borrador) |
| Relacionado con | [00](00-business-overview.md) · [02](02-scope.md) · [04](04-business-processes.md) |

## 1. Antecedentes

Hoy, quienes no pueden seguir cuidando a su mascota buscan un nuevo hogar mediante redes sociales, grupos de mensajería o contactos personales. Quienes quieren adoptar no tienen un medio organizado para encontrar animales disponibles, conocer sus características o contactar a quien los ofrece. Las publicaciones se dispersan y pierden visibilidad con el tiempo.

## 2. Problema

La falta de un lugar centralizado dificulta que las personas encuentren animales disponibles y que quienes los ofrecen lleguen a posibles adoptantes. El proceso resulta desorganizado, consume tiempo y reduce las posibilidades de que la mascota encuentre un hogar adecuado.

| Afectados | Dificultad |
|---|---|
| Quien ofrece | Encontrar adoptantes y mantener visible su publicación. |
| Quien adopta | Buscar en varios medios, comparar y filtrar según sus preferencias. |

## 3. Situación actual y situación deseada

| Aspecto | Hoy (as-is) | Deseado (to-be) |
|---|---|---|
| Publicación | Mensajes dispersos en redes y grupos. | Formulario único con datos estructurados y foto. |
| Búsqueda | Revisar publicaciones una por una. | Catálogo, exploración visual y mapa, con filtros. |
| Contacto | Abierto desde el inicio, sin control. | Se libera solo cuando el responsable acepta la solicitud. |
| Disponibilidad | Publicaciones desactualizadas. | Estado de disponibilidad gestionado por el responsable; lo no disponible deja de mostrarse. |

## 4. Modelo operativo

1. Una persona se identifica con una **sesión simulada** (elige un usuario de ejemplo o se registra con datos mínimos). No hay contraseña.
2. Como **responsable**, publica una mascota. Queda visible de inmediato, sin revisión previa.
3. Como **interesado**, otra persona explora (catálogo, exploración tipo "swipe" o mapa), filtra y marca favoritos.
4. El interesado pulsa **«Quiero adoptar»**. Se crea una solicitud **Pendiente** y el responsable recibe un aviso dentro de la plataforma.
5. El responsable elige **«Dar en adopción»** o **«Rechazar»**.
6. Si acepta, la mascota pasa a no disponible, las demás solicitudes pendientes se cierran y el interesado aceptado ve el contacto del responsable.
7. La plataforma **no media** más allá de ese punto: la entrega y el seguimiento ocurren fuera de ella.

## 5. Productos y servicios que ofrece la plataforma

| Servicio | Necesidad |
|---|---|
| Publicación de mascotas | NEC-01 |
| Catálogo, exploración tipo "swipe", mapa, búsqueda y filtros | NEC-02 |
| Favoritos personales | NEC-02 |
| Solicitud de adopción con decisión del responsable | NEC-03, NEC-04 |
| Gestión de disponibilidad | NEC-05 |
| Uso simultáneo con datos compartidos | NEC-06 |

## 6. Usuarios objetivo

Personas naturales de Cochabamba (D-04, D-14). No se atienden refugios ni organizaciones en esta versión. Detalle en [03-stakeholders-and-actors.md](03-stakeholders-and-actors.md).

## 7. Restricciones de negocio conocidas

| ID | Restricción |
|---|---|
| RES-01 | Versión demostrativa; no se opera con datos reales de producción. |
| RES-02 | Un solo ámbito: Cochabamba, incluidos barrios de Tiquipaya (D-14, D-41). |
| RES-03 | Solo perros y gatos. |
| RES-04 | Sin validación de identidad, chat, seguimiento posterior ni administración (ver [02-scope.md](02-scope.md)). |

## 8. Criterios de éxito (P-08, por validar)

- Se cubren los cuatro objetivos específicos (OBJ-01 a OBJ-04).
- Las tres vistas (catálogo, exploración, mapa) funcionan sobre los mismos datos.
- El caso práctico de adopción se ejecuta de punta a punta con dos sesiones (OBJ-04, OBJ-05).
- Los cambios de una sesión se reflejan en las demás sin recargar.
- Los datos se conservan al recargar o reabrir el navegador.
- Se respeta el alcance acordado.

Hipótesis H-01: el evaluador es un docente o jurado del diplomado. Se confirmará contra la rúbrica oficial si existe (PA-02).
