# Arquitectura de datos

En este documento explico cómo se guardan los datos de la aplicación en PostgreSQL: qué tablas hay, cómo se relacionan y qué reglas protegen los datos. El código SQL está en [`sql/schema.sql`](../sql/schema.sql).

## 1. Adaptación del enunciado

El enunciado propone un inventario con categorías y productos. He aplicado los mismos conceptos a las zonas de pesca, que son los datos que la aplicación ya maneja:

| Enunciado | Aquí | Concepto que se practica |
|---|---|---|
| `categories` | `spot_types` | Tabla con ID UUID, nombre único y descripción |
| `products` | `spots` | Tabla principal, relacionada con la anterior |
| `category_id` | `type_id` | Foreign key |
| Precio mayor que 0 | Latitud entre -90 y 90, longitud entre -180 y 180 | `NUMERIC` y `CHECK` |
| Stock con valor por defecto 0 | `water_type` con valor por defecto `'mar'` | `DEFAULT` |

## 2. Modelo

```mermaid
erDiagram
    spot_types ||--o{ spots : "clasifica"
    spot_types {
        uuid id PK
        varchar name UK
        text description
    }
    spots {
        uuid id PK
        varchar name
        numeric latitude
        numeric longitude
        uuid type_id FK
        varchar water_type
        varchar notes
        timestamptz created_at
        timestamptz updated_at
    }
```

Es una relación de **uno a muchos**: un tipo puede tener muchas zonas (o ninguna) y cada zona tiene exactamente un tipo.

**Por qué el tipo va en su propia tabla.** Podría guardar el texto `playa` en cada zona, pero estaría repetido en todas. Con una tabla aparte, el nombre y la descripción de cada tipo se guardan una sola vez y se cambian en un solo sitio. Esto es la **normalización**.

## 3. Decisiones de diseño

- **UUID como identificador.** La API ya usaba UUID, así que las direcciones de las zonas no cambian de formato. Además, no revelan cuántas zonas hay, como sí haría un número correlativo.
- **`NUMERIC` para las coordenadas.** Guarda los decimales exactos. Con 5 decimales la precisión es de 1 metro aproximadamente, la misma a la que redondea la API.
- **`TIMESTAMPTZ` para las fechas.** Representa un instante concreto, sin depender de la zona horaria del servidor.
- **Las reglas están también en la base de datos.** La API ya valida los datos, pero la base de datos los comprueba de nuevo. Así quedan protegidos aunque alguien escriba directamente en ella o haya un fallo en el código.
- **Índice en `type_id`.** PostgreSQL no lo crea solo para las foreign keys.

## 4. Qué significa que `type_id` sea una foreign key

`type_id` guarda el `id` de una fila de `spot_types`. Al declararla como **foreign key** (clave foránea), PostgreSQL garantiza que ese `id` existe siempre. A esto se le llama **integridad referencial**, y tiene dos efectos:

1. **Al crear o modificar una zona:** si el tipo no existe, PostgreSQL rechaza la operación.
2. **Al borrar un tipo:** PostgreSQL comprueba si hay zonas que lo usan y aplica la regla `ON DELETE`.

Sin la foreign key, `type_id` sería un dato cualquiera y podría haber zonas que apuntan a un tipo inexistente.

## 5. `ON DELETE CASCADE` o `ON DELETE RESTRICT`

La pregunta es qué pasa al borrar un tipo que tiene zonas asociadas:

| Regla | Qué hace |
|---|---|
| `CASCADE` | Borra el tipo **y todas sus zonas**, sin avisar |
| `RESTRICT` | **Rechaza** el borrado mientras haya zonas de ese tipo |

**Aquí lo más seguro es `RESTRICT`.** Una zona tiene valor por sí misma: borrar el tipo `playa` no debería hacer desaparecer todas las playas guardadas. Con `RESTRICT`, un error se queda en un mensaje. Con `CASCADE`, se convierte en una pérdida de datos. En el inventario del enunciado ocurre lo mismo con una categoría y sus productos.

`CASCADE` sí tiene sentido cuando los datos dependientes no significan nada sin el principal. Por ejemplo, las líneas de un pedido al borrar el pedido.
