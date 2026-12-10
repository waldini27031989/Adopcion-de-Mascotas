# Plataforma Web de Adopción Responsable de Mascotas

Visión y alcance — base para el levantamiento de requerimientos

> **Actualizado el 2026-12-08** con las decisiones de la sesión de levantamiento (sesión simulada multiusuario, decisión del responsable sobre las solicitudes, aviso interno, ciudad de Cochabamba y persistencia de datos). El detalle y la trazabilidad están en [docs/requirements/](requirements/00-business-overview.md); ver los cambios en [02-scope.md](requirements/02-scope.md).

## 1. Antecedentes

Actualmente, muchas personas que tienen mascotas y no pueden continuar cuidándolas buscan nuevos hogares para ellas mediante publicaciones en redes sociales, grupos de mensajería o contactos personales.

Por otro lado, existen personas interesadas en adoptar mascotas que no cuentan con un medio organizado para encontrar animales disponibles para adopción, conocer sus características o contactar directamente con quienes los ofrecen.

Esta situación hace que el proceso de adopción dependa principalmente de publicaciones dispersas, las cuales pueden perder visibilidad con el tiempo y dificultar el acceso a información relevante sobre las mascotas.

Ante esta necesidad, surge la idea de desarrollar una plataforma web que centralice la información de mascotas disponibles para adopción y facilite el contacto entre las personas que desean dar una mascota en adopción y quienes buscan adoptar.

## 2. Identificación del problema

La falta de una plataforma centralizada para la adopción de mascotas dificulta que las personas encuentren animales disponibles y que quienes necesitan ofrecerlos en adopción puedan llegar a posibles adoptantes.

Esta problemática afecta principalmente a:

- **Personas que buscan dar mascotas en adopción:** tienen dificultades para encontrar adoptantes adecuados y mantener visible la información de sus animales.
- **Personas interesadas en adoptar:** deben buscar en diferentes medios, lo que dificulta comparar opciones y encontrar mascotas que se ajusten a sus preferencias.

Como consecuencia, el proceso de adopción resulta poco organizado, consume tiempo y puede reducir las posibilidades de que las mascotas encuentren un hogar adecuado.

Por ello, se plantea desarrollar una solución tecnológica que facilite el acceso a la información y mejore la experiencia de búsqueda mediante una plataforma web intuitiva y accesible.

## 3. Objetivos del proyecto

### Objetivo general

Desarrollar una plataforma web que facilite el proceso de adopción responsable de mascotas mediante la publicación, consulta y gestión de información de animales disponibles, conectando a personas que desean dar mascotas en adopción con posibles adoptantes.

### Objetivos específicos

1. Implementar un catálogo de mascotas disponibles para adopción que permita visualizar información relevante como fotografía, nombre, especie, edad, características y descripción de ubicación.
2. Desarrollar un formulario que permita registrar mascotas para su publicación en la plataforma, facilitando a sus responsables ofrecerlas en adopción.
3. Permitir que los usuarios interesados consulten los perfiles de las mascotas y soliciten adoptar y, si el responsable acepta, accedan a su contacto para iniciar el proceso de adopción.
4. Demostrar el funcionamiento del flujo de publicación, consulta y contacto mediante un caso práctico de adopción dentro de la aplicación.

## 4. Alcance y solución técnica

### 4.1 Alcance funcional

La aplicación web permitirá centralizar la información de mascotas disponibles para adopción y facilitar la interacción entre las personas que desean ofrecer una mascota y aquellas interesadas en adoptarla.

El sistema contemplará las siguientes funcionalidades:

- Visualización de un catálogo de mascotas disponibles para adopción.
- Consulta del perfil detallado de cada mascota.
- Registro de mascotas mediante un formulario sencillo.
- Publicación de fotografías, características y datos de ubicación.
- Inicio de sesión simulado (sin contraseña) por pestaña: elegir un usuario de ejemplo o registrarse con datos mínimos.
- Búsqueda y filtrado de mascotas por especie, etapa de vida y zona.
- Exploración de mascotas mediante tarjetas visuales y una vista de exploración Cover Flow.
- Visualización geográfica de mascotas disponibles mediante un mapa interactivo.
- Posibilidad de marcar mascotas como favoritas («Me gusta»), de uso personal.
- Registro de solicitudes de adopción mediante la acción «Quiero adoptar», con aviso interno al responsable.
- Decisión del responsable sobre cada solicitud: «Dar en adopción» o «Rechazar».
- Acceso a los datos de contacto del responsable **solo cuando su solicitud fue aceptada**.
- Gestión de la disponibilidad de las mascotas por parte de sus responsables.
- Uso simultáneo desde varias pestañas con usuarios distintos, con actualización en vivo y persistencia de los datos.

La plataforma tendrá como finalidad facilitar la publicación, exploración y contacto, sin implementar un proceso complejo de evaluación de adoptantes. La única decisión formal es la del responsable de aceptar o rechazar cada solicitud.

### 4.2 Registro y publicación de mascotas

La persona que desea ofrecer una mascota en adopción podrá registrarla mediante un formulario sencillo.

**Datos de registro**

- Nombre de la mascota.
- Especie: perro o gato.
- Etapa de vida: cachorro, joven, adulto o senior.
- Sexo.
- Descripción breve.
- Fotografía (al menos una obligatoria, sin límite máximo definido).
- Zona: barrio de Cochabamba o Tiquipaya (lista predefinida de 453 barrios; la plataforma opera solo en esa área).
- Datos de contacto del responsable (nombre y teléfono o correo).
- Opcionales: tamaño, vacunación, esterilización, convivencia con niños y con otras mascotas.

Una vez registrada, la mascota podrá visualizarse en el catálogo de la aplicación, siempre que se encuentre disponible para adopción.

**Gestión de disponibilidad**

Cada mascota tendrá un estado de disponibilidad representado mediante un valor booleano:

- `true`: la mascota está disponible para adopción.
- `false`: la mascota ya no está disponible para adopción.

El responsable podrá modificar este estado mediante una acción sencilla que permita indicar si continúa ofreciendo la mascota en adopción.

Cuando una mascota deje de estar disponible, ya no aparecerá en las vistas públicas de mascotas disponibles, aunque su información podrá mantenerse registrada en la aplicación.

### 4.3 Exploración (Cover Flow)

Se implementará una vista de exploración basada en tarjetas individuales que permita descubrir mascotas de manera visual e intuitiva.

**Funcionalidades**

- Mostrar la mascota activa al frente de un carrusel Cover Flow, con las vecinas inclinadas a los lados (ver [04-prototipado-visual](04-prototipado-visual.md), sección 5).
- Recorrer las mascotas arrastrando de lado, con flechas o con puntos indicadores; «Pasar» y «Me gusta» son siempre botones visibles.
- Mostrar fotografía, nombre, etapa de vida, especie y zona.
- Permitir marcar una mascota con la acción «Me gusta».
- Permitir descartar una mascota con la acción «Pasar»; no vuelve a aparecer durante esa sesión.
- Incorporar una acción explícita de «Quiero adoptar».
- Acceder al perfil detallado de la mascota.

El «Me gusta» permitirá expresar interés o guardar una preferencia, mientras que «Quiero adoptar» representará la intención de iniciar el proceso de adopción.

No se implementará un sistema de coincidencias mutuas ni un mecanismo de aceptación automática entre usuarios.

### 4.4 Exploración mediante catálogo de tarjetas

Se implementará una vista de catálogo que permita consultar varias mascotas simultáneamente mediante tarjetas visuales.

**Funcionalidades**

- Mostrar fotografías y características principales de las mascotas.
- Visualizar varias mascotas disponibles en una misma pantalla.
- Acceder al perfil detallado de cada mascota.
- Permitir marcar mascotas como favoritas o expresar interés.
- Marcar «Me gusta» desde la tarjeta; la acción «Quiero adoptar» se pide desde el perfil (VD-16).
- Facilitar la exploración y comparación de las mascotas disponibles.

Esta vista utilizará la misma información y funcionalidades de la aplicación, ofreciendo una alternativa de navegación respecto a la exploración Cover Flow.

### 4.5 Búsqueda y filtrado

La aplicación permitirá localizar mascotas mediante una búsqueda y filtros básicos.

**Criterios de búsqueda**

- Especie.
- Etapa de vida.
- Zona de Cochabamba.

Los filtros se aplican en las tres vistas (catálogo, exploración y mapa) y se combinan entre sí. No hay búsqueda por texto. El orden por defecto es de la más reciente a la más antigua.

Se utilizará una implementación de búsqueda simulada desde el frontend, basada en un conjunto de datos JSON y una lógica de consulta y filtrado que permita representar el comportamiento de un sistema de búsqueda como Elasticsearch.

No se implementará un servidor Elasticsearch real ni un backend específico para la búsqueda.

### 4.6 Vista de mapa interactivo

Se incorporará una vista geográfica que permita explorar las mascotas disponibles para adopción según su ubicación.

**Funcionalidades**

- Mostrar un mapa de Cochabamba y Tiquipaya.
- Representar las mascotas mediante marcadores.
- Mostrar únicamente mascotas disponibles para adopción.
- Visualizar una tarjeta resumida al seleccionar un marcador.
- Acceder al perfil completo de la mascota.
- Posicionar cada mascota en un punto **aproximado** representativo de su zona, sin exponer la ubicación exacta del responsable.

### 4.7 Solicitud de adopción

La persona interesada podrá iniciar una solicitud de adopción mediante la acción «Quiero adoptar», disponible en el perfil de la mascota y en la exploración.

**Flujo funcional**

1. La persona interesada selecciona una mascota disponible que no sea suya y utiliza la acción «Quiero adoptar».
2. La aplicación registra una solicitud en estado **Pendiente**, asociada a la mascota y a la persona interesada, y avisa al responsable dentro de la plataforma.
3. El responsable visualiza la solicitud junto con los datos de contacto del interesado.
4. El responsable elige **«Dar en adopción»** o **«Rechazar»**.
5. Si acepta, la solicitud pasa a **Aceptada**, la mascota pasa a no disponible y deja de mostrarse en las vistas públicas, las demás solicitudes pendientes se cierran como rechazadas con el motivo «Mascota ya dada en adopción», y el interesado aceptado accede al contacto del responsable.
6. Si rechaza, la solicitud pasa a **Rechazada**, la mascota sigue disponible y esa persona no puede volver a solicitarla.
7. Si el responsable marca la mascota como no disponible sin aceptar a nadie, las solicitudes pendientes también se cierran.

Una persona no puede solicitar sus propias mascotas ni enviar dos solicitudes sobre la misma mascota. El interesado consulta el estado de sus solicitudes en «Mis solicitudes».

La solicitud de adopción no implicará una aprobación automática ni garantizará que la mascota sea entregada al solicitante: la decisión es siempre del responsable.

No se implementará un sistema complejo de aprobación, entrevistas, seguimiento o validación de adoptantes. La cancelación de solicitudes por el interesado queda para una versión posterior.

### 4.8 Limitaciones del alcance

Para mantener el proyecto sencillo y enfocado en su objetivo principal, no se contemplan las siguientes funcionalidades:

- Autenticación real de usuarios (contraseñas, recuperación de acceso). Solo se contempla la sesión simulada.
- Validación de identidad de los adoptantes.
- Evaluación o calificación de solicitudes.
- Proceso de aprobación formal de adopciones (entrevistas, requisitos, seguimiento). La decisión simple de aceptar o rechazar sí está dentro del alcance.
- Chat interno o sistema de mensajería.
- Notificaciones por canales externos (correo, SMS, push). El aviso dentro de la plataforma sí está dentro del alcance.
- Administrador o moderador, y refugios u organizaciones como responsables (versión posterior).
- Eliminación de publicaciones y cancelación de solicitudes (versión posterior).
- Seguimiento posterior a la adopción.
- Sistema de coincidencias mutuas estilo Tinder.
- Integración con servicios externos de búsqueda.
- Implementación de un servidor Elasticsearch real.
- Funcionalidades de navegación o seguimiento geográfico.

## 5. Tecnología propuesta

La aplicación se desarrollará utilizando tecnologías modernas orientadas a la construcción de interfaces web, priorizando la mantenibilidad, reutilización de componentes y diseño responsive.

| Tecnología | Propósito |
| --- | --- |
| React | Construcción de la interfaz de usuario y gestión de los componentes de la aplicación. |
| TypeScript | Tipado estático para mejorar la calidad, mantenibilidad y seguridad del código. |
| Vite | Herramienta de configuración, desarrollo y compilación del proyecto. |
| Tailwind CSS | Estilización de la interfaz mediante clases utilitarias, permitiendo desarrollar un diseño moderno, consistente y responsive. |
| Leaflet | Implementación del mapa interactivo y visualización de marcadores de mascotas. |
| OpenStreetMap | Proveedor de datos cartográficos para la visualización del mapa. |
| Lucide React | Biblioteca de iconografía para mantener una interfaz visual consistente. |

## 6. Consideraciones de implementación

- La aplicación se desarrollará como un proyecto frontend utilizando React y TypeScript.
- La interfaz será responsive, adaptándose a dispositivos móviles, tablets y escritorio.
- Se utilizarán componentes reutilizables para mantener la consistencia visual y facilitar el mantenimiento.
- La información se cargará inicialmente desde archivos JSON y se conservará en el navegador: los datos persistidos no se sobrescriben al recargar.
- Se simulará un entorno multiusuario sin backend: cada pestaña mantiene su propia sesión, las pestañas comparten los mismos datos y se actualizan entre sí sin recargar.
- Los registros modificables llevan control de versión para evitar sobrescrituras silenciosas entre pestañas.
- Debe existir una acción de restaurar los datos de demostración, con confirmación explícita.
- La búsqueda y filtrado se implementarán mediante lógica frontend, simulando el comportamiento de un motor de búsqueda como Elasticsearch.
- La visualización geográfica se realizará mediante Leaflet y OpenStreetMap.
- No se contempla la implementación de un backend ni de una base de datos real para esta versión demostrativa.
- La vista de mapa tendrá como finalidad facilitar la localización de mascotas según su ubicación registrada, sin incorporar funciones de navegación, cálculo de distancias o seguimiento geográfico.
