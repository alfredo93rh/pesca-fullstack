# Análisis de las consultas SQL

En este documento explico las operaciones SQL sobre las zonas de pesca y la diferencia entre `INNER JOIN` y `LEFT JOIN`. El diseño de las tablas está en [arquitectura-datos.md](arquitectura-datos.md).

| Archivo | Contenido |
|---|---|
| [`sql/schema.sql`](../sql/schema.sql) | Crea las tablas |
| [`sql/seed.sql`](../sql/seed.sql) | Añade 3 tipos y 8 zonas de ejemplo |
| [`sql/queries.sql`](../sql/queries.sql) | Consultas, `UPDATE` y `DELETE` |

Se ejecutan en ese orden.

## 1. Qué es un JOIN

La zona y el nombre de su tipo están en tablas distintas. En `spots` solo está el `type_id`, que es un UUID y no dice nada a quien lo lee. Un `JOIN` combina las filas de las dos tablas que cumplen una condición, en este caso que el `id` del tipo coincida con el `type_id` de la zona:

```sql
FROM spots s
INNER JOIN spot_types t ON t.id = s.type_id
```

`s` y `t` son **alias**: nombres cortos para no repetir el de la tabla.

## 2. Diferencia entre INNER JOIN y LEFT JOIN

Se diferencian en lo que hacen con las filas **que no tienen pareja** en la otra tabla:

| | Filas con pareja | Filas de la izquierda sin pareja |
|---|---|---|
| `INNER JOIN` | Aparecen | **Desaparecen** del resultado |
| `LEFT JOIN` | Aparecen | **Aparecen**, con `NULL` en las columnas de la derecha |

La tabla de la izquierda es la que va después de `FROM`.

Para verlo, en `queries.sql` borro la única zona de tipo `espigon` y cuento las zonas de cada tipo de las dos formas:

| Tipo | Con `INNER JOIN` | Con `LEFT JOIN` |
|---|---|---|
| playa | 4 | 4 |
| roca | 3 | 3 |
| espigon | *no aparece* | 0 |

## 3. Cuándo usar cada uno

**`INNER JOIN`: listar las zonas de pesca con su tipo.** Es lo que necesita la pantalla "Mis zonas". Toda zona tiene un tipo, porque `type_id` es obligatorio y es una foreign key, así que no se pierde ninguna.

**`LEFT JOIN`: saber cuántas zonas hay de cada tipo.** Si se muestra un resumen o un filtro por tipo, los que tienen 0 zonas también deben salir. Con `INNER JOIN` parecería que ese tipo no existe. Otro caso es el de una tienda que busca los clientes que nunca han comprado: son justo los que `INNER JOIN` descarta.

La pregunta que me hago para elegir es: **si una fila no tiene pareja, ¿quiero verla?** Si la respuesta es sí, `LEFT JOIN`.

## 4. GROUP BY y COUNT

`GROUP BY` junta en un grupo las filas que tienen el mismo valor, y `COUNT` cuenta las de cada grupo:

| Tipo | Zonas |
|---|---|
| playa | 4 |
| roca | 3 |
| espigon | 1 |

**`COUNT(s.id)` y no `COUNT(*)`.** Con `LEFT JOIN`, un tipo sin zonas genera una fila con `NULL`. `COUNT(*)` cuenta filas, así que daría 1. `COUNT(s.id)` ignora los `NULL` y da 0, que es lo correcto.

## 5. UPDATE y DELETE

- **Siempre con `WHERE`.** Sin él, `UPDATE` modifica y `DELETE` borra **todas** las filas de la tabla.
- **`RETURNING`** devuelve las filas afectadas, para comprobar que son las que quería.
- **Dentro de una transacción.** Entre `BEGIN` y `ROLLBACK` los cambios se pueden ver y después se deshacen. Así puedo probar un borrado sin perder los datos. Con `COMMIT` en lugar de `ROLLBACK`, quedarían guardados.

En el enunciado, el `UPDATE` resta stock para simular una venta. Las zonas no tienen stock, así que modifico sus notas.
