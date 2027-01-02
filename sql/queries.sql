-- Consultas y operaciones sobre las zonas de pesca.
-- Hay que ejecutar antes schema.sql y seed.sql.
-- Las explicaciones y los resultados están en docs/analisis-sql.md.

-- 1. INNER JOIN: cada zona con su ubicación y el nombre de su tipo.
SELECT s.name AS zona, s.latitude, s.longitude, t.name AS tipo
FROM spots s
INNER JOIN spot_types t ON t.id = s.type_id
ORDER BY t.name, s.name;

-- 2. GROUP BY y COUNT: cuántas zonas hay de cada tipo.
-- Con LEFT JOIN aparecen también los tipos que no tienen ninguna zona.
SELECT t.name AS tipo, COUNT(s.id) AS total_zonas
FROM spot_types t
LEFT JOIN spots s ON s.type_id = t.id
GROUP BY t.id, t.name
ORDER BY total_zonas DESC, t.name;

-- Las operaciones que modifican datos van en una transacción que termina en ROLLBACK:
-- se ve su efecto, pero al final se deshacen y los datos de ejemplo no cambian.
-- Para guardar los cambios habría que terminar con COMMIT.
BEGIN;

-- 3. UPDATE: modificar una zona. Sin el WHERE se modificarían todas.
-- RETURNING devuelve las filas modificadas, para comprobar el resultado.
UPDATE spots
SET notes = 'Mejor al amanecer.', updated_at = CURRENT_TIMESTAMP
WHERE id = 'a1b2c3d4-0004-4000-8000-000000000004'
RETURNING name, notes;

-- 4. DELETE: borrar una zona. Sin el WHERE se borrarían todas.
DELETE FROM spots
WHERE id = 'a1b2c3d4-0002-4000-8000-000000000002'
RETURNING name;

-- 5. Ya no queda ningún espigón. Con INNER JOIN, ese tipo desaparece del recuento...
SELECT t.name AS tipo, COUNT(s.id) AS total_zonas
FROM spot_types t
INNER JOIN spots s ON s.type_id = t.id
GROUP BY t.id, t.name
ORDER BY total_zonas DESC, t.name;

-- 6. ...y con LEFT JOIN sigue apareciendo, con 0 zonas.
SELECT t.name AS tipo, COUNT(s.id) AS total_zonas
FROM spot_types t
LEFT JOIN spots s ON s.type_id = t.id
GROUP BY t.id, t.name
ORDER BY total_zonas DESC, t.name;

ROLLBACK;

-- 7. Comprobación: después del ROLLBACK vuelve a haber 8 zonas.
SELECT COUNT(*) AS total_zonas FROM spots;
