# Componentes

En este documento explico los componentes reutilizables de la aplicación: para qué sirve cada uno, qué props recibe y dónde se usa.

## 1. Cómo están organizados

```
src/components/
├── layout/       Estructura común de todas las páginas
│   ├── Layout.tsx
│   └── PageErrorBoundary.tsx
├── ui/           Piezas genéricas, no saben nada de pesca (se podrían usar en otra app)
│   ├── BackLink.tsx
│   ├── Button.tsx
│   ├── buttonStyles.ts
│   ├── Card.tsx
│   ├── ErrorMessage.tsx
│   ├── FormField.tsx
│   ├── Loader.tsx
│   └── Modal.tsx
├── map/          Mapas con Leaflet y OpenStreetMap (se cargan aparte, ver apartado 11)
│   ├── index.ts           Carga diferida (React.lazy) de los dos mapas
│   ├── LocationPickerMap.tsx
│   ├── MapSuspense.tsx
│   ├── mapConfig.ts
│   └── SpotsMap.tsx
├── spots/        Componentes de las zonas de pesca
│   ├── SpotCard.tsx
│   ├── SpotForm.tsx
│   └── SpotList.tsx
└── conditions/   Componentes de las condiciones y el índice de pesca
    ├── BestHoursCard.tsx
    ├── ConditionsPanel.tsx
    ├── FishingIndexBadge.tsx
    ├── FishingIndexCard.tsx
    ├── HourlyForecast.tsx
    ├── SpotConditionsSection.tsx
    └── TideCard.tsx
```

`PageErrorBoundary` es una barrera de errores (*error boundary*) alrededor de la página actual: si falla la descarga de una página con carga diferida, muestra un aviso con **Reintentar** en lugar de dejar la pantalla en blanco. Se explica en [routing.md](routing.md#7-carga-diferida-de-las-páginas-lazy-loading-bonus).

He separado los componentes **genéricos** (`ui/`) de los **del dominio** de la app (`spots/` y `conditions/`). Los de `ui/` reciben todo por props y no llaman a la API, así que se pueden reutilizar en cualquier parte. Los del dominio saben qué es una zona o un índice de pesca.

Las **páginas** (`src/pages/`) no son componentes reutilizables: cada una corresponde a una ruta y se construye juntando componentes.

## 2. Props tipadas

Cada componente define sus props con una `interface` de TypeScript. Así, si se me olvida una prop obligatoria o le paso un valor del tipo equivocado, el editor y `npm run build` me avisan antes de ejecutar nada.

```tsx
interface ErrorMessageProps {
  message: string
  onRetry?: () => void // El "?" la hace opcional
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) { ... }
```

Los datos que vienen de la API (`Spot`, `CurrentConditions`, `FishingIndex`…) usan los **mismos tipos que el backend** (ver `docs/api-client.md`), así que los componentes que los muestran están alineados con lo que devuelve la API.

## 3. Composición de componentes

Composición significa construir componentes grandes juntando otros más pequeños, en lugar de hacer uno enorme que lo haga todo. En la app se usa de dos formas:

**a) Un componente que usa otros dentro:**

```
SpotList ──> SpotCard (una por zona)

SpotConditionsSection ──┬──> Loader          (cargando)
                        ├──> ErrorMessage    (error)
                        ├──> FishingIndexCard ──> Card + FishingIndexBadge
                        ├──> ConditionsPanel  ──> Card
                        ├──> BestHoursCard    ──> Card
                        ├──> TideCard         ──> Card
                        └──> HourlyForecast   ──> Card
```

**b) La prop `children`:** el componente no sabe qué va a contener, solo lo envuelve. Por ejemplo `Card` pone el fondo blanco, los bordes y la sombra, y dentro va lo que se le pase:

```tsx
<Card title="Ubicación">
  <Button onClick={requestPosition}>Usar mi ubicación actual</Button>
</Card>
```

`FormField` y `Modal` funcionan igual: `FormField` pone la etiqueta y el mensaje de error alrededor de cualquier campo (`<input>`, `<select>`…), y `Modal` muestra cualquier contenido en una ventana de confirmación.

## 4. Componentes genéricos (`ui/`)

### BackLink

Enlace para volver a la página anterior: "← Mis zonas" o "← nombre de la zona". Tiene 44 px de alto (`min-h-11`) aunque el texto sea pequeño, para que sea fácil de pulsar con el dedo. La flecha lleva `aria-hidden` para que los lectores de pantalla lean solo el texto.

| Prop | Tipo | Para qué |
|---|---|---|
| `to` | `string` | Dirección a la que vuelve |
| `label` | `string` | Texto del enlace |

Se creó al revisar el diseño en el móvil: los enlaces de volver medían solo 17 px de alto y costaba acertar con el dedo.

### Button

Botón con estilos comunes. Acepta **todas las props de un `<button>` normal** (`onClick`, `disabled`, `type`…) gracias a `extends ButtonHTMLAttributes<HTMLButtonElement>`, más estas:

| Prop | Tipo | Por defecto | Para qué |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'danger' \| 'ghost'` | `'primary'` | Color del botón |
| `fullWidth` | `boolean` | `false` | Ocupa todo el ancho (útil en el móvil) |

Por defecto es `type="button"`, para que un botón dentro de un formulario no lo envíe sin querer.

Los estilos están en `buttonStyles.ts` (`buttonClasses()`), porque los enlaces de React Router (`<Link>`) también necesitan a veces aspecto de botón, como "Nueva zona" o "Editar zona". Así botones y enlaces se ven igual sin repetir las clases de Tailwind.

### Card

Contenedor con fondo blanco, bordes redondeados y sombra.

| Prop | Tipo | Para qué |
|---|---|---|
| `children` | `ReactNode` | Contenido |
| `title` | `string` (opcional) | Título de la tarjeta |
| `className` | `string` (opcional) | Clases extra de Tailwind |

### Loader

Indicador de carga con un círculo que gira (`animate-spin` de Tailwind). Es el estado **"cargando"** de las peticiones a la API.

| Prop | Tipo | Por defecto |
|---|---|---|
| `message` | `string` | `'Cargando…'` |

Lleva `role="status"` para que los lectores de pantalla anuncien que algo se está cargando.

### ErrorMessage

Mensaje de error en rojo. Es el estado **"error"** de las peticiones a la API.

| Prop | Tipo | Para qué |
|---|---|---|
| `message` | `string` | Texto del error (normalmente el que devuelve la API) |
| `onRetry` | `() => void` (opcional) | Si se pasa, aparece el botón **Reintentar** |

Lleva `role="alert"` para que los lectores de pantalla lo lean en cuanto aparece.

### Modal

Ventana de confirmación que aparece encima de la página. Se usa para confirmar el **borrado de una zona**.

| Prop | Tipo | Para qué |
|---|---|---|
| `open` | `boolean` | Si se muestra o no |
| `title` | `string` | Título |
| `children` | `ReactNode` | Texto o contenido |
| `confirmLabel` / `cancelLabel` | `string` | Textos de los botones |
| `danger` | `boolean` | Botón de confirmar en rojo |
| `loading` | `boolean` | Desactiva los botones mientras se procesa (por ejemplo, mientras se borra) |
| `onConfirm` / `onCancel` | `() => void` | Qué hacer al confirmar o cancelar |

Detalles:
- Se cierra pulsando **Cancelar**, la tecla **Escape** o haciendo clic **fuera** de la ventana.
- Un clic **dentro** no lo cierra (`event.stopPropagation()`).
- En el **móvil** sale pegado abajo, cerca del pulgar, y en pantallas grandes, centrado.
- La tecla Escape se escucha con un `useEffect` (explicado en `docs/hooks.md`).

### FormField

Envoltorio de un campo de formulario: etiqueta + campo + texto de ayuda o error. Se usará en el formulario de zonas.

| Prop | Tipo | Para qué |
|---|---|---|
| `label` | `string` | Texto de la etiqueta |
| `htmlFor` | `string` | `id` del campo, para que al pulsar la etiqueta se active el campo |
| `children` | `ReactNode` | El campo en sí |
| `hint` | `string` (opcional) | Ayuda bajo el campo |
| `error` | `string` (opcional) | Error de validación (si hay error, se muestra en lugar de la ayuda) |

También exporta `inputClasses`, las clases comunes para que todos los campos se vean igual (el buscador de la página de inicio ya las usa).

## 5. Componentes de zonas (`spots/`)

### SpotCard

Tarjeta de una zona en la lista: nombre, tipo (Playa, Espigón, Roca) y las notas recortadas a dos líneas (`line-clamp-2`). **Toda la tarjeta** es un enlace al detalle, así es fácil de pulsar en el móvil.

| Prop | Tipo |
|---|---|
| `spot` | `Spot` |
| `distanceKm` | `number \| null` (opcional): distancia hasta el usuario. Si se conoce, la tarjeta dice "a 3,2 km" (bonus "Filtros y ordenación") |

### SpotList

Lista de zonas: pinta una `SpotCard` por zona. En el móvil va en una columna, en la tablet en dos (`md:grid-cols-2`) y en el ordenador en tres (`lg:grid-cols-3`). Si la lista está vacía, muestra un mensaje.

| Prop | Tipo | Para qué |
|---|---|---|
| `spots` | `Spot[]` | Zonas a mostrar |
| `distances` | `Record<string, number>` (opcional) | Distancia hasta el usuario de cada zona, por su `id`, cuando se ordena por cercanía |
| `emptyMessage` | `string` (opcional) | Mensaje si no hay zonas |

Se usa en la página de inicio con dos mensajes distintos: "Todavía no tienes zonas…" si no hay ninguna, o "Ninguna zona coincide con los filtros" si el buscador o el filtro por tipo no encuentran nada.

### Filtros de Mis zonas (bonus, 31/12/2026)

La página de inicio tiene, encima de la lista:

- **Buscador** por nombre, que no distingue mayúsculas ni tildes ("espigon" encuentra "Espigón").
- **Ordenar por:** nombre (A-Z), más recientes o **más cerca de mí**. Con esta última, la app pide la ubicación del dispositivo, ordena por distancia en línea recta y cada tarjeta dice a cuánto está ("a 77 km"). Si no se da permiso, lo explica y ordena por nombre.
- **Lista / Mapa**.
- **Tipo de sitio:** Todos, Playa, Espigón o Roca. En el móvil, si no caben, se deslizan en horizontal.
- **Cuántas zonas se ven** ("2 de 3 zonas") y **Quitar filtros**.

Los botones de tipo y de vista son grupos de botones con `aria-pressed` (un lector de pantalla dice cuál está elegido) dentro de un `role="group"` con nombre ("Tipo de sitio", "Vista"). El contador lleva `aria-live="polite"`, así un lector de pantalla lee el nuevo número cuando cambia. Los filtros se guardan en la URL con el custom hook `useSpotFilters` ([hooks.md](hooks.md#usespotfilters-tercer-custom-hook-bonus-31122026)), y el mapa muestra las mismas zonas que la lista.

**Ordenar arrastrando (drag & drop)** queda para después del proyecto 6: el orden personal hay que guardarlo, y ahora las zonas se reinician cada vez que Vercel arranca la función. Tiene su tarjeta en el Backlog.

### SpotForm

Formulario controlado para crear o editar una zona: nombre, tipo de sitio, ubicación (botón de GPS o pegar desde Google Maps, con ayuda y enlace "Comprobar en el mapa") y notas. Valida los campos y muestra los errores. Se explica en detalle en `docs/forms.md`.

| Prop | Tipo | Para qué |
|---|---|---|
| `initialValues` | `SpotFormValues` (opcional) | Datos de la zona al editar; vacío al crear |
| `submitLabel` | `string` | Texto del botón ("Crear zona" o "Guardar cambios") |
| `submitting` | `boolean` | Desactiva los botones mientras se guarda |
| `serverError` | `string \| null` | Error de la API al guardar |
| `onSubmit` | `(data: CreateSpotInput) => void` | Recibe los datos ya validados y listos para la API |
| `onCancel` | `() => void` | Qué hacer al cancelar |

El formulario no llama a la API: entrega los datos a la página, que decide si crea o edita. Así el mismo componente sirve para las dos cosas.

## 6. Componentes de condiciones (`conditions/`)

### FishingIndexBadge

Etiqueta de color con la valoración: verde (**Buena**), ámbar (**Regular**) o rojo (**Mala**).

| Prop | Tipo |
|---|---|
| `level` | `FishingLevel` (`'buena' \| 'regular' \| 'mala'`) |

### FishingIndexCard

El índice de pesca completo:
1. La valoración (`FishingIndexBadge`).
2. Los **avisos** destacados en ámbar, como el de las rachas de viento, que explica la diferencia entre el viento de casi todo el rato y las rachas puntuales.
3. Los **motivos** de la valoración (uno por factor: olas, viento, rachas, presión).
4. Un aviso de que la valoración es orientativa y no debe ser la única fuente para decidir sobre la seguridad.

| Prop | Tipo |
|---|---|
| `index` | `FishingIndex` |

### ConditionsPanel

Cuadrícula con las condiciones actuales: olas (altura, periodo y dirección), temperatura del agua, **viento constante** y **rachas** por separado, presión con su tendencia y temperatura del aire con la lluvia.

| Prop | Tipo |
|---|---|
| `conditions` | `CurrentConditions` |

Detalles:
- El viento se muestra en **km/h o nudos** según la preferencia de Ajustes (lo lee del Context, ver `docs/context.md`).
- Viento constante y rachas van en **dos casillas separadas**, y las rachas llevan el texto "Momentos puntuales". Así el usuario no confunde una cosa con la otra.
- Los datos de mar (`marine`) solo se muestran si existen. Está preparado para la pesca de interior, donde no habrá olas.
- Los números se muestran con coma decimal (formato español) y las direcciones en puntos cardinales (N, NE, E…), con las funciones de `src/utils/format.ts`.

### HourlyForecast

Previsión de las **próximas 24 horas** (la primera es "Ahora"):

1. **Resumen**: olas mínimas y máximas, viento y rachas máximos, evolución de la **presión** (de cuánto a cuánto y si va bajando, subiendo o estable) y horas con lluvia. Si en algún momento la presión baja más de 3 hPa en 3 horas, lo indica ("bajada rápida mañana a las 05:00, posible cambio de tiempo"), con el mismo criterio que usa el backend para la presión actual. Se calcula con `useMemo`, porque recorre las 24 horas y solo debe repetirse si cambian los datos.
2. **Aviso** en ámbar si en algún momento las condiciones pasan a ser malas (olas de 2 m o más, viento de más de 35 km/h o rachas de más de 50 km/h), con la hora en que empieza: "las condiciones empeoran mañana a las 02:00".
3. **Lista por horas** que en el móvil y la tablet se desliza con el dedo (`overflow-x-auto`); en el ordenador muestra las 24 horas en una cuadrícula de 8 columnas (`lg:grid-cols-8`), sin desplazarse. Cada hora muestra olas, viento, rachas, presión y lluvia, y los valores que superan esos límites salen en color ámbar. Cuando cambia el día aparece "Mañana".

| Prop | Tipo |
|---|---|
| `hours` | `ConditionsSnapshot[]` |
| `bestWindows` | `BestHoursWindow[]` (opcional): las mejores horas. Las horas que caen dentro de una franja salen con **borde verde** y el texto "Buena hora", y encima de la lista aparece la leyenda |
| `className` | `string` (opcional): clases extra para colocarla en la cuadrícula del detalle |

El viento se muestra en la unidad elegida en Ajustes. Los límites son los mismos que usa el índice de pesca en el backend para "mala"; están copiados en el componente con un comentario, así que si se cambian en un lado hay que cambiarlos en el otro.

### BestHoursCard

> Añadido después de la entrega (31/12/2026, bonus "Mejores horas del día").

Tarjeta **"Mejores horas para pescar"**. Muestra las franjas que calcula el backend ([design.md](design.md#82-mejores-horas-del-día-bonus-31122026)): cada una con su horario ("19:00 – 22:00", o "mañana 07:00 – 10:00"), su valoración en una etiqueta de color (*Muy buena*, *Buena* o *Aceptable*) y sus motivos como pequeñas etiquetas ("Marea subiendo", "Atardecer"…). Debajo, el **próximo atardecer y amanecer**, por orden de hora. Si no hay ninguna hora buena, lo explica en un aviso ámbar.

| Prop | Tipo |
|---|---|
| `bestHours` | `BestHours`: las franjas (`windows`) y la puntuación máxima |
| `daylight` | `Daylight[]`: amanecer y atardecer de hoy y mañana |
| `now` | `string`: hora actual de la zona, para escribir "mañana" en lo que sea del día siguiente |
| `className` | `string` (opcional) |

La hora "mañana 07:00" la escribe `formatRelativeHour()`, una función nueva de `utils/format.ts`. En el detalle va justo después del índice de pesca y las condiciones, ocupando todo el ancho.

### TideCard

Estado de la **marea**: subiendo, bajando, pleamar o bajamar; la diferencia entre la marea más alta y la más baja de las próximas 24 horas, y las próximas pleamares y bajamares con su hora ("15:20" o "mañana 03:45") y cuánto sube o baja el agua desde la marea anterior ("Sube 2,4 m").

No muestra la altura de cada marea porque Open-Meteo la mide desde el nivel medio del mar y las tablas oficiales desde el cero hidrográfico: los números no coincidirían y el usuario podría pensar que están mal. Se decidió así después de comparar la app con una tabla oficial (ver `docs/testing.md`).

| Prop | Tipo | Para qué |
|---|---|---|
| `tide` | `TideInfo` | Datos de la marea que calcula el backend |
| `now` | `string` | Hora actual de la zona, para saber si cada evento es hoy o mañana |
| `className` | `string` (opcional) | Clases extra para colocarla en la cuadrícula del detalle |

En el ordenador las 4 pleamares y bajamares van en una fila (`lg:grid-cols-4`); en el móvil, de 2 en 2.

Si la marea es muy pequeña (menos de 30 cm, como en el Mediterráneo) lo explica, y siempre avisa de que las horas son aproximadas y no sirven para navegar. Solo se muestra si la API devuelve datos de marea.

### SpotConditionsSection

Es el único componente de esta carpeta que **pide datos a la API**: usa el custom hook `useSpotConditions` y muestra los tres estados de red:

| Estado | Qué se ve |
|---|---|
| Cargando | `Loader` "Consultando las condiciones…" |
| Error | `ErrorMessage` con el botón **Reintentar** |
| La ubicación no está en la costa (`NO_MARINE_DATA`) | Aviso y botón **Corregir la ubicación**, sin Reintentar (daría el mismo resultado) |
| Datos | `FishingIndexCard` + `ConditionsPanel` + `BestHoursCard` + `TideCard` (si hay datos de marea) + `HourlyForecast` |

| Prop | Tipo |
|---|---|
| `spotId` | `string` |

Debajo de los datos muestra la **hora de la consulta** ("Actualizado a las 13:15"), en la zona horaria de la zona de pesca, igual que la previsión y la marea, un botón **Actualizar** que vuelve a pedirlos y la fuente, **Open-Meteo**, con enlace a su web: sus condiciones de uso (licencia CC BY 4.0) piden citarla.

**Colocación en el ordenador:** reparte las tarjetas en una cuadrícula de 5 columnas (`lg:grid-cols-5`): el índice ocupa 2 y las condiciones 3 en la misma fila; las mejores horas, la marea y la previsión, las 5. Para eso `FishingIndexCard`, `ConditionsPanel`, `TideCard` y `HourlyForecast` aceptan una prop opcional `className` que se pasa a su `Card` (por ejemplo `lg:col-span-2`). En el móvil y la tablet van una debajo de otra, en el mismo orden.

La página de detalle solo lo pinta cuando la zona ya se ha cargado. Así, si la zona no existe, no se piden sus condiciones.

## 7. Funciones de ayuda (`src/utils/`)

No son componentes, pero los componentes las usan para mostrar los datos:

| Archivo | Qué contiene |
|---|---|
| `location.ts` | Interpreta la ubicación pegada (coordenadas, grados y minutos, enlaces de Google Maps) y crea el enlace al mapa |
| `spotValidation.ts` | Reglas de validación del formulario de zonas |
| `labels.ts` | Textos para el usuario a partir de los valores de la API (`espigon` → "Espigón", `buena` → "Buena", `baja` → "bajando") |
| `format.ts` | Números con coma decimal, grados a punto cardinal, velocidad del viento en km/h o nudos, hora de un texto ISO y hora con "mañana" si es del día siguiente (`formatRelativeHour`) |
| `errors.ts` | Convierte cualquier error en un mensaje para el usuario y obtiene su código |

Que los textos estén en un solo sitio facilita cambiarlos y, en el futuro, traducir la app.

## 8. Dónde se usa cada componente

| Componente | Página de inicio | Detalle de zona | Formulario |
|---|:---:|:---:|:---:|
| Button | | ✓ | ✓ |
| SpotForm | | | ✓ |
| `buttonClasses` (enlaces) | ✓ | ✓ | |
| Card | | ✓ | ✓ |
| Loader | ✓ | ✓ | ✓ |
| ErrorMessage | ✓ | ✓ | ✓ |
| Modal | | ✓ | |
| FormField / `inputClasses` | ✓ | | ✓ |
| SpotList / SpotCard | ✓ | | |
| SpotConditionsSection y los de condiciones | | ✓ | |

## 9. Tema oscuro

Todos los componentes tienen clases `dark:` de Tailwind (por ejemplo `bg-white dark:bg-slate-800`), que se aplican cuando el usuario elige el tema oscuro en Ajustes. Se explica en `docs/context.md`.

## 10. Animaciones (bonus, 31/12/2026)

Transiciones cortas para que la app se sienta más fluida, sin hacerla más lenta: todas duran entre 0,2 y 0,3 segundos.

### 10.1 Cómo están hechas

Con CSS, sin ninguna librería. En `src/index.css`, dentro de `@theme`, se definen cuatro animaciones con `@keyframes` (los pasos de la animación: de dónde a dónde va). Tailwind 4 convierte cada variable `--animate-…` en una clase:

| Clase | Qué hace | Dónde se usa |
|---|---|---|
| `animate-fade-in` | Aparece poco a poco (de transparente a visible) | Cambio de página, fondo oscuro del modal, mensajes de error y "Cargando…" |
| `animate-fade-up` | Aparece subiendo 8 px | Tarjetas de Mis zonas, tarjetas del detalle y mensaje "Zona creada correctamente" |
| `animate-pop-in` | Aparece creciendo un poco | El modal en el ordenador (sale en el centro) |
| `animate-slide-up` | Sube 24 px desde abajo | El modal en el móvil (sale pegado al borde inferior) |

Además:

- **Efecto cascada:** las tarjetas de Mis zonas aparecen una detrás de otra, 50 ms después de la anterior (`style={{ animationDelay }}` en `SpotList`). Con un tope de 300 ms, para que con muchas zonas las últimas no tarden en verse. En el detalle pasa lo mismo con las cinco tarjetas de condiciones, con 60 ms entre cada una (`[animation-delay:60ms]`, una clase de Tailwind con valor libre).
- **"Cargando…" con retraso:** aparece a los 150 ms. Si los datos llegan antes, no se llega a ver y no hay un parpadeo de "Cargando…" que desaparece al momento.
- **Tarjetas de zona:** al pasar el ratón suben un poco (`hover:-translate-y-0.5`) además de ganar sombra.
- **Cambio de página:** el contenido nuevo aparece poco a poco. Funciona porque la barrera de errores del `Layout` tiene `key={pathname}`: al cambiar de dirección, React crea de nuevo lo que hay dentro y la animación se repite.

### 10.2 Accesibilidad: "reducir movimiento"

Algunas personas tienen activada en su sistema la opción **reducir movimiento** (en Windows: *Configuración → Accesibilidad → Efectos visuales → Efectos de animación*; también existe en Android, iOS y macOS), porque las animaciones les marean o les distraen. La app la respeta:

- Todas las clases de animación van con el prefijo `motion-safe:` (`motion-safe:animate-fade-up`). Tailwind lo convierte en `@media (prefers-reduced-motion: no-preference)`: la animación solo se aplica si el usuario **no** ha pedido reducir el movimiento. Lo mismo con el giro del indicador de carga, el pequeño encogimiento de los botones al pulsarlos y el movimiento de las tarjetas.
- Lo que se hace desde JavaScript también: el desplazamiento suave hasta arriba cuando falla al guardar el formulario usa `scrollBehavior()` (`src/utils/motion.ts`), que lee la misma preferencia con `matchMedia`.

Con la opción activada, todo aparece directamente, sin animación, y la app funciona igual.

## 11. Mapas (bonus, 31/12/2026)

Los mapas usan **Leaflet**, la librería de mapas web más conocida, y **react-leaflet**, que la convierte en componentes de React (`<MapContainer>`, `<TileLayer>`, `<Marker>`, `<Popup>`). Las imágenes del mapa son de **OpenStreetMap**, un mapa libre hecho por voluntarios: se pueden usar gratis en proyectos pequeños citando su autoría, por eso aparece "© OpenStreetMap" en una esquina.

### LocationPickerMap

Mapa del formulario para elegir la ubicación ([forms.md](forms.md#34-elegir-en-el-mapa-bonus-31122026)). Un toque pone la chincheta y la chincheta se puede arrastrar.

| Prop | Tipo |
|---|---|
| `value` | `ParsedLocation \| null`: el punto que hay en el campo de ubicación (o ninguno) |
| `onChange` | `(location: ParsedLocation) => void`: se llama con el punto elegido, ya redondeado a 5 decimales |

Por dentro tiene dos componentes pequeños que no pintan nada y usan hooks de react-leaflet: `ClickHandler` (con `useMapEvents`, escucha los clics) y `FollowValue` (con `useMap`, mueve el mapa cuando el punto cambia desde fuera).

### SpotsMap

Mapa con una chincheta por zona; al tocarla se ve el nombre, el tipo y el enlace **Ver zona →**. El encuadre se ajusta solo para que se vean todas (`fitBounds`). Se usa en dos sitios:

- **Mis zonas**, en la vista de mapa (botones **Lista / Mapa**). Muestra las mismas zonas que la lista, también con el buscador.
- **El detalle de una zona**, con una sola chincheta y sin el enlace, para ver dónde está.

| Prop | Tipo |
|---|---|
| `spots` | `Spot[]` |
| `showLinks` | `boolean` (opcional, `true` por defecto): el enlace "Ver zona" del cartel |
| `className` | `string` (opcional): la altura del mapa |

En el detalle, la lista `[spot]` se crea con `useMemo`. Si fuera un array nuevo en cada render, el mapa volvería a centrarse en la zona cada vez que la página se pinta, aunque el usuario lo hubiera movido.

### Detalles comunes (`mapConfig.ts` y `MapSuspense`)

- **Carga diferida:** `index.ts` exporta los dos mapas con `React.lazy`, igual que las páginas. Leaflet y su CSS (unos 168 kB) **solo se descargan la primera vez que se abre un mapa**. Mientras, `MapSuspense` enseña un recuadro del mismo tamaño con "Cargando mapa…", para que la página no salte cuando aparece.
- **Chincheta propia:** Leaflet trae una chincheta de imagen, pero con Vite sus archivos no se encuentran sin más configuración (es un problema conocido). Se ha dibujado una con SVG dentro de la propia página (`divIcon`), con los colores de la app.
- **Zoom:** con los botones + y −, con la **rueda del ratón** (`scrollWheelZoom`) y con dos dedos en el móvil. En la primera versión la rueda estaba desactivada, para que al bajar por la página no se hiciera zoom sin querer al pasar por encima del mapa, pero resultaba incómodo tener que usar solo los botones. Ahora la rueda hace zoom cuando el ratón está sobre el mapa; para desplazar la página basta con poner el ratón fuera de él.
- **Encima de todo, no:** Leaflet pone a sus capas `z-index` altos (400 y más), y el mapa se pintaba por encima de la cabecera al desplazar la página. El contenedor lleva la clase `isolate` de Tailwind (`isolation: isolate`), que encierra esos `z-index` dentro del mapa.
- **Tema oscuro:** los mapas de OpenStreetMap solo existen en claro. En `index.css`, con el tema oscuro se aplica a las imágenes del mapa un filtro que invierte los colores y gira el tono 180°: el fondo pasa a oscuro y el agua sigue siendo azul.

### Licencias y condiciones de uso

El mapa usa tres piezas distintas, cada una con su autor y su licencia:

| Pieza | Qué hace | Autor | Licencia |
|---|---|---|---|
| **Leaflet** 1.9.4 | Dibuja el mapa en el navegador: zoom, arrastrar, chinchetas y carteles | Volodymyr Agafonkin (Ucrania), desde 2011 | **BSD-2-Clause**: libre y muy permisiva. Se puede usar, modificar y vender, también en una app comercial, manteniendo el aviso de copyright |
| **react-leaflet** 5.0 | Convierte Leaflet en componentes de React (`MapContainer`, `Marker`, `Popup`…) | Paul Le Cam | **Hippocratic License 2.1** (desde la versión 3.0; las anteriores eran MIT) |
| **OpenStreetMap** | Los datos del mapa (costa, calles, playas…) y las imágenes que carga la app | Voluntarios de todo el mundo; los servidores los mantiene la OpenStreetMap Foundation con donaciones | Datos: **ODbL**, libre citando la fuente. Imágenes de `tile.openstreetmap.org`: su **política de uso** |

**La licencia de react-leaflet no es open source "oficial".** La Hippocratic License es una licencia de *fuente ética* (*Ethical Source*): permite usar y modificar el código gratis, también en proyectos comerciales, pero prohíbe usarlo para actividades que vulneren los derechos humanos. La definición de open source de la OSI (la organización que decide qué licencias lo son) no permite poner límites a quién o para qué se usa un programa, así que esta licencia no cumple esa definición. Para este proyecto no hay ningún problema. Si algún día la app se vuelve comercial, conviene leer la licencia entera; si no convence, react-leaflet es una capa fina y los dos mapas se podrían reescribir con Leaflet directamente, que es BSD.

**La política de uso de las imágenes de OpenStreetMap.** Los datos son gratis, pero los servidores no: los pagan donaciones. Las condiciones que afectan a la app son:

- **Citar la autoría:** por eso el mapa muestra "© OpenStreetMap" con un enlace a su página de derechos de autor (`TILE_ATTRIBUTION` en `mapConfig.ts`).
- **Nada de uso intensivo** sin permiso previo, como una app con muchos usuarios que cargue las imágenes de sus servidores.
- **Enviar la cabecera `Referer`:** si no llega, OpenStreetMap bloquea la petición (error 403). La cabecera `Referrer-Policy: strict-origin-when-cross-origin` que se añadió en `vercel.json` ([api.md](api.md#cabeceras-de-seguridad)) envía el dominio de la app, así que cumple. Con `no-referrer`, los mapas se quedarían en blanco en producción.
- **Nada de uso sin conexión:** no se permite guardar zonas del mapa para verlas sin cobertura. Esto hay que tenerlo en cuenta cuando se haga la **PWA**: con estos servidores, el mapa no podrá funcionar sin conexión.

**Si la app crece**, habría que pasar a un proveedor de mapas con plan propio (por ejemplo, MapTiler o Stadia Maps, que usan los mismos datos de OpenStreetMap) o a un servidor de mapas propio. Basta con cambiar `TILE_URL` y `TILE_ATTRIBUTION` en `src/components/map/mapConfig.ts`: la dirección de las imágenes está en un solo sitio, como recomienda la propia política de OpenStreetMap.

Fuentes: [licencia de Leaflet](https://github.com/Leaflet/Leaflet/blob/main/LICENSE), [licencia de react-leaflet](https://github.com/PaulLeCam/react-leaflet/blob/master/LICENSE.md), [política de uso de las imágenes de OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/) y [preguntas legales de la OpenStreetMap Foundation](https://osmfoundation.org/wiki/Licence_and_Legal_FAQ).

## 12. Pendiente

- ~~Usar la marea como factor del índice de pesca~~: la marea subiendo ya cuenta en las **mejores horas del día** ([BestHoursCard](#besthourscard)). En el índice de la hora actual sigue sin contar.
