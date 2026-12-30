# Retrospectiva

## 1. Qué he aprendido

En general esta primera parte del proyecto ha sido bastante complicada para mí, puesto que mi formación es de sistemas y no de desarrollo. En **React** entendí que un componente se vuelve a ejecutar cada vez que cambia algo, y que los hooks sirven para recordar datos entre una ejecución y otra (`useState`), hacer tareas como pedir datos a la API (`useEffect`) o evitar repetir trabajo (`useMemo` y `useCallback`). También creé mis propios hooks para no repetir código. **TypeScript** me ha ayudado a detectar errores mientras programaba, y al compartir los tipos entre el frontend y el backend los dos "hablan el mismo idioma". Con **Tailwind** aprendí a diseñar primero para el móvil y a adaptarlo después a pantallas más grandes, con tema claro y oscuro. Con **React Router** organicé las páginas y la navegación, incluida una página 404. En el backend, con **Express**, separé el código por capas y aprendí a validar los datos que llegan y a responder con los códigos HTTP correctos. Por último, aprendí a usar una **API externa** (Open-Meteo) teniendo en cuenta que puede tardar o fallar, y a mostrar al usuario un mensaje claro cuando pasa. 

## 2. Cómo he conectado frontend, backend y API

Para conectar las partes de la app pensé en tres piezas: lo que ve el usuario (el frontend), mi servidor (el backend) y Open-Meteo, que es de donde salen los datos del tiempo. Cuando alguien abre una zona, la página le pide los datos a mi servidor, mi servidor se los pide a Open-Meteo, calcula el índice de pesca y la marea, y le devuelve a la página todo ya preparado. Mientras tanto, la página muestra que está cargando y, si algo falla, un mensaje con un botón para reintentar.

He hecho que el frontend no hable directamente con Open-Meteo para que toda la lógica esté en un solo sitio. Así, si algún día cambio de proveedor del tiempo, solo tengo que tocar el servidor.

Para que el frontend y el backend se entiendan, los dos usan la misma definición de los datos. Si cambio algo en un lado, el otro me avisa antes de que llegue a fallar.

Un ejemplo que comprobé en el móvil: al crear una zona con coordenadas de interior, Open-Meteo no tiene datos del mar, mi servidor lo detecta y la app me avisa y me ofrece corregir la ubicación.

Este recorrido se puede seguir paso a paso abriendo los archivos del proyecto: la página de detalle, el hook `useSpotConditions`, el cliente de la API (`client.ts`), la ruta y el controlador del servidor, el servicio que habla con Open-Meteo (`weather.service.ts`) y, por último, la propia Open-Meteo.

## 3. Principales problemas y cómo los resolví

El problema que más me costó entender fue la diferencia entre trabajar en local y en producción. Al preparar el despliegue, la IA detectó que unas importaciones del servidor que en mi ordenador funcionaban habrían fallado en Vercel, y lo corregimos antes de subirlo. También me sorprendió que, al probar solo la parte visual sin el servidor, saliera un "Error inesperado"; la IA me explicó por qué pasaba y lo cambiamos por un mensaje que se entiende. Otra cosa que noté fue que, al reiniciar el servidor, desaparecía una zona que había creado. La IA me explicó que no era un fallo: los datos se guardan en memoria, y por eso en el siguiente proyecto añadiremos una base de datos.

Otros problemas los fui viendo yo al usar la app. Me di cuenta de que el índice de pesca no debía guiarse solo por las rachas de viento, y pedí que se explicara al usuario la diferencia entre el viento normal y las rachas. Comparé las mareas con una tabla oficial: las horas coincidían casi al minuto, pero las alturas no, porque se miden desde puntos distintos. Para que nadie se confunda, ahora la app dice cuánto sube o baja el agua. También vi que en el ordenador la app quedaba demasiado estrecha y pedí adaptarla. Al desplegar, Vercel no veía mi repositorio y tuve que darle permiso en GitHub, solo para los proyectos necesarios.

En las pruebas, la IA encontró detalles de diseño que yo no había visto, como botones demasiado pequeños para el dedo o números con punto en lugar de coma. De todo esto he aprendido que hay que probar en el entorno real, con datos reales y en el móvil, porque muchos fallos solo aparecen así.

## 4. Cómo he usado la IA

En este proyecto he usado la IA (Claude) como un compañero de trabajo. Ha escrito gran parte del código, tanto de la parte visual como del servidor, y la configuración de las herramientas y del despliegue. También redactó los borradores de casi toda la documentación, que yo revisaba después. El documento sobre metodologías ágiles lo escribí yo, y la IA solo corrigió erratas y tildes. Además, me ayudó a organizar el tablero de Trello y, antes de pasarme cada cambio, comprobaba que el código compilaba y hacía pruebas automáticas.

Lo que más me ha servido es que me explicaba las cosas desde lo básico. Vengo de sistemas, y muchos conceptos de programación web eran nuevos para mí.

Las decisiones las he tomado yo: la idea de la app, qué entraba en esta versión y qué se quedaba para el futuro. También he probado cada cambio en mi ordenador y en el móvil, y lo he subido yo mismo a GitHub. Para saber si lo que hacía la IA estaba bien, lo comparaba con la realidad: miré los datos reales de las zonas, comparé las mareas con una tabla oficial y creé una zona de interior para ver si la app avisaba. Al ver los resultados, fui proponiendo mejoras: separar el viento constante de las rachas, añadir la presión a la previsión y las mareas, cambiar los nombres de las temperaturas, poner el tema oscuro en negro y hacer la app más ancha en el ordenador.

La ventaja principal es que he podido avanzar rápido con poco tiempo y aprender cosas que en ASIR no se ven a fondo. El riesgo es que, si no entiendes lo que hace la IA, no puedes explicarlo ni arreglarlo. Además, la IA también se equivoca: una vez dijo que había movido una tarjeta en Trello sin haberlo hecho, y alguna propuesta de diseño no quedó bien a la primera. Por eso he intentado entender cada parte y comprobarlo todo.

No soy desarrollador, y sin Claude esta tarea me habría llevado semanas. Aun así, intento entender cada cosa que hago: pregunto todo lo que no sé y, al final de cada proyecto, le pido que me explique en profundidad lo que hemos hecho para poder repasarlo. Aun con eso, hay cosas que me cuesta entender, porque mis conocimientos de desarrollo son pocos. Por eso, para mí, la IA es una herramienta y un compañero muy importante, y no tengo ningún problema en reconocerlo.

## 5. Reflexión final

Para terminar, me quedo con la importancia de usar bien la IA, porque sin ella este proyecto habría sido imposible para mí. A veces pienso que le doy demasiada importancia: la he usado para todo, incluso para consultar mis propias opiniones y para corregir erratas, tildes o frases que no me quedaban bien. Me pregunto si no habría sido mejor ir más despacio y asimilar bien los conceptos básicos, en lugar de ir más rápido para hacer lo máximo posible y aprovechar todos los días de prácticas. Es algo que quiero tener en cuenta en los próximos proyectos.

Aun así, estoy muy contento con el resultado y con las ideas que se me han ido ocurriendo mientras lo hacía, como las mareas o las rachas de viento, y con las que tengo pensadas para el siguiente proyecto, cuando la app tenga base de datos. Me gustaría que acabara siendo una app que se pueda usar de verdad y quizá hasta sacarle algún tipo de rentabilidad, aunque para eso habría que pasar a los planes de pago de Vercel y Open-Meteo, porque los gratuitos que uso ahora son solo para proyectos personales y no comerciales.

En cuanto a Kanban, me ha resultado algo menos útil de lo que esperaba. Le he prestado atención para aprender a usarlo de cara al futuro, pero como trabajaba solo y era Claude quien movía las tarjetas, le he sacado menos partido. Creo que en un equipo real, con varias personas trabajando a la vez, se notaría mucho más su utilidad.
