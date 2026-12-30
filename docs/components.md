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
├── spots/        Componentes de las zonas de pesca
│   ├── SpotCard.tsx
│   ├── SpotForm.tsx
│   └── SpotList.tsx
└── conditions/   Componentes de las condiciones y el índice de pesca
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
                        └──> ConditionsPanel  ──> Card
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

### SpotList

Lista de zonas: pinta una `SpotCard` por zona. En el móvil va en una columna, en la tablet en dos (`md:grid-cols-2`) y en el ordenador en tres (`lg:grid-cols-3`). Si la lista está vacía, muestra un mensaje.

| Prop | Tipo | Para qué |
|---|---|---|
| `spots` | `Spot[]` | Zonas a mostrar |
| `emptyMessage` | `string` (opcional) | Mensaje si no hay zonas |

Se usa en la página de inicio con dos mensajes distintos: "Todavía no tienes zonas…" si no hay ninguna, o "Ninguna zona coincide con la búsqueda" si el buscador no encuentra nada.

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
| `className` | `string` (opcional): clases extra para colocarla en la cuadrícula del detalle |

El viento se muestra en la unidad elegida en Ajustes. Los límites son los mismos que usa el índice de pesca en el backend para "mala"; están copiados en el componente con un comentario, así que si se cambian en un lado hay que cambiarlos en el otro.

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
| Datos | `FishingIndexCard` + `ConditionsPanel` + `TideCard` (si hay datos de marea) + `HourlyForecast` |

| Prop | Tipo |
|---|---|
| `spotId` | `string` |

Debajo de los datos muestra la **hora de la consulta** ("Actualizado a las 13:15"), en la zona horaria de la zona de pesca, igual que la previsión y la marea, un botón **Actualizar** que vuelve a pedirlos y la fuente, **Open-Meteo**, con enlace a su web: sus condiciones de uso (licencia CC BY 4.0) piden citarla.

**Colocación en el ordenador:** reparte las tarjetas en una cuadrícula de 5 columnas (`lg:grid-cols-5`): el índice ocupa 2 y las condiciones 3 en la misma fila; la marea y la previsión, las 5. Para eso `FishingIndexCard`, `ConditionsPanel`, `TideCard` y `HourlyForecast` aceptan una prop opcional `className` que se pasa a su `Card` (por ejemplo `lg:col-span-2`). En el móvil y la tablet van una debajo de otra, en el mismo orden.

La página de detalle solo lo pinta cuando la zona ya se ha cargado. Así, si la zona no existe, no se piden sus condiciones.

## 7. Funciones de ayuda (`src/utils/`)

No son componentes, pero los componentes las usan para mostrar los datos:

| Archivo | Qué contiene |
|---|---|
| `location.ts` | Interpreta la ubicación pegada (coordenadas, grados y minutos, enlaces de Google Maps) y crea el enlace al mapa |
| `spotValidation.ts` | Reglas de validación del formulario de zonas |
| `labels.ts` | Textos para el usuario a partir de los valores de la API (`espigon` → "Espigón", `buena` → "Buena", `baja` → "bajando") |
| `format.ts` | Números con coma decimal, grados a punto cardinal, velocidad del viento en km/h o nudos y hora de un texto ISO |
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

## 10. Pendiente

- Usar la marea como factor del índice de pesca (por ejemplo, "marea subiendo: favorable").
