# Idea del proyecto

> **Nombre provisional:** pesca-fullstack. El nombre definitivo de la aplicación está todavía por decidir.

## 1. Descripción

Aplicación web para pescadores de costa que permite guardar tus zonas de pesca y consultar en cada una las condiciones del mar y del tiempo: oleaje, viento, presión y temperatura, tanto en el momento actual como en la previsión por horas.

Está pensada sobre todo para usarse desde el móvil, antes de salir a pescar o estando ya en el sitio.

## 2. Problema que resuelve

Cuando quiero saber si merece la pena ir a pescar, tengo que mirar varias páginas distintas: una para el oleaje, otra para el viento, otra para la presión… Además, esas páginas no están pensadas para la pesca ni recuerdan mis sitios habituales, así que cada vez tengo que buscar la ubicación de nuevo.

Esta aplicación junta en un solo lugar los datos que más influyen en la pesca y los muestra directamente para mis zonas guardadas. De un vistazo puedo ver cómo está el mar en cada una y decidir a cuál ir.

## 3. Usuario objetivo

- Pescadores aficionados de costa (playa, espigón y roca).
- En esta primera versión, la aplicación es para uso propio y de algunos conocidos, sin fines comerciales.
- Usuarios que consultan la información sobre todo desde el móvil y que no necesitan conocimientos de meteorología: los datos se presentan de forma sencilla.

## 4. Funcionalidades principales

Son las funcionalidades que voy a desarrollar en esta fase del proyecto:

1. **Gestión de zonas de pesca:** crear, ver, editar y eliminar zonas. Cada zona tiene nombre, ubicación, tipo de sitio (playa, espigón o roca) y notas. Para que nadie tenga que escribir coordenadas a mano, la ubicación se puede indicar de dos formas:
   - **"Usar mi ubicación actual":** la aplicación toma la posición del móvil. Es la opción pensada para guardar la zona estando en el sitio.
   - **Pegar la ubicación copiada de Google Maps** en un único campo, con una pequeña ayuda que explica cómo copiarla y un enlace para comprobar el punto en el mapa antes de guardar.

   La ubicación se valida antes de guardarla: formato correcto (también con coma decimal), valores dentro de rango y que el punto tenga datos marinos, para avisar si la ubicación no está en la costa.
2. **Condiciones actuales de cada zona:** altura, periodo y dirección del oleaje; velocidad, dirección y rachas del viento; presión atmosférica y si está subiendo, bajando o estable; temperatura del aire y del agua.
3. **Previsión por horas:** evolución de esas condiciones a lo largo del día para elegir el mejor momento.
4. **Índice de pesca orientativo:** una valoración sencilla (buena, regular, mala) calculada a partir del oleaje, el viento y la tendencia de la presión.
5. **Diseño adaptado al móvil:** la interfaz se diseña primero para móvil y se adapta a tablet y ordenador.
6. **Preferencias del usuario:** unidades (por ejemplo, km/h o nudos) y tema claro u oscuro, guardadas en el propio navegador.
7. **Navegación entre páginas:** inicio con mis zonas, detalle de cada zona, formulario de zona y página 404.
8. **Backend propio como intermediario:** el servidor (Express) consulta los datos meteorológicos a una API pública y gratuita (Open-Meteo) y se los entrega al frontend ya preparados.

Los datos son orientativos y proceden de modelos meteorológicos. La aplicación mostrará un aviso indicando que no deben usarse para la navegación ni como única fuente para tomar decisiones de seguridad.

## 5. Funcionalidades opcionales

Si me da tiempo, añadiré en esta fase alguna de estas mejoras. Al lado de cada una, cómo ha quedado (actualizado el 31/12/2026):

- **Instalación en el móvil (PWA):** que la aplicación se pueda instalar desde el navegador con su icono, como si fuera una app. *Pendiente: mejor después del proyecto 6, porque la caché sin conexión depende de cómo queden los datos y los usuarios.*
- **Mapa para elegir la zona:** una tercera forma de indicar la ubicación, moviendo un marcador sobre un mapa (Leaflet con mapas de OpenStreetMap). También permitiría ver todas mis zonas en un mapa. *Hecho: en el formulario, en Mis zonas (vista de mapa) y en el detalle de cada zona.*
- **Mejores horas del día:** destacar automáticamente las horas con mejores condiciones. *Hecho: tarjeta "Mejores horas para pescar", con el amanecer y el atardecer.*
- **Filtros y ordenación:** filtrar las zonas por tipo de sitio y reordenarlas arrastrándolas. *Hecho el filtro por tipo y el orden (nombre, más recientes, más cerca). Ordenarlas arrastrándolas queda para después del proyecto 6, porque el orden hay que guardarlo en la base de datos.*
- **Animaciones y carga diferida de páginas** para mejorar la experiencia. *Hecho las dos.*
- **Tests básicos** de algunos componentes. *Hecho, y más que básicos: 226 tests del backend y del frontend.*
- **Documentación de la API** con Swagger/OpenAPI. *Hecho.*

## 6. Datos y persistencia en esta fase

En esta fase la aplicación no tiene base de datos:

- Las zonas de pesca se guardan en el servidor, en memoria, y se cargan unos datos de ejemplo al arrancar. Al reiniciarse el servidor (por ejemplo, en un nuevo despliegue), los cambios vuelven a esos datos de ejemplo.
- Las preferencias del usuario (unidades y tema) se guardan en el navegador.
- Los datos meteorológicos no se guardan: se consultan a Open-Meteo cada vez que hacen falta.

Es una limitación conocida y asumida. La aplicación está organizada para que añadir la base de datos en el siguiente proyecto solo afecte a la parte del servidor que gestiona los datos.

## 7. Mejoras futuras

Estas mejoras no se implementan en esta fase, pero la aplicación queda preparada para ellas y están reflejadas en el tablero de Trello con la etiqueta "Futuro".

### 7.1 Base de datos (proyecto 6)

- Guardar los datos de forma permanente en una base de datos **PostgreSQL** alojada en **Neon** (plan gratuito).
- Solo cambiará la capa de acceso a datos del servidor. El frontend y la API seguirán funcionando igual.

### 7.2 Usuarios

- Registro e inicio de sesión para que cada usuario tenga sus propias zonas y su propio diario.
- Las zonas serán privadas por defecto, con la opción de compartir alguna si el usuario quiere.

### 7.3 Diario de capturas

Es la mejora que más me interesa. Permitirá apuntar cada captura con:

- **Especie y cebo**, elegidos de un catálogo con buscador. Si no están, se podrán añadir, pero la aplicación comprobará antes si ya existe uno parecido para evitar duplicados por erratas o por mayúsculas y minúsculas. Las especies tendrán también su nombre científico y sus nombres regionales (por ejemplo, lubina y robalo), para que cuenten como la misma especie.
- **Fecha, hora y lugar** de la captura, obligatorios. Habrá dos opciones: "Ahora y aquí", que usa la hora actual y la ubicación del móvil, u "Otra fecha o lugar", para apuntarla más tarde.
- **Condiciones del momento de la captura:** la aplicación guardará el oleaje, el viento, la presión y la temperatura que había en esa fecha, hora y lugar, aunque la captura se apunte días después, consultando los datos históricos de Open-Meteo.
- Peso, tamaño, si se devolvió al agua y notas (opcionales).

### 7.4 Estadísticas

A partir del diario de capturas, ver en qué condiciones, con qué cebos y en qué zonas se pesca más cada especie. Por ejemplo: "las lubinas en esta zona salen con presión bajando y ola de menos de 1 metro".

### 7.5 Pesca de interior

- Ampliar la aplicación a ríos, embalses y lagos.
- En estas zonas no se muestran oleaje ni mareas, pero sí viento, temperatura, presión y lluvia.
- Nuevas especies y cebos de agua dulce en el catálogo.
- **Pendiente de investigar (spike):** si existen fuentes gratuitas con datos de caudal y nivel de ríos y embalses. Si no las hay, la pesca de interior funcionará igualmente sin esos datos.

### 7.6 Buscar la zona por su nombre

Al crear una zona, escribir el nombre del sitio ("Altafulla", "playa de Altafulla") y elegirlo de una lista de sugerencias que aparece mientras se escribe, sin coordenadas ni Google Maps.

- **Por qué basta con el nombre:** los modelos meteorológicos trabajan con cuadrículas de varios kilómetros, así que dentro de una misma playa los datos son prácticamente iguales en un extremo y en el otro. No hace falta un punto exacto.
- **Zonas ya definidas:** un catálogo de playas y zonas de pesca con su nombre, municipio, provincia y una ubicación de referencia. Se podría crear a partir de datos abiertos (la Guía de Playas del Ministerio o los datos de OpenStreetMap) y guardarlo en la base de datos del proyecto 6, para que el buscador funcione sin depender de servicios externos.
- **Para sitios que no estén en el catálogo** (un pueblo, un puerto), usar un servicio de búsqueda de lugares: el de Open-Meteo, que es gratuito y sin clave, encuentra pueblos y ciudades; para playas concretas haría falta uno con datos de OpenStreetMap, respetando sus condiciones de uso.
- **Con usuarios:** las zonas que crea una persona podrían quedar disponibles para los demás (zonas públicas), y el catálogo iría creciendo con el uso.
- Las formas actuales (ubicación del móvil y pegar desde Google Maps) se mantendrían para los puntos que no tengan nombre, como una roca concreta.

### 7.7 Otras mejoras

- Avisos informativos sobre normativa (vedas, tallas mínimas, licencias), indicando siempre que hay que consultar la normativa oficial.
- Añadir AEMET como fuente adicional de datos para España.
- Guardar temporalmente en el servidor las respuestas de la API meteorológica para hacer menos peticiones.
- Nombre definitivo de la aplicación y, opcionalmente, un dominio propio.

## 8. Tecnologías

- **Frontend:** React, TypeScript, Tailwind CSS y React Router.
- **Backend:** Node.js con Express.
- **Datos meteorológicos:** Open-Meteo (API pública y gratuita, sin clave).
- **Organización:** tablero Kanban en Trello.
- **Despliegue:** Vercel.
- **Base de datos (proyecto 6):** PostgreSQL en Neon.

## 9. Enlaces

- **Repositorio:** [github.com/alfredo93rh/pesca-fullstack](https://github.com/alfredo93rh/pesca-fullstack)
- **Tablero de Trello:** [pesca-fullstack · Fase 5](https://trello.com/b/vJTkzRSy/pesca-fullstack-fase-5)
- **Aplicación desplegada:** [pesca-fullstack.vercel.app](https://pesca-fullstack.vercel.app)
