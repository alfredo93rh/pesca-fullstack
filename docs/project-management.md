# Organización del proyecto

En este documento explico cómo organizo el desarrollo de la aplicación. La parte teórica sobre Agile, Scrum y Kanban, y el motivo por el que elegí Kanban, está en [agile.md](agile.md).

## 1. Herramienta: tablero Kanban en Trello

Todo el trabajo del proyecto está en este tablero público:

**[pesca-fullstack · Fase 5](https://trello.com/b/vJTkzRSy/pesca-fullstack-fase-5)**

Cada tarjeta es una tarea o funcionalidad del proyecto. Las tarjetas avanzan de izquierda a derecha según el trabajo progresa, así que con un vistazo al tablero se puede ver qué está hecho, en qué estoy trabajando y qué falta.

## 2. Columnas

| Columna | Para qué la uso |
|---|---|
| **Backlog** | Todo lo que hay que hacer en el proyecto, ordenado por prioridad (lo más importante, arriba). Al final están las tareas opcionales y las mejoras futuras. |
| **Todo** | Las próximas tareas que voy a hacer. Ya están claras y divididas en subtareas. |
| **In Progress (máx. 2)** | Lo que estoy haciendo ahora mismo. Como máximo, dos tareas a la vez. |
| **Review** | Tareas terminadas que tengo que comprobar antes de darlas por cerradas. |
| **Done** | Tareas comprobadas y terminadas del todo. |

## 3. Límite de trabajo en curso (WIP)

La columna In Progress tiene un límite de **2 tarjetas**. Si ya hay dos, no empiezo otra hasta terminar una de ellas. Así evito dejar varias cosas a medias y me centro en acabar.

Elegí 2 y no 1 porque a veces una tarea queda en espera (por ejemplo, mientras se despliega algo) y puedo avanzar en otra sin dejarla bloqueada.

## 4. Etiquetas

Cada tarjeta lleva una o varias etiquetas para saber de qué tipo es:

| Etiqueta | Significado |
|---|---|
| **Frontend** | Interfaz con React, TypeScript y Tailwind |
| **Backend** | Servidor y API con Express |
| **Docs** | Documentación de la carpeta `docs/` |
| **Setup** | Configuración del proyecto y herramientas |
| **Testing** | Pruebas y corrección de errores |
| **Despliegue** | Publicación en Vercel |
| **Opcional** | Funcionalidades que haré en esta fase si me da tiempo |
| **Futuro** | Mejoras para próximos proyectos que no se implementan ahora |

## 5. Subtareas

Cada funcionalidad está dividida en **subtareas técnicas** mediante una checklist dentro de la tarjeta. Por ejemplo, la tarjeta *"API: CRUD de zonas de pesca"* incluye crear el tipo `Spot`, el repositorio con datos de ejemplo, el service, el controller con las rutas, la validación de datos y los códigos HTTP.

Voy marcando las subtareas a medida que las completo. Así sé exactamente cuánto falta de cada tarjeta, aunque la retome otro día.

## 6. Recorrido de una tarjeta

1. **Backlog → Todo:** cuando hay hueco en Todo, subo la siguiente tarea más prioritaria del Backlog.
2. **Todo → In Progress:** al empezar a trabajar en ella, siempre que no haya ya dos tarjetas en curso.
3. **In Progress → Review:** cuando la funcionalidad está hecha y todas sus subtareas marcadas.
4. **Review → Done:** después de comprobar que:
   - funciona correctamente, también en el móvil;
   - no aparecen errores en la consola del navegador ni en la del servidor;
   - el código está subido a GitHub con un commit que describe el cambio.

   Si encuentro un fallo en la revisión, la tarjeta vuelve a In Progress.

Cuando termino una tarjeta, añado un comentario con un resumen de lo que se ha hecho, para que quede registro en el historial.

## 7. Relación con Git y GitHub

- Hago commits pequeños y frecuentes, con mensajes que explican qué se ha hecho (por ejemplo: *"Configuración inicial: Vite, React, TypeScript, Tailwind, React Router y Express"*).
- Una tarjeta no pasa a Done hasta que su código está subido a GitHub con `git push`.
- Así, el historial de commits del repositorio y el historial de las tarjetas en Trello cuentan la misma historia del proyecto.

## 8. Cómo reflejo el trabajo futuro

Las mejoras que no entran en esta fase no se pierden: están en el Backlog con la etiqueta **Futuro**. Entre ellas:

- **Proyecto 6:** base de datos PostgreSQL en Neon.
- Usuarios e inicio de sesión.
- Diario de capturas y estadísticas.
- Pesca de interior.
- Una tarea de investigación (*spike*) sobre fuentes de datos hidrológicos para la pesca de interior.

Cada una tiene una descripción con lo que habría que hacer. Cuando llegue su momento, solo tengo que moverla a Todo y dividirla en subtareas.

## 9. Lo que tomo de Scrum

Aunque el método es Kanban, aplico algunas prácticas de Scrum:

- **Backlog priorizado:** el orden de las tarjetas en el Backlog indica qué va primero.
- **Revisión:** la columna Review cumple la función de revisar el trabajo antes de darlo por terminado.
- **Retrospectiva:** al final del proyecto escribiré en `retrospective.md` qué ha ido bien, qué problemas he tenido y qué haría diferente.
