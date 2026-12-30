# Context y estado global

En este documento explico qué es la Context API de React, cuándo conviene usarla y cómo la he usado para las **preferencias del usuario**: la unidad del viento y el tema claro u oscuro.

## 1. El problema que resuelve

En React los datos bajan de padres a hijos por **props**. Si un dato lo necesitan componentes que están muy separados en el árbol, hay que ir pasándolo por todos los componentes intermedios, aunque ellos no lo usen. A esto se le llama **prop drilling**:

```
App ──> Layout ──> SpotDetailPage ──> SpotConditionsSection ──> ConditionsPanel
        (windUnit)  (windUnit)         (windUnit)                 (¡aquí se usa!)
```

Con **Context**, el dato se pone en un "canal" común y cualquier componente que esté dentro lo puede leer directamente, sin pasar por los intermedios:

```
PreferencesProvider  (guarda las preferencias)
 └── App
      ├── Layout ............... lee el tema (botón "Tema oscuro")
      ├── SettingsPage ......... lee y cambia las preferencias
      └── SpotDetailPage
           └── SpotConditionsSection
                └── ConditionsPanel ... lee la unidad del viento
```

## 2. Cuándo usar Context (y cuándo no)

**Sí** conviene para datos que:
- necesitan **muchos componentes** en sitios distintos de la app,
- cambian **poco** (cada vez que cambian, se vuelven a pintar todos los componentes que los leen).

Ejemplos típicos: tema, idioma, unidades, usuario que ha iniciado sesión.

**No** conviene para:
- Datos que solo usa un componente o sus hijos directos: basta con `useState` y props.
- **Datos de la API** (zonas, condiciones): en esta app los gestionan los custom hooks (`useSpots`, `useSpotConditions`) y la API es la única fuente de verdad. Meterlos en Context los duplicaría.
- Datos que cambian muchísimo (por ejemplo, lo que se escribe en un campo): provocarían renders en toda la app.

Por eso en la app **solo las preferencias** van en Context.

## 3. Las piezas

```
src/context/
├── PreferencesContext.ts    Tipos, valores por defecto y createContext
└── PreferencesProvider.tsx  Componente Provider: estado, localStorage y tema
src/hooks/
└── usePreferences.ts        Custom hook para leer el contexto
```

He separado el contexto, el Provider y el hook en tres archivos porque el plugin `react-refresh` de ESLint pide que un archivo `.tsx` exporte **solo componentes**. Así funciona bien la recarga en caliente de Vite (los cambios se ven sin perder el estado).

### 3.1 createContext

```ts
export interface Preferences {
  windUnit: 'kmh' | 'kn' // km/h o nudos
  theme: 'light' | 'dark'
}

export interface PreferencesContextValue extends Preferences {
  setWindUnit: (unit: WindUnit) => void
  setTheme: (theme: Theme) => void
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null)
```

`createContext` crea el canal. Empieza en `null`: si algún componente lo usara fuera del Provider, el hook `usePreferences()` lanza un error claro en lugar de fallar de forma rara.

### 3.2 El Provider

`PreferencesProvider` es un componente normal que:

1. **Guarda las preferencias en un `useState`.** El valor inicial se lee de `localStorage` con una función (`useState(loadPreferences)`), así solo se lee una vez, al arrancar, y no en cada render.
2. **Las guarda en `localStorage`** con un `useEffect` cada vez que cambian.
3. **Aplica el tema** con otro `useEffect`: pone o quita la clase `dark` en la etiqueta `<html>`.
4. **Ofrece funciones para cambiarlas** (`setWindUnit`, `setTheme`), envueltas en `useCallback`.
5. **Comparte todo** con `<PreferencesContext.Provider value={value}>`. El objeto `value` va en `useMemo` para que solo sea nuevo cuando cambian las preferencias; si no, todos los componentes que leen el contexto se volverían a pintar en cada render del Provider.

En `main.tsx` el Provider envuelve toda la app:

```tsx
<StrictMode>
  <PreferencesProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </PreferencesProvider>
</StrictMode>
```

### 3.3 usePreferences: consumir el contexto

```ts
export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences() debe usarse dentro de <PreferencesProvider>')
  return context
}
```

Cualquier componente lo usa en una línea:

```tsx
const { windUnit } = usePreferences()
```

## 4. Dónde se consume

| Componente | Qué usa | Para qué |
|---|---|---|
| `SettingsPage` | `windUnit`, `theme`, `setWindUnit`, `setTheme` | Página de Ajustes para elegir las preferencias |
| `Layout` | `theme`, `setTheme` | Botón rápido "Tema oscuro / Tema claro" en la cabecera |
| `ConditionsPanel` | `windUnit` | Muestra el viento y las rachas en km/h o en nudos |

Al cambiar una preferencia en Ajustes, se actualizan al momento todos estos componentes, sin recargar la página.

## 5. Persistencia en localStorage

Las preferencias se guardan en el navegador con la clave `pesca-fullstack:preferences`:

```json
{ "windUnit": "kn", "theme": "dark" }
```

- Si se recarga la página o se cierra el navegador, se mantienen.
- **Solo valen para ese navegador**: en otro dispositivo hay que elegirlas otra vez. Es lo esperado: son preferencias de la interfaz, no datos de la API. Cuando haya usuarios (tras el proyecto 6), se podrían guardar en el servidor.
- La lectura comprueba los valores (`'kn'` o `'kmh'`, `'dark'` o `'light'`) y, si hay algo raro o `localStorage` falla, usa los valores por defecto (km/h y tema claro). Todo va dentro de `try/catch`.

Para verlo: F12 → pestaña **Aplicación** (en Firefox, **Almacenamiento**) → Almacenamiento local → `http://localhost:5173`.

## 6. Tema oscuro con Tailwind

Tailwind tiene el prefijo `dark:` para aplicar una clase solo en modo oscuro, por ejemplo `bg-white dark:bg-slate-800`. Por defecto sigue el modo del sistema operativo, pero yo quiero que lo elija el usuario, así que en `src/index.css` le digo que el modo oscuro se active con la clase `dark`:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

El Provider pone esa clase en `<html>` y todas las clases `dark:` de la app empiezan a aplicarse.

### Color del tema oscuro: negro puro

Los componentes usan la paleta `slate` de Tailwind (`dark:bg-slate-800`, `dark:text-slate-300`…), que de serie es un gris azulado. Yo he elegido **negro puro**: se lee muy bien de noche, que es cuando más se suele consultar antes de salir a pescar, y en los móviles con pantalla OLED gasta menos batería, porque los píxeles negros van apagados.

En Tailwind 4 cada color es una **variable CSS** (por ejemplo `--color-slate-800`). En `src/index.css` cambio esas variables **solo dentro de `.dark`**, así todos los componentes cambian a la vez sin tocarlos uno a uno:

```css
.dark {
  color-scheme: dark;          /* desplegables y barras de scroll del navegador en oscuro */
  --color-slate-900: #000000;  /* fondo de la página */
  --color-slate-800: #121212;  /* tarjetas, cabecera, barra inferior y campos */
  --color-slate-700: #1f1f1f;  /* recuadros dentro de las tarjetas */
  --color-slate-600: #3a3a3a;  /* bordes */
  /* …y los grises de los textos, sin tinte azul */
}
```

Las tarjetas no son negras del todo (`#121212`) para que se distingan del fondo. Para probar otro color basta con cambiar estos valores.

## 7. Unidades del viento

La API siempre devuelve el viento en **km/h**. La conversión a nudos se hace en el frontend, en `formatWindSpeed()` de `src/utils/format.ts` (1 nudo = 1,852 km/h). Así el backend no depende de las preferencias de la interfaz.

**Limitación:** los textos de los motivos y avisos del índice de pesca los genera el backend y van siempre en km/h. Se podría resolver haciendo que el backend devolviera los datos de cada motivo por separado (número y unidad) para que el frontend montara el texto, pero de momento lo dejo así.
