# 06 — Requerimientos no funcionales

| Campo | Valor |
|---|---|
| Versión | 0.2 (borrador) |
| Relacionado con | [05](05-functional-requirements.md) · [07](07-business-rules.md) · [12](12-assumptions-and-constraints.md) |

## 1. Convenciones

- **Estado:** *Confirmado* (aprobado por el cliente; D-33 cubre los que nacieron como propuesta del analista) o *Por validar* (falta confirmar la métrica con pruebas o con el evaluador).
- Las métricas con «por validar» son objetivos de partida, no compromisos medidos.
- Este documento evita decisiones de tecnología. Las decisiones técnicas recibidas están en [12-assumptions-and-constraints.md](12-assumptions-and-constraints.md).

## 2. Seguridad y privacidad

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-001 | El contacto del responsable no se muestra en ninguna vista a quien no tenga una solicitud aceptada sobre esa mascota. | 0 pantallas públicas con el contacto. | Inspección de las vistas y prueba de aceptación. | Confirmado (D-17) |
| RNF-002 | No se guarda ni se muestra la ubicación exacta del responsable. Solo la zona y su punto representativo. | 0 campos de dirección o coordenadas exactas por usuario. | Revisión del modelo de datos. | Confirmado (D-15) |
| RNF-003 | La identidad de la sesión es independiente por pestaña; una pestaña nunca adopta la identidad de otra. | 0 casos en que una acción se atribuya al usuario de otra pestaña. | Prueba con dos pestañas. | Confirmado |
| RNF-004 | Todo texto ingresado por el usuario (nombres, descripciones, mensajes) se muestra como texto y nunca se interpreta como contenido ejecutable. | Una entrada con marcado o scripts se ve literal. | Prueba con entradas maliciosas. | Confirmado (D-33) |
| RNF-005 | La limitación de que cualquiera pueda entrar como cualquier usuario de ejemplo se declara explícitamente en la documentación. | Presente en [12](12-assumptions-and-constraints.md) (RIE-02). | Revisión documental. | Confirmado (D-01) |

## 3. Rendimiento

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-006 | Aplicar un filtro actualiza el catálogo. | Menos de 2 s con los datos de ejemplo (alrededor de 12 mascotas) y con 200 mascotas. | Medición en navegador. | Confirmado (D-16), métrica por validar |
| RNF-007 | Un cambio hecho en una pestaña se refleja en las demás. | Menos de 1 s desde que se guarda. | Prueba con dos pestañas. | Confirmado (D-16), métrica por validar |
| RNF-008 | La primera carga muestra contenido útil. | Menos de 3 s en escritorio con conexión de banda ancha (por validar). | Medición. | Confirmado (D-33) |
| RNF-009 | Publicar una mascota con fotos no bloquea la interfaz de forma perceptible. | Respuesta a la interacción en menos de 200 ms durante el guardado (por validar). | Medición. | Confirmado (D-33) |

## 4. Disponibilidad

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-010 | Todas las funciones, salvo el mapa base, funcionan sin conexión a un servidor propio. | 100 % de las funciones salvo el mapa base operan sin red. | Prueba sin conexión tras cargar la página. | Confirmado (D-33) |
| RNF-011 | Si el mapa base no carga, el resto de la plataforma sigue operativa y se informa al usuario. | Mensaje visible y 0 errores en las otras vistas. | Prueba bloqueando el proveedor del mapa. | Confirmado (D-33) |

## 5. Escalabilidad (volumen)

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-012 | La plataforma opera sin degradación apreciable con un volumen de demostración ampliado. | Hasta 200 mascotas, 50 usuarios y 1 000 solicitudes cumpliendo RNF-006 y RNF-007. | Prueba con datos sintéticos que usen fotos estáticas (200 fotos subidas por usuarios no caben en LocalStorage, ver 02 §5.3). | Por validar |
| RNF-013 | Las fotos tienen un tamaño máximo por archivo (sin tope por mascota, D-06), y se informa antes de agotar el espacio disponible del navegador. | 5 MB por archivo original; lado mayor 1280 px tras reducir (D-40). | Prueba de carga de fotos. | Por validar |

## 6. Usabilidad

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-014 | Los textos de interfaz, errores y validaciones están en español y son comprensibles para una persona no técnica. | 100 % en español; cada error indica qué corregir. | Revisión de textos. | Confirmado (D-16) |
| RNF-015 | Publicar una mascota se hace en una sola pantalla. | Una persona nueva completa el formulario en menos de 3 minutos (por validar). | Prueba con una persona. | Confirmado (D-33) |
| RNF-016 | Las acciones con consecuencias (aceptar, rechazar, no disponible con pendientes, restaurar) piden confirmación y explican qué ocurrirá. | 100 % de esas acciones con confirmación. | Prueba de aceptación. | Confirmado (RN-019, RF-017) |
| RNF-017 | Toda vista informa estados de carga, vacío y error en lugar de quedar en blanco. | 0 pantallas en blanco ante lista vacía o fallo. | Prueba de aceptación. | Confirmado (D-33) |

## 7. Accesibilidad

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-018 | Accesibilidad de nivel básico: textos alternativos en las fotos, contraste legible y uso completo con teclado. | Cada foto con texto alternativo; contraste mínimo WCAG 2.1 AA (por validar); todas las acciones alcanzables con teclado. | Revisión con herramienta de accesibilidad y prueba manual. | Confirmado (D-16), métrica por validar |
| RNF-019 | Toda acción que se hace con un gesto de deslizar tiene una alternativa con botón. | 100 % de gestos con botón equivalente. | Prueba de aceptación. | Confirmado (documento de visión) |
| RNF-020 | El significado de un estado nunca depende solo del color. | Texto o icono acompañan a cada estado. | Revisión visual. | Confirmado (D-33) |

## 8. Compatibilidad

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-021 | Interfaz adaptable a móvil, tablet y escritorio. | Funciona desde 360 px de ancho sin desplazamiento horizontal. | Prueba en tres anchos. | Confirmado (D-16) |
| RNF-022 | Funciona en las dos últimas versiones de Chrome, Firefox, Edge y Safari. | Caso práctico completo en cada navegador. | Prueba manual. | Confirmado (D-33), métrica por validar |
| RNF-023 | La sincronización entre sesiones funciona entre pestañas del mismo navegador y del mismo sitio. | Caso práctico con dos pestañas. | Prueba de aceptación. | Confirmado |

## 9. Mantenibilidad

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-024 | Las tres vistas reutilizan los mismos componentes de tarjeta y las mismas acciones. | Una sola implementación de «Me gusta» y «Quiero adoptar». | Revisión de código. | Confirmado (documento de visión) |
| RNF-025 | Ningún módulo funcional accede directamente al almacenamiento: lo hace a través de una capa de persistencia centralizada. | 0 accesos directos fuera de esa capa. | Revisión de código. | Confirmado (requisito técnico recibido) |
| RNF-026 | Código con comentarios, nombres de tests y logs en inglés; textos al usuario en español. | Cumplimiento de la convención del repositorio. | Revisión de código. | Confirmado (CLAUDE.md) |

## 10. Auditoría y trazabilidad

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-027 | Cada registro modificable guarda un identificador único, su versión, la fecha de creación, la fecha de la última modificación y quién la hizo. | 100 % de los registros modificables. | Revisión del modelo de datos. | Confirmado (requisito técnico recibido) |
| RNF-028 | Las solicitudes cerradas por el sistema guardan el motivo. | 100 % de cierres automáticos con motivo. | Prueba de aceptación. | Confirmado (D-19, D-22) |

## 11. Integridad y consistencia de datos

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-029 | Las operaciones que modifican varios registros a la vez (aceptar una solicitud, cerrar pendientes, marcar no disponible) se aplican completas o no se aplican. | 0 estados intermedios visibles (por ejemplo, mascota no disponible con solicitudes Pendientes). | Prueba de aceptación y revisión de código. | Confirmado (D-33) |
| RNF-030 | No se sobrescribe en silencio un registro modificado por otra sesión (control de versión). | 100 % de los conflictos detectados y avisados. | Prueba con dos pestañas. | Confirmado (RN-018) |
| RNF-031 | Los identificadores son únicos y no dependen de la posición en una lista. | 0 identificadores repetidos. | Revisión del modelo de datos. | Confirmado (requisito técnico recibido) |
| RNF-032 | Toda solicitud, favorito y mascota referencia a registros existentes. | 0 referencias huérfanas tras cualquier operación o restauración. | Prueba tras restaurar y tras operaciones cruzadas. | Confirmado (D-33) |

## 12. Recuperación ante fallos

| ID | Requerimiento | Métrica o criterio | Verificación | Estado |
|---|---|---|---|---|
| RNF-033 | Si el almacenamiento está lleno, la operación no se pierde en silencio: se informa con un mensaje claro y los datos existentes no se dañan. | 0 pérdidas silenciosas; 0 datos corruptos. | Prueba llenando el almacenamiento. | Confirmado (D-33) |
| RNF-034 | Si los datos guardados están dañados, se informa y se ofrece restaurar los datos de demostración. | La aplicación no queda inutilizable. | Prueba con datos corruptos. | Confirmado (D-33) |
| RNF-035 | Restaurar los datos de demostración devuelve un estado consistente en todas las sesiones. | Estado idéntico al inicial y sin referencias huérfanas. | Prueba de aceptación. | Confirmado (D-25) |

## 13. Nota de revisión

Los requerimientos que nacieron como propuesta del analista fueron aceptados por el cliente (D-33). Las métricas marcadas «por validar» deben medirse durante las pruebas.
