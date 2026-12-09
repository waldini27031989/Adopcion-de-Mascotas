# 10 — Modelo conceptual de datos

| Campo | Valor |
|---|---|
| Versión | 0.3 (borrador) |
| Relacionado con | [05](05-functional-requirements.md) · [07](07-business-rules.md) · [06](06-non-functional-requirements.md) |

Este modelo es **conceptual**: describe qué información maneja el negocio, no cómo se guarda. No define tablas, tipos de almacenamiento ni formato de archivos.

## 1. Entidades

| ID | Entidad | Descripción | Se comparte entre sesiones |
|---|---|---|---|
| ENT-01 | Usuario | Persona natural que usa la plataforma. Es responsable de sus mascotas e interesado en las ajenas. | Sí |
| ENT-02 | Mascota | Perro o gato ofrecido en adopción. | Sí |
| ENT-03 | Foto | Imagen de una mascota. Una mascota tiene al menos una. | Sí |
| ENT-04 | Zona | Zona de Cochabamba, de una lista predefinida, con un punto representativo para el mapa. | Sí (catálogo de referencia) |
| ENT-05 | Solicitud | Petición de un interesado para adoptar una mascota. | Sí |
| ENT-06 | Favorito | Marca «Me gusta» de un usuario sobre una mascota. | Sí (privado de su usuario) |
| ENT-07 | Sesión | Usuario activo en una pestaña y las mascotas «pasadas» en la exploración. | **No**: es propia de cada pestaña (RN-002, RN-017) |

## 2. Atributos

**Atributos de control comunes** a ENT-01, ENT-02, ENT-05 y los demás registros modificables (RNF-027, RNF-031): identificador único, versión, fecha de creación, fecha de última modificación y quién la hizo.

### ENT-01 Usuario

| Atributo | Obligatorio | Descripción |
|---|---|---|
| Nombre | Sí | Nombre con que se identifica. |
| Teléfono | Condicional | Debe haber al menos teléfono o correo. |
| Correo | Condicional | Idem. |
| Es de ejemplo | Sí | Indica si proviene de los datos iniciales. |

### ENT-02 Mascota

| Atributo | Obligatorio | Valores o descripción |
|---|---|---|
| Responsable | Sí | Usuario que la publicó. |
| Nombre | Sí | Texto breve. |
| Especie | Sí | Perro o gato (RN-001). |
| Etapa de vida | Sí | Cachorro, joven, adulto o senior (D-05). |
| Sexo | Sí | Macho o hembra. |
| Descripción | Sí | Texto breve, máx. 500 caracteres (por validar). |
| Zona | Sí | Una zona de ENT-04 (RN-014). |
| Contacto del responsable | Sí | Nombre y teléfono o correo para esta publicación; se propone con los del perfil (D-26). |
| Tamaño | No | Pequeño, mediano o grande. |
| Vacunación | No | Sí, no o no sabe. |
| Esterilización | No | Sí, no o no sabe. |
| Convivencia con niños | No | Sí, no o no sabe. |
| Convivencia con otras mascotas | No | Sí, no o no sabe. |
| Disponible | Sí | Verdadero al publicar (RN-021). Falso cuando deja de ofrecerse. |

### ENT-03 Foto

| Atributo | Obligatorio | Descripción |
|---|---|---|
| Mascota | Sí | A cuál pertenece. |
| Orden | Sí | La primera es la foto principal. |
| Imagen | Sí | La imagen. Formato y tamaño máximos: PA-03. |

### ENT-04 Zona

| Atributo | Obligatorio | Descripción |
|---|---|---|
| Nombre | Sí | Nombre de la zona. |
| Punto representativo | Sí | Ubicación aproximada para el mapa; no es una dirección real. |

### ENT-05 Solicitud

| Atributo | Obligatorio | Descripción |
|---|---|---|
| Mascota | Sí | Mascota solicitada. |
| Interesado | Sí | Usuario que pide adoptar. Su nombre y contacto se toman del usuario. |
| Estado | Sí | Pendiente, Aceptada o Rechazada (RN-008). |
| Mensaje | No | Texto opcional, máx. 300 caracteres (por validar). |
| Motivo de cierre | Condicional | Solo si el sistema la cerró: «Mascota ya dada en adopción» o «Mascota ya no disponible» (RNF-028). |
| Vista por el responsable | Sí | Alimenta el aviso de solicitudes nuevas (RF-015). |
| Vista por el interesado | Sí | Alimenta el indicador de solicitudes resueltas no vistas (D-30). |
| Fecha de resolución | Condicional | Cuando pasa a Aceptada o Rechazada. |

### ENT-06 Favorito

| Atributo | Obligatorio | Descripción |
|---|---|---|
| Usuario | Sí | Quien marca. |
| Mascota | Sí | Mascota marcada. |

### ENT-07 Sesión (no compartida)

| Atributo | Descripción |
|---|---|
| Usuario activo | ID, nombre y datos mínimos del usuario de esa pestaña (RN-002). |
| Mascotas pasadas | Mascotas descartadas con «Pasar» durante esa sesión (RN-017). |
| Filtros activos | Especie, etapa de vida y zona elegidas en esa pestaña. |

## 3. Relaciones y cardinalidades

| Relación | Cardinalidad | Nota |
|---|---|---|
| Usuario **publica** Mascota | 1 : 0..N | Una mascota tiene un solo responsable. |
| Mascota **tiene** Foto | 1 : 1..N | Al menos una foto; sin máximo (D-06). |
| Mascota **está en** Zona | N : 1 | |
| Usuario **realiza** Solicitud (como interesado) | 1 : 0..N | |
| Mascota **recibe** Solicitud | 1 : 0..N | |
| Usuario **marca** Mascota (Favorito) | N : M, resuelta por Favorito | |

```mermaid
erDiagram
    USUARIO ||--o{ MASCOTA : publica
    MASCOTA ||--|{ FOTO : tiene
    ZONA ||--o{ MASCOTA : ubica
    USUARIO ||--o{ SOLICITUD : realiza
    MASCOTA ||--o{ SOLICITUD : recibe
    USUARIO ||--o{ FAVORITO : marca
    MASCOTA ||--o{ FAVORITO : es_marcada
```

## 4. Restricciones de integridad

| ID | Restricción | Regla o requerimiento |
|---|---|---|
| IC-01 | Una mascota tiene exactamente un responsable que es un usuario existente. | RN-012 |
| IC-02 | Una mascota tiene al menos una foto. | RN-015 |
| IC-03 | La especie solo admite perro o gato. | RN-001 |
| IC-04 | Una mascota pertenece a una zona de la lista predefinida. | RN-014 |
| IC-05 | Un usuario tiene al menos un teléfono o un correo, y su contacto no se repite en otro usuario. | RN-002, D-27 |
| IC-06 | Existe como máximo una solicitud por par (interesado, mascota), en cualquier estado. | RN-007, D-29 |
| IC-07 | El interesado de una solicitud no es el responsable de la mascota. | RN-004 |
| IC-08 | Una solicitud solo se crea sobre una mascota disponible. | RN-011 |
| IC-09 | Los estados Aceptada y Rechazada son finales; solo Pendiente puede cambiar. | RN-008 |
| IC-10 | Una mascota tiene a lo sumo una solicitud Aceptada. Al aceptarla, la mascota pasa a no disponible y no quedan solicitudes Pendientes. Si el responsable la vuelve a ofrecer después, la solicitud Aceptada se conserva (D-29). | RN-009 |
| IC-11 | Si una mascota no está disponible por una decisión del responsable, no tiene solicitudes Pendientes. | RN-010 |
| IC-12 | Una solicitud Rechazada por el sistema tiene motivo de cierre. | RNF-028 |
| IC-13 | Existe como máximo un favorito por par (usuario, mascota), y el usuario no es el responsable de la mascota. | RN-016 |
| IC-14 | Los identificadores son únicos y no dependen de la posición en una lista. | RNF-031 |
| IC-15 | Toda referencia entre registros apunta a un registro existente, también tras restaurar los datos. | RNF-032 |
| IC-16 | Los registros modificables llevan versión y datos de la última modificación; una modificación basada en una versión antigua se rechaza. | RN-018, RNF-027, RNF-030 |

## 5. Datos de referencia

### Zonas de Cochabamba (propuesta, PA-01)

Centro, Norte, Sur, Cala Cala, Queru Queru, Sarco, Recoleta, Hipódromo.

Es una propuesta de partida. La lista final y los puntos representativos se confirman antes de implementar.

### Datos de ejemplo iniciales (H-02)

| Elemento | Cantidad aproximada | Contenido |
|---|---|---|
| Usuarios | 4 | Dos con mascotas publicadas (Ana, Luis), uno con favoritos y solicitudes (Marta), uno sin datos (Pablo). |
| Mascotas | 12 | Perros y gatos, varias etapas y zonas; 2 no disponibles. |
| Solicitudes | Algunas | Una en cada estado, para poder demostrar las vistas de resultado. |
| Favoritos | Algunos | Pertenecen a Marta; al menos uno sobre una mascota no disponible. |

## 6. Ciclo de vida de la mascota

```mermaid
stateDiagram-v2
    [*] --> Disponible: Publicar
    Disponible --> NoDisponible: Responsable la retira o acepta una solicitud
    NoDisponible --> Disponible: Responsable la vuelve a ofrecer
```

La mascota no se elimina (RN-013). Las solicitudes cerradas no se reabren al volver a estar disponible (D-29).
