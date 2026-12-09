# Plataforma Web de Adopción Responsable de Mascotas

Visión y alcance — base para el levantamiento de requerimientos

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
3. Permitir que los usuarios interesados consulten los perfiles de las mascotas y accedan a información de contacto para iniciar el proceso de adopción.
4. Demostrar el funcionamiento del flujo de publicación, consulta y contacto mediante un caso práctico de adopción dentro de la aplicación.

## 4. Alcance y solución técnica

### 4.1 Alcance funcional

La aplicación web permitirá centralizar la información de mascotas disponibles para adopción y facilitar la interacción entre las personas que desean ofrecer una mascota y aquellas interesadas en adoptarla.

El sistema contemplará las siguientes funcionalidades:

- Visualización de un catálogo de mascotas disponibles para adopción.
- Consulta del perfil detallado de cada mascota.
- Registro de mascotas mediante un formulario sencillo.
- Publicación de fotografías, características y datos de ubicación.
- Búsqueda y filtrado de mascotas por especie, edad y ubicación.
- Exploración de mascotas mediante tarjetas visuales y una vista de navegación estilo Tinder.
- Visualización geográfica de mascotas disponibles mediante un mapa interactivo.
- Posibilidad de marcar mascotas como favoritas o expresar interés.
- Registro de solicitudes de adopción mediante la acción «Quiero adoptar».
- Acceso a los datos de contacto del responsable de la mascota.
- Gestión de la disponibilidad de las mascotas por parte de sus responsables.

La plataforma tendrá como finalidad facilitar la publicación, exploración y contacto, sin implementar un proceso complejo de evaluación o aprobación de adoptantes.

### 4.2 Registro y publicación de mascotas

La persona que desea ofrecer una mascota en adopción podrá registrarla mediante un formulario sencillo.

**Datos de registro**

- Nombre de la mascota.
- Especie: perro o gato.
- Edad.
- Sexo.
- Descripción breve.
- Fotografía.
- Ciudad o ubicación.
- Datos de contacto del responsable.

Una vez registrada, la mascota podrá visualizarse en el catálogo de la aplicación, siempre que se encuentre disponible para adopción.

**Gestión de disponibilidad**

Cada mascota tendrá un estado de disponibilidad representado mediante un valor booleano:

- `true`: la mascota está disponible para adopción.
- `false`: la mascota ya no está disponible para adopción.

El responsable podrá modificar este estado mediante una acción sencilla que permita indicar si continúa ofreciendo la mascota en adopción.

Cuando una mascota deje de estar disponible, ya no aparecerá en las vistas públicas de mascotas disponibles, aunque su información podrá mantenerse registrada en la aplicación.

### 4.3 Exploración estilo Tinder

Se implementará una vista de exploración basada en tarjetas individuales que permita descubrir mascotas de manera visual e intuitiva.

**Funcionalidades**

- Mostrar una mascota por tarjeta.
- Navegar entre mascotas mediante botones o gestos de deslizamiento.
- Mostrar fotografía, nombre, edad, especie y ubicación.
- Permitir marcar una mascota con la acción «Me gusta».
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
- Incorporar la acción «Quiero adoptar».
- Facilitar la exploración y comparación de las mascotas disponibles.

Esta vista utilizará la misma información y funcionalidades de la aplicación, ofreciendo una alternativa de navegación respecto a la exploración estilo Tinder.

### 4.5 Búsqueda y filtrado

La aplicación permitirá localizar mascotas mediante una búsqueda y filtros básicos.

**Criterios de búsqueda**

- Especie.
- Edad.
- Ciudad o ubicación.

Se utilizará una implementación de búsqueda simulada desde el frontend, basada en un conjunto de datos JSON y una lógica de consulta y filtrado que permita representar el comportamiento de un sistema de búsqueda como Elasticsearch.

No se implementará un servidor Elasticsearch real ni un backend específico para la búsqueda.

### 4.6 Vista de mapa interactivo

Se incorporará una vista geográfica que permita explorar las mascotas disponibles para adopción según su ubicación.

**Funcionalidades**

- Mostrar un mapa de la ciudad.
- Representar las mascotas mediante marcadores.
- Mostrar únicamente mascotas disponibles para adopción.
- Visualizar una tarjeta resumida al seleccionar un marcador.
- Acceder al perfil completo de la mascota.
- Utilizar las coordenadas registradas para posicionar las mascotas en el mapa.

### 4.7 Solicitud de adopción

La persona interesada podrá iniciar una solicitud de adopción mediante la acción «Quiero adoptar», disponible en el perfil de la mascota o en las vistas de exploración.

**Flujo funcional**

1. La persona interesada selecciona una mascota y utiliza la acción «Quiero adoptar».
2. La aplicación registra una solicitud de adopción asociada a la mascota y a la persona interesada.
3. El responsable de la mascota podrá visualizar la solicitud y acceder a los datos de contacto del interesado.
4. El responsable podrá decidir si continúa ofreciendo la mascota en adopción o si cambia su estado de disponibilidad.
5. Si la mascota deja de estar disponible, se actualizará su estado y dejará de mostrarse en el catálogo público.

La solicitud de adopción no implicará una aprobación automática ni garantizará que la mascota sea entregada al solicitante.

El responsable de la mascota será quien decida cómo continuar el proceso de adopción.

No se implementará un sistema complejo de aprobación, entrevistas, seguimiento o validación de adoptantes.

### 4.8 Limitaciones del alcance

Para mantener el proyecto sencillo y enfocado en su objetivo principal, no se contemplan las siguientes funcionalidades:

- Sistema complejo de registro y autenticación de usuarios.
- Validación de identidad de los adoptantes.
- Evaluación o calificación de solicitudes.
- Proceso de aprobación formal de adopciones.
- Chat interno o sistema de mensajería.
- Notificaciones automáticas.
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
- La información de las mascotas se obtendrá inicialmente desde archivos JSON, simulando las operaciones de consulta y búsqueda de información.
- La búsqueda y filtrado se implementarán mediante lógica frontend, simulando el comportamiento de un motor de búsqueda como Elasticsearch.
- La visualización geográfica se realizará mediante Leaflet y OpenStreetMap.
- No se contempla la implementación de un backend ni de una base de datos real para esta versión demostrativa.
- La vista de mapa tendrá como finalidad facilitar la localización de mascotas según su ubicación registrada, sin incorporar funciones de navegación, cálculo de distancias o seguimiento geográfico.
