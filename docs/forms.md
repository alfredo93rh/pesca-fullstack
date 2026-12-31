# Formularios e interacción

En este documento explico el formulario para **crear y editar zonas de pesca**: cómo funciona un formulario controlado en React, cómo se rellena la ubicación sin escribir coordenadas a mano, las validaciones y los mensajes de error y confirmación.

## 1. Dónde está

| Archivo | Qué hace |
|---|---|
| `src/components/spots/SpotForm.tsx` | El formulario en sí (campos, validación, botones) |
| `src/pages/SpotFormPage.tsx` | Página que lo usa para **crear** (`/spots/new`) o **editar** (`/spots/:id/edit`) y lo envía a la API |
| `src/utils/spotValidation.ts` | Reglas de validación |
| `src/utils/location.ts` | Interpreta la ubicación pegada (coordenadas, enlaces de Google Maps…) |
| `src/hooks/useGeolocation.ts` | Botón "Usar mi ubicación actual" |

He separado el **formulario** de la **página** para poder usar el mismo formulario al crear y al editar. Lo único que cambia son los valores iniciales, el texto del botón y la función que llama a la API.

## 2. Formulario controlado

En un formulario **controlado**, el valor de cada campo vive en el estado de React:

```tsx
const [values, setValues] = useState<SpotFormValues>(initialValues)

<input
  value={values.name}                                        // el valor sale del estado
  onChange={(event) => updateField('name', event.target.value)} // cada tecla actualiza el estado
/>
```

Ventajas: React siempre sabe qué hay escrito, se puede validar al momento, mostrar contadores de caracteres o vistas previas, y rellenar campos desde código (como hace el botón del GPS).

Todos los campos están en **un solo objeto** de estado (`values`) y se actualizan con una única función:

```ts
function updateField<K extends keyof SpotFormValues>(field: K, value: SpotFormValues[K]) {
  setValues((prev) => ({ ...prev, [field]: value }))
}
```

`...prev` copia los demás campos sin cambiarlos. Gracias al tipo genérico `K`, TypeScript comprueba que el valor corresponde al campo (no se puede poner un texto cualquiera en `type`).

Campos del formulario:

| Campo | Tipo de control | Obligatorio |
|---|---|---|
| Nombre | `<input type="text">` con contador `0/60` | Sí |
| Tipo de sitio | `<select>`: Playa, Espigón o Roca | Sí |
| Ubicación | Botón de GPS + `<input>` para pegar | Sí |
| Notas | `<textarea>` con contador `0/500` | No |

Al enviar, `event.preventDefault()` evita que el navegador recargue la página (lo que haría un formulario HTML normal).

## 3. La ubicación, sin escribir coordenadas a mano

Escribir coordenadas a mano es incómodo y es fácil equivocarse. Por eso hay dos formas sencillas:

### 3.1 Usar mi ubicación actual

Botón que usa el custom hook `useGeolocation` (GPS en el móvil). Pensado para cuando el usuario **ya está en el sitio de pesca**. Al obtener la posición, rellena el campo de ubicación:

```ts
async function handleUseMyLocation() {
  const coords = await geolocation.requestPosition()
  if (coords) updateField('location', formatLocation(coords))
}
```

Se muestra también la precisión aproximada (en metros) y un recordatorio: si estás en casa, mejor pega la ubicación del sitio. Si el usuario no da permiso o el GPS falla, aparece el mensaje de error correspondiente.

### 3.2 Pegar la ubicación de Google Maps

Un único campo donde se pega lo que se copia de Google Maps. Debajo hay una **ayuda desplegable** (etiqueta HTML `<details>`, que se abre y se cierra sin JavaScript) que explica cómo copiar la ubicación en el móvil y en el ordenador.

`parseLocation()` (en `src/utils/location.ts`) entiende varios formatos:

| Lo que se pega | Resultado |
|---|---|
| `43.31812, -1.98712` (lo que copia Google Maps) | ✓ |
| `43,31812 -1,98712` (coma decimal, formato español) | ✓ |
| `43°19'05.2"N 1°59'13.6"W` (grados, minutos y segundos; también vale `O` para oeste) | ✓ |
| Enlace largo: `https://www.google.com/maps/place/.../@43.31,-1.98,16z/...!3d43.31812!4d-1.98712` | ✓ (toma el punto marcado, no el centro del mapa) |
| `https://www.google.com/maps?q=39.47,-0.322` | ✓ |
| Enlace corto `https://maps.app.goo.gl/...` | ✗ Mensaje: los enlaces cortos no llevan las coordenadas |
| `95, 10` | ✗ La latitud debe estar entre -90 y 90 |
| `hola` o un solo número | ✗ Escribe o pega dos números… |

Cómo distingue la coma decimal de la coma separadora: busca números con la expresión regular `-?\d+(?:[.,]\d+)?`, que acepta **un** punto o **una** coma decimal por número. En `43.318, -1.987` la coma va después de un número completo, así que separa; en `43,318 -1,987` va entre cifras, así que es decimal.

Las coordenadas se **redondean a 5 decimales** (aproximadamente 1 metro), igual que hace el backend.

### 3.3 Vista previa y "Comprobar en el mapa"

En cuanto el texto se entiende, aparece debajo la ubicación interpretada y el enlace **Comprobar en el mapa**, que abre Google Maps en otra pestaña con ese punto. Así el usuario puede asegurarse de que es el sitio correcto antes de guardar.

El enlace lleva `target="_blank"` (pestaña nueva) y `rel="noopener noreferrer"` (por seguridad: la página abierta no puede controlar la nuestra).

### 3.4 Elegir en el mapa (bonus, 31/12/2026)

Tercera forma de indicar la ubicación, para cuando no se está en el sitio ni se tiene a mano Google Maps. El botón **Elegir en el mapa** abre un mapa debajo del campo:

- **Un toque (o clic) en el mapa** pone la chincheta en ese punto.
- **La chincheta se puede arrastrar** para afinar.
- En los dos casos, las coordenadas se **escriben en el campo de ubicación**, igual que con el GPS. El campo sigue siendo la única fuente de lo que se guarda: la validación, la vista previa y el envío no cambian.
- **Y al revés:** si se pulsa "Usar mi ubicación actual" o se pega una ubicación con el mapa abierto, el mapa se mueve hasta ese punto.

El mapa empieza **cerrado**, por dos motivos: el formulario sigue siendo corto, y no se descarga Leaflet ni las imágenes del mapa si no se usan. El botón lleva `aria-expanded` y `aria-controls`, para que un lector de pantalla diga si el mapa está abierto. El mapa no se puede manejar bien con el teclado ni con un lector de pantalla; para esas personas siguen estando el GPS y el campo de texto.

El componente es `LocationPickerMap`, explicado en [components.md](components.md#11-mapas-bonus-31122026).

## 4. Validación

Las reglas están en `validateSpotForm()` (`src/utils/spotValidation.ts`) y son las mismas que comprueba el backend:

| Campo | Regla | Mensaje |
|---|---|---|
| Nombre | Obligatorio | "Ponle un nombre a la zona." |
| Nombre | Máximo 60 caracteres | "El nombre no puede tener más de 60 caracteres." |
| Tipo | Obligatorio | "Elige el tipo de sitio." |
| Ubicación | Obligatoria, formato válido y dentro de rango | Según el caso (ver tabla anterior) |
| Notas | Máximo 500 caracteres | "Las notas no pueden tener más de 500 caracteres." |

Además, `maxLength` en los campos impide escribir más de la cuenta.

**Cuándo se muestran los errores:** no al abrir el formulario, para no llenarlo de rojo antes de empezar, sino **al pulsar Guardar por primera vez**. A partir de ahí se actualizan al momento mientras se corrige. Para eso hay un estado `submitted`; la validación se recalcula con `useMemo` cada vez que cambian los valores.

**¿Por qué validar en los dos lados?**
- En el **frontend**, para avisar al momento y no hacer peticiones inútiles.
- En el **backend**, porque es la frontera de red: cualquiera podría saltarse el frontend y enviar datos directamente a la API (con `curl`, por ejemplo).

## 5. Mensajes de error y de confirmación

| Situación | Qué se ve |
|---|---|
| Campos con errores al guardar | "Revisa los campos marcados en rojo." y el mensaje de cada campo |
| La API rechaza los datos o no responde | Mensaje de la API arriba del formulario (por ejemplo, "El servidor no está disponible…") |
| Guardando | El botón cambia a "Guardando…" y se desactiva, para no enviar dos veces |
| Zona creada | Se va al detalle con el mensaje verde **"Zona creada correctamente."** |
| Zona editada | Se va al detalle con el mensaje verde **"Cambios guardados."** |
| La ubicación no está en la costa | En el detalle: "Esta ubicación no tiene datos del mar…" y el botón **Corregir la ubicación** |

El mensaje de confirmación viaja en el **state de la navegación** de React Router, que no aparece en la URL:

```ts
navigate(`/spots/${spot.id}`, { replace: true, state: { message: 'Zona creada correctamente.' } })
```

y la página de detalle lo lee con `useLocation().state`. `replace: true` hace que, al pulsar "atrás", no se vuelva al formulario ya enviado.

**"No está en la costa":** quien sabe si un punto tiene datos de mar es Open-Meteo, a través del backend (error `NO_MARINE_DATA`). La zona se guarda igualmente y, al consultar sus condiciones, el detalle muestra el aviso. En este caso **no** sale el botón Reintentar, porque volver a intentarlo daría el mismo resultado: lo que hay que hacer es corregir la ubicación. Para distinguirlo, el hook `useApi` devuelve también el código del error (`errorCode`).

## 6. Editar una zona

`/spots/:id/edit` carga la zona con `useSpot(id)` y, cuando la tiene, pinta el formulario con sus datos como valores iniciales:

```tsx
const initialValues = {
  name: spot.name,
  type: spot.type,
  location: formatLocation(spot), // "43.318, -1.987"
  notes: spot.notes ?? '',
}
```

El formulario **solo se pinta cuando ya se tiene la zona**. Así sus datos pueden ser el valor inicial del `useState` directamente, sin necesidad de un `useEffect` que copie los datos al estado cuando lleguen.

Al guardar se llama a `PATCH /api/v1/spots/:id`. Si se vacían las notas, se envía `notes: ""` y el backend las borra.

## 7. Accesibilidad

- Cada campo tiene su `<label>` enlazada con `htmlFor` e `id`: al pulsar la etiqueta se activa el campo, y los lectores de pantalla leen la etiqueta.
- Los campos con error llevan `aria-invalid` y los mensajes de error `role="alert"`.
- La ubicación va en un `<fieldset>` con `<legend>` porque agrupa varios controles.
- `noValidate` en el `<form>` desactiva los mensajes nativos del navegador para usar los nuestros, en español y con el mismo estilo.
