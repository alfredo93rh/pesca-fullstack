# Investigación sobre metodologías ágiles

## 1. Qué es Agile

Agile es una filosofía de trabajo para el desarrollo de software que surgió en 2001, cuando un grupo de 17 desarrolladores firmó el Manifiesto Ágil. Es la contraparte de los métodos tradicionales (waterfall). Prioriza el factor humano sobre la rigidez de la planificación y asume que los cambios o problemas pueden surgir en cualquier momento y lo importante es saber lidiar con ellos y adaptarse, por eso el factor humano es más importante que las herramientas, se busca esa creatividad. Se busca también trabajar con el cliente para recibir un feedback de primera mano. Y aunque reconoce que los manuales siguen siendo importantes, apuesta más por el software que funciona que por la propia documentación exhaustiva.

Está formado por cuatro valores básicos:

1. Valorar más a los individuos y sus interacciones que a los procesos y las herramientas.
2. Valorar más el software que funciona que la documentación exhaustiva.
3. Valorar más la colaboración con el cliente que la negociación de contratos.
4. Valorar más la respuesta ante el cambio y los problemas que seguir un plan estricto.

En resumen, se basa en ir dando pequeñas entregas funcionales y escuchando la opinión del cliente para trabajar en conjunto demostrando que el software funciona y puede lidiar con los cambios o problemas que surjan.

## 2. Qué es Scrum

Scrum es una metodología de trabajo donde se aplican los principios de Agile. Se puede decir que Agile es la filosofía de trabajo y Scrum es uno de los modelos de cómo aplicarla. Está pensada para iteraciones cortas y para una retroalimentación de los problemas que puedan surgir. Se basa en la inteligencia colectiva de las personas.

### 2.1 Roles

1. **Product Owner**: Propietario del producto. Es la persona que se encarga de maximizar el valor del producto y de tomar las decisiones, así como de desarrollar y comunicar el objetivo del producto. Se asegura de que el trabajo sea visible, comprensible y transparente y de que haya una comunicación clara para que todo sea comprensible y no dé lugar a malentendidos.
2. **Scrum Master**: Es un líder que asiste. Se encarga de evitar distracciones externas y de hacer entender a todos los pilares de Scrum y su funcionamiento para trabajar en base a ello dentro del tiempo establecido (time-box).
3. **Developers**: Persona o personas que se encargan de realizar el trabajo. Son los responsables de crear un plan para el Sprint (Sprint Backlog).

### 2.2 Sprint

Es el pilar básico de Scrum. Es un recipiente de tiempo (time-box) donde se planifica todo lo que hay que realizar en ese periodo de tiempo, el incremento. Suele ser de 1 a 4 semanas. Durante el Sprint no se hacen cambios que pongan en peligro el Sprint Goal (el objetivo del Sprint). Un nuevo Sprint no puede empezar hasta que no acaba el anterior y cuando acaba se suma ese incremento a lo demás.

### 2.3 Eventos

1. **Sprint Planning**: Es la definición de qué debe entregarse en el Sprint y cómo. El resultado es el Sprint Backlog, que incluye el Sprint Goal y las tareas elegidas para conseguirlo.
2. **Daily Scrum**: Reunión diaria de 15 minutos como máximo para los developers con el objetivo de sincronizar el trabajo para alcanzar el Sprint Goal.
3. **Sprint Review**: Es una inspección del incremento junto a los interesados (stakeholders) para recibir su opinión y decidir los siguientes pasos. Un máximo de 4 horas para un Sprint de un mes.
4. **Sprint Retrospective**: Se analiza cómo se ha trabajado, de qué forma y qué herramientas se han usado con el fin de lograr una mejora para el próximo Sprint. Un máximo de 3 horas para un Sprint de un mes.

### 2.4 Artefactos

1. **Product Backlog**: Es una lista ordenada de todo lo que se necesita para mejorar el producto, la única fuente de trabajo. Su compromiso es el *Product Goal*.
2. **Sprint Backlog**: Es el conjunto de elementos del Product Backlog elegidos para el Sprint y el plan para entregarlos. Lo gestionan los developers. Su compromiso es el *Sprint Goal*.
3. **Incremento**: Es la suma de todos los incrementos anteriores más el actual. Debe ser útil. Su compromiso es la *Definition of Done*, que son las condiciones que debe cumplir el trabajo para darlo por terminado.

## 3. Qué es Kanban

Kanban es una metodología de trabajo creada por un ingeniero japonés de Toyota, Taiichi Ohno. Es un método de trabajo que se centra en visualizar qué se está haciendo, limitar el trabajo en curso y maximizar así la eficiencia. En los años dos mil se popularizó para usarlo fuera de la fábrica en trabajos de conocimiento como el desarrollo de software.

### 3.1 Cómo funciona el tablero

Se representa mediante un tablero con el flujo de trabajo. Cada columna es una fase o etapa del proceso (ej. _Backlog → To Do → In Progress → Review → Done_).

Las tarjetas son las tareas individuales y moverlas de izquierda a derecha refleja el avance real del trabajo, así cualquiera de un simple vistazo puede ver el avance del proyecto.

### 3.2 Los límites WIP

WIP (Work In Progress) es el trabajo que ya comenzó pero aún no está terminado. Un límite WIP es el número máximo de tarjetas permitidas en una columna al mismo tiempo. Si el límite de una columna es 2 y una persona quiere empezar una tarea nueva pero la columna ya tiene dos, no puede: tendría que terminar una de las actuales o colaborar con otro trabajador para terminar la que esté haciendo en ese momento.

### 3.3 ¿Por qué ayuda a terminar las cosas?

Limitar el WIP evita los cuellos de botella, simplifica el trabajo y ayuda a poder definir mejor unos límites de entrega. Hay menos multitarea. Se visualizan mejor los problemas e incluso si se puede aceptar o no más trabajo en ese momento.

### 3.4 ¿Qué significa que Kanban sea un flujo continuo, sin sprints?

Tiene un ritmo continuo, las tarjetas entran y salen todo el tiempo. Se toma el trabajo según el volumen de trabajo actual y según la capacidad disponible. Tiene los límites WIP, que son obligatorios. Pueden meterse cambios de prioridad en cualquier momento.

## 4. Diferencias entre Scrum y Kanban

A continuación pueden verse las principales diferencias entre un método y otro.

| Aspecto                        | Scrum                                                                                              | Kanban                                                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Organización del trabajo**   | Por sprints de duración fija (de 1 a 4 semanas)                                                    | Flujo continuo, sin iteraciones                                                      |
| **Roles**                      | Definidos: Product Owner, Scrum Master y Developers                                                | No obligatorios; se mantienen los roles que ya existen                               |
| **Cambios a mitad de trabajo** | No se cambia el objetivo del sprint en curso; lo nuevo va al Product Backlog para próximos sprints | Se pueden añadir tareas en cualquier momento si hay hueco (respetando el límite WIP) |
| **Reuniones**                  | Obligatorias: Sprint Planning, Daily, Sprint Review y Sprint Retrospective                         | No obligatorias; se hacen revisiones cuando el equipo lo necesita                    |
| **Límite de trabajo**          | Lo que el equipo se compromete a hacer en el sprint                                                | Límites WIP: número máximo de tareas por columna                                     |
| **Tablero**                    | Se vacía y se vuelve a planificar en cada sprint                                                   | Permanente; las tareas fluyen sin reiniciarlo                                        |
| **Entregas**                   | Al final de cada sprint (el Incremento)                                                            | Continuas, cada vez que una tarea se termina                                         |
| **Cómo se mide el avance**     | Trabajo completado por sprint (velocidad)                                                          | Tiempo que tarda una tarea en recorrer el tablero (*lead time*)                      |
| **Encaja mejor en**            | Desarrollo de un producto con objetivos por etapas y un equipo estable                             | Trabajo imprevisible o continuo: soporte, mantenimiento, incidencias                 |

## 5. Cuándo usar cada una

**Scrum** encaja mejor cuando hay un equipo estable que desarrolla un producto con objetivos claros por etapas. Por ejemplo, una aplicación a la que cada dos o tres semanas se le añaden funcionalidades nuevas que el cliente revisa al final de cada sprint. También ayuda a equipos que necesitan una estructura y unas reuniones fijas para coordinarse.

**Kanban** encaja mejor cuando el trabajo llega de forma imprevisible o continua y no se puede planificar con semanas de antelación, como en un departamento de soporte o de sistemas que atiende incidencias. En mi experiencia personal como administrador de sistemas, Kanban responde mejor ante los imprevistos y problemas que surgen en el día a día.

## 6. Cómo lo aplico en mi proyecto

Para organizar este proyecto he elegido Kanban con un tablero en Trello. El motivo principal es que trabajo solo, así que no tiene sentido repartir los roles de Scrum (Product Owner, Scrum Master y equipo de desarrollo) cuando todos los haría yo. Además, al ser un proyecto que voy haciendo según el tiempo que tengo, me viene mejor un flujo continuo que comprometerme a sprints de duración fija. Lo que más me interesa es ver de un vistazo qué tengo pendiente, en qué estoy y qué he terminado.

### Columnas del tablero

- **Backlog:** todo lo que quiero hacer en la aplicación o que podría hacer en el futuro. Aquí también dejo las mejoras que no entran en esta versión, marcadas con una etiqueta de "Futuro".
- **Todo:** las tareas que ya he decidido hacer próximamente y que están claras y divididas en subtareas.
- **In Progress:** en lo que estoy trabajando en ese momento. Me pongo como límite tener un máximo de 2 tareas a la vez, para terminar las cosas antes de empezar otras nuevas.
- **Review:** tareas terminadas que todavía tengo que revisar. Por ejemplo, comprobar que funcionan en el móvil, que no salen errores en la consola y que el código está subido a GitHub.
- **Done:** tareas revisadas y terminadas del todo.

### Lo que tomo de Scrum

Aunque uso Kanban, hay ideas de Scrum que me parecen útiles y las aplico a mi manera:

- **Backlog priorizado:** ordeno las tareas del Backlog según su importancia, para tener siempre claro qué es lo siguiente.
- **Revisión de lo hecho:** la columna Review cumple una función parecida a la Sprint Review, ya que no doy nada por terminado sin comprobarlo antes.
- **Retrospectiva:** al final del proyecto escribiré una reflexión en `docs/retrospective.md` sobre qué ha ido bien, qué problemas he tenido y qué haría diferente, igual que la Sprint Retrospective.

### Ejemplo de tarea de investigación (spike)

En Agile se llama *spike* a una tarea de investigación con un tiempo limitado, que sirve para resolver una duda técnica antes de decidir si algo se puede hacer. En mi proyecto tengo un ejemplo claro: una de las mejoras futuras es ampliar la aplicación a la pesca de interior (ríos, embalses y lagos). Las condiciones meteorológicas generales ya las puedo obtener de la misma API que uso para la costa, pero no sé si existen fuentes gratuitas con datos de caudal y nivel del agua.

En lugar de dar por hecho que se puede hacer, he añadido al Backlog la tarjeta "Spike: fuentes de datos hidrológicos para pesca de interior". Cuando llegue el momento, dedicaré un tiempo limitado a investigarlo y, según lo que encuentre, decidiré si se implementa, si se hace sin esos datos o si se descarta.

## 7. Fuentes consultadas

- [Manifiesto ágil (Wikipedia)](https://es.wikipedia.org/wiki/Manifiesto_%C3%A1gil)
- [Firmantes del manifiesto ágil](https://agilemanifesto.org/authors.html)
- [Qué es Scrum](https://proyectosagiles.org/que-es-scrum/)
- [Guía de Scrum 2020](https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-Spanish-European.pdf)
- [¿Qué es kanban en la gestión de proyectos? Un análisis detallado de la metodología](https://www.atlassian.com/es/agile/kanban)
