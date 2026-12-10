# 00 — Visión general del negocio

| Campo | Valor |
|---|---|
| Proyecto | Plataforma web de adopción responsable de mascotas |
| Versión del documento | 0.1 (borrador para revisión) |
| Fecha | 2026-12-08 |
| Fuente | [docs/01-vision-y-alcance.md](../01-vision-y-alcance.md) y sesión de levantamiento de requerimientos |
| Documentos relacionados | [01](01-business-context.md) · [02](02-scope.md) · [03](03-stakeholders-and-actors.md) · [04](04-business-processes.md) · [13](13-open-questions.md) |

## 1. Resumen

Plataforma web **demostrativa** para **Cochabamba** (incluye barrios de Tiquipaya, D-41) donde personas naturales publican mascotas (perros y gatos) para adopción y otras personas las exploran y piden adoptarlas. El responsable de la mascota **decide** a quién entregarla: solo cuando acepta una solicitud, el interesado accede a su contacto.

La plataforma se usa de forma **multiusuario simulada**: varias sesiones simultáneas (una por pestaña), cada una con un usuario distinto, comparten los mismos datos y se actualizan entre sí sin recargar.

## 2. Propuesta de valor

| Para quien ofrece una mascota | Para quien quiere adoptar |
|---|---|
| Un lugar único y visible donde publicar, en vez de publicaciones dispersas que se pierden. | Un lugar único donde buscar, comparar y filtrar mascotas disponibles por especie, etapa de vida y zona. |
| Control sobre quién accede a su contacto: decide aceptar o rechazar cada solicitud. | Una forma directa de expresar la intención de adoptar y de recibir el contacto cuando es aceptado. |

## 3. Objetivos

| ID | Objetivo | Origen |
|---|---|---|
| OBJ-G | Facilitar la adopción responsable de mascotas mediante la publicación, consulta y gestión de animales disponibles, conectando a quienes los ofrecen con posibles adoptantes. | Visión original |
| OBJ-01 | Ofrecer un catálogo de mascotas disponibles con información relevante. | Visión original |
| OBJ-02 | Permitir registrar mascotas mediante un formulario sencillo. | Visión original |
| OBJ-03 | Permitir consultar perfiles y acceder al contacto para iniciar la adopción. | Visión original (ajustado: el contacto se libera al aceptar el responsable, ver D-17) |
| OBJ-04 | Demostrar el flujo de publicación, consulta y contacto mediante un caso práctico. | Visión original |
| OBJ-05 | Demostrar el uso simultáneo de varias personas con sesiones independientes y datos compartidos. | Añadido en la sesión de levantamiento |

## 4. Necesidades de negocio

| ID | Necesidad | Objetivos |
|---|---|---|
| NEC-01 | Centralizar la oferta de mascotas en adopción en un solo lugar. | OBJ-G, OBJ-01, OBJ-02 |
| NEC-02 | Que el interesado encuentre mascotas según sus preferencias (especie, etapa de vida, zona) y las explore de forma visual. | OBJ-01 |
| NEC-03 | Que el interesado exprese su intención de adoptar y el responsable decida sobre ella. | OBJ-03 |
| NEC-04 | Proteger el contacto del responsable hasta que decida entregar la mascota. | OBJ-03 |
| NEC-05 | Que el responsable mantenga actualizado qué mascotas siguen disponibles. | OBJ-G |
| NEC-06 | Que varias personas usen la plataforma a la vez y vean los cambios de las demás. | OBJ-05 |
| NEC-07 | Poder demostrar de punta a punta el proceso de adopción. | OBJ-04 |

## 5. Estado de la información

| Clase | Contenido |
|---|---|
| **Confirmada** | Ver el registro de decisiones D-01 a D-41 en [13-open-questions.md](13-open-questions.md). |
| **Hipótesis** | Evaluador: docente o jurado del diplomado (H-01). Un mismo usuario puede ser responsable e interesado según la situación (confirmado en D-23, sin tipo fijo). |
| **Desconocida** | Rúbrica oficial de evaluación (PA-02), nombres de los datos de ejemplo (PA-11) y conexión a internet en la demostración (PA-12); ver [13-open-questions.md](13-open-questions.md). La lista de zonas (D-41) y el tamaño de fotos (D-40) ya están resueltos. |

## 6. Índice de documentos

| Archivo | Contenido |
|---|---|
| [00-business-overview.md](00-business-overview.md) | Este documento. |
| [01-business-context.md](01-business-context.md) | Antecedentes, problema, modelo operativo. |
| [02-scope.md](02-scope.md) | Alcance, exclusiones y cambios respecto a la visión original. |
| [03-stakeholders-and-actors.md](03-stakeholders-and-actors.md) | Actores, roles y permisos. |
| [04-business-processes.md](04-business-processes.md) | Procesos, flujos y estados. |
| [05](05-functional-requirements.md) a [15](15-mvp-and-roadmap.md) | Requerimientos funcionales y no funcionales, reglas, historias, criterios, datos, dependencias, supuestos, decisiones y preguntas abiertas, trazabilidad y hoja de ruta. |

## 7. Convención de identificadores

| Prefijo | Significado |
|---|---|
| OBJ | Objetivo |
| NEC | Necesidad de negocio |
| ACT | Actor |
| PR | Proceso de negocio |
| RF | Requerimiento funcional |
| RNF | Requerimiento no funcional |
| RN | Regla de negocio |
| HU | Historia de usuario |
| CA | Escenario de criterios de aceptación |
| ENT | Entidad del modelo conceptual |
| SUP | Supuesto |
| RES | Restricción |
| RIE | Riesgo |
| PA | Pregunta abierta |
| D | Decisión confirmada |
| H | Hipótesis |
| P | Propuesta del analista delegada por el cliente |
