# 12 — Supuestos, restricciones y riesgos

| Campo | Valor |
|---|---|
| Versión | 0.4 (borrador) |
| Relacionado con | [01](01-business-context.md) · [02](02-scope.md) · [06](06-non-functional-requirements.md) · [11](11-integrations-and-dependencies.md) · [13](13-open-questions.md) |

## 1. Supuestos

| ID | Supuesto | Si no se cumple |
|---|---|---|
| SUP-01 | La demostración se hace en un solo navegador, con varias pestañas del mismo sitio. | No habrá visibilidad entre sesiones (DEP-02). |
| SUP-02 | Quien evalúa dispone de internet durante la demostración, al menos para el mapa base. | El mapa no se dibuja (RNF-011, PA-12). |
| SUP-03 | Los datos de ejemplo son ficticios y no contienen datos personales reales. | Riesgo de privacidad (RIE-07). |
| SUP-04 | Los responsables son personas naturales (D-04). | Habría que revisar datos y expectativas (POST-02). |
| SUP-05 | La plataforma opera solo en Cochabamba (incluidos barrios de Tiquipaya) y en español (D-14, D-41, D-16). | No hay soporte de otras ciudades ni idiomas. |
| SUP-06 | La entrega y el seguimiento de una adopción ocurren fuera de la plataforma. | Ninguno: es parte del alcance. |
| SUP-07 | Un usuario puede publicar mascotas y también pedir adoptar (D-23). | — |

## 2. Restricciones de negocio y de alcance

| ID | Restricción | Origen |
|---|---|---|
| RES-01 | Versión demostrativa; no se opera con datos reales de producción. | [01](01-business-context.md) |
| RES-02 | Un solo ámbito: Cochabamba, incluidos barrios de Tiquipaya. | D-14, D-41 |
| RES-03 | Solo perros y gatos. | RN-001 |
| RES-04 | Sin validación de identidad, chat, seguimiento posterior ni administración. | [02](02-scope.md) |
| RES-05 | Sin backend, sin API y sin base de datos real. | Visión original |
| RES-06 | La persistencia depende de la capacidad del navegador. | DEP-03 |
| RES-07 | Sin autenticación real: la identidad es una sesión simulada. | D-01, D-24 |
| RES-08 | El contacto del responsable solo se libera con una solicitud aceptada. | D-17 |

## 3. Decisiones técnicas recibidas (para la fase de arquitectura)

Estas decisiones llegaron con la solicitud de simulación multiusuario. No son requerimientos del negocio; se registran aquí para que la arquitectura las tenga en cuenta.

| ID | Decisión técnica | Requerimiento que la motiva |
|---|---|---|
| TEC-01 | Almacenamiento compartido en LocalStorage, como fuente de persistencia común entre pestañas del mismo sitio. | RF-021, RF-020 |
| TEC-02 | Sesión de cada pestaña en SessionStorage. El usuario autenticado **no** se guarda en LocalStorage, para que las pestañas no compartan identidad. | RF-003, RN-002, RNF-003 |
| TEC-03 | Los datos iniciales salen de archivos JSON. Se usan solo si no hay datos guardados; nunca los sobrescriben. Pasos: verificar si hay datos guardados; si existen, usarlos; si no, cargar el JSON y guardarlo. | RF-021, RN-020 |
| TEC-04 | Sincronización mediante el evento nativo `storage` de la ventana, en un servicio centralizado, sin polling. Ese evento no se dispara en la pestaña que origina el cambio, así que esa pestaña actualiza su propio estado directamente. | RF-020, RNF-007 |
| TEC-05 | Capa de persistencia centralizada con operaciones de consulta, consulta por identificador, creación, modificación, eliminación, suscripción a cambios y restauración. Ningún módulo funcional accede directamente al almacenamiento. | RNF-025 |
| TEC-06 | Identificadores únicos que no dependen de posiciones en listas; campos `version`, `updatedAt` y `updatedBy`; control optimista de versión; sin suponer transacciones ni bloqueos en el almacenamiento (las operaciones multi-registro se agrupan en una sola escritura, ver 02 §6.3). | RF-023, RN-018, RNF-027, RNF-030, RNF-031 |
| TEC-07 | Pila tecnológica de la visión original: React, TypeScript, Vite, Tailwind CSS, Leaflet, OpenStreetMap y Lucide React. | [docs/01-vision-y-alcance.md](../01-vision-y-alcance.md) |
| TEC-08 | La búsqueda y los filtros usan lógica del lado del cliente que imita un motor de búsqueda. No se usa un servidor de búsqueda real. | RF-012, EXC-09 |

## 4. Riesgos

| ID | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| RIE-01 | Fotos sin límite de cantidad (D-06) pueden agotar la capacidad del navegador y hacer fallar la publicación. | Alta | Alto | Reducción y recompresión al subir (D-40); avisar antes de agotar el espacio (RNF-013, RNF-033, CA-019). |
| RIE-02 | Sin contraseña, cualquiera puede entrar como cualquier usuario de ejemplo. | Segura | Medio | Aceptado como limitación de la demostración (D-37); declararlo en la documentación y en la presentación. |
| RIE-03 | Los datos viven en el navegador: quien use ese navegador podría ver o modificar datos, incluido el contacto de los responsables, fuera de la interfaz. La protección del contacto (RN-006) es de interfaz, no de seguridad. | Segura | Medio | Aceptado para una demostración sin datos reales (D-37, SUP-03); no usarla con datos personales reales. |
| RIE-04 | El almacenamiento del navegador no ofrece transacciones ni bloqueos entre pestañas: dos escrituras casi simultáneas pueden dejar un estado intermedio. | Media | Medio | Control de versión (RF-023); operaciones multi-registro atómicas (RNF-029). |
| RIE-05 | El mapa base depende de internet y de un proveedor externo. | Media | Bajo | Degradación controlada y aviso (RNF-011, CA-020). |
| RIE-06 | Se pierden los datos si se borran los datos del navegador o se usa modo privado. | Media | Medio | Restaurar datos de demostración (RF-022); informarlo al evaluador. |
| RIE-07 | Datos de ejemplo con información personal real. | Baja | Alto | Usar solo datos ficticios (SUP-03). |
| RIE-08 | Ampliación del alcance (sesiones, decisión del responsable, sincronización) frente al tiempo del diplomado. | Media | Medio | Priorizar con MoSCoW y construir por olas ([15](15-mvp-and-roadmap.md)). |
