# 03 — Interesados y actores

| Campo | Valor |
|---|---|
| Versión | 0.1 (borrador) |
| Relacionado con | [02](02-scope.md) · [04](04-business-processes.md) · [07](07-business-rules.md) |

## 1. Actores

| ID | Actor | Descripción |
|---|---|---|
| ACT-01 | **Usuario** | Persona natural con una sesión activa en una pestaña. No tiene tipo fijo: puede ofrecer y puede pedir adoptar (D-23). Se identifica por selección de un usuario de ejemplo o por registro con datos mínimos; sin contraseña (D-24). |
| ACT-02 | **Responsable** | Rol que asume el Usuario respecto de **sus** mascotas publicadas. |
| ACT-03 | **Interesado** | Rol que asume el Usuario respecto de **mascotas ajenas**. |
| ACT-04 | **Sistema** | Actor secundario: cierra solicitudes, sincroniza vistas, restaura datos de demostración. |

Los roles ACT-02 y ACT-03 no son cuentas distintas: son lo que el mismo Usuario hace según de quién sea la mascota (RN-003).

## 2. Actores fuera del alcance

| Actor | Estado |
|---|---|
| Administrador o moderador | Versión posterior (POST-01, D-03). |
| Refugio u organización | Versión posterior (POST-02, D-04). |

## 3. Interesados del proyecto (stakeholders)

| Interesado | Interés | Nota |
|---|---|---|
| Docente o jurado del diplomado | Evaluar el cumplimiento del alcance y la demostración. | Hipótesis H-01. |
| Cliente / patrocinador del análisis | Define el negocio y valida decisiones. | |
| Equipo de desarrollo o agentes de IA | Implementan a partir de esta especificación. | |

## 4. Permisos y capacidades

Leyenda: ✔ permitido · ✘ no permitido · — no aplica.

| Capacidad | Responsable (sobre su mascota) | Interesado (sobre mascota ajena) | Sistema |
|---|---|---|---|
| Elegir o registrar usuario e iniciar sesión | ✔ | ✔ | — |
| Publicar una mascota | ✔ | — | — |
| Editar una mascota | ✔ | ✘ | — |
| Cambiar disponibilidad (en ambos sentidos) | ✔ | ✘ | ✔ (al aceptar) |
| Eliminar una mascota | ✘ (POST-03) | ✘ | ✔ (solo en la restauración) |
| Ver mascotas disponibles | ✔ | ✔ | — |
| Ver mascotas no disponibles propias | ✔ | — | — |
| Marcar favorito / pasar | ✘ (no aplica a las propias) | ✔ | — |
| Solicitar adopción | ✘ (RN-004) | ✔ | — |
| Ver solicitudes recibidas y datos del interesado | ✔ | ✘ | — |
| Aceptar o rechazar una solicitud | ✔ | ✘ | — |
| Ver contacto del responsable | ✔ (el suyo) | ✔ solo si su solicitud fue aceptada | — |
| Ver «Mis solicitudes» | — | ✔ | — |
| Restaurar datos de demostración | ✔ | ✔ | ✔ |
| Cerrar sesión (solo en su pestaña) | ✔ | ✔ | — |

## 5. Relaciones entre actores

- Un **Usuario** es **Responsable** de cero o más mascotas e **Interesado** de cero o más solicitudes.
- Una **solicitud** vincula a un Interesado con una mascota de un Responsable. No existe comunicación directa dentro de la plataforma (EXC-05).
- El **Responsable** es el único que decide el resultado de una solicitud (RN-012).
- Cada pestaña mantiene **una** sesión independiente; cerrar sesión en una no afecta a las demás (RN-002).

## 6. Limitaciones aceptadas de identidad

Sin contraseña (D-01), **cualquier persona puede iniciar sesión como cualquier usuario de ejemplo**. Es una limitación aceptada de la demostración (RIE-02, ver [12-assumptions-and-constraints.md](12-assumptions-and-constraints.md)).
