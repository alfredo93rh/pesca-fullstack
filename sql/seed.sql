-- Datos de ejemplo de pesca-fullstack.
-- Hay que ejecutar antes schema.sql, que crea las tablas.
--
-- Se puede ejecutar más de una vez: ON CONFLICT ... DO NOTHING se salta
-- las filas que ya existen, sin duplicarlas ni modificarlas.

BEGIN;

-- Primero los tipos, porque cada zona tiene que apuntar a un tipo que ya exista.
INSERT INTO spot_types (name, description) VALUES
  ('playa',   'Costa de arena o de grava, para pescar con lances largos.'),
  ('espigon', 'Construcción de piedra u hormigón que entra en el mar.'),
  ('roca',    'Costa rocosa o acantilado accesible.')
ON CONFLICT (name) DO NOTHING;

-- Las zonas. El id del tipo se busca por su nombre, porque lo genera PostgreSQL.
-- Las 3 primeras son las que ya tenía la aplicación, con los mismos id.
-- Las coordenadas son aproximadas.
INSERT INTO spots (id, name, latitude, longitude, type_id, notes) VALUES
  ('a1b2c3d4-0001-4000-8000-000000000001', 'Playa de la Concha', 43.318, -1.987,
   (SELECT id FROM spot_types WHERE name = 'playa'),
   'Zona de ejemplo. Mejor con marea subiendo.'),
  ('a1b2c3d4-0002-4000-8000-000000000002', 'Espigón de la Malvarrosa', 39.47, -0.322,
   (SELECT id FROM spot_types WHERE name = 'espigon'),
   'Zona de ejemplo. En el Mediterráneo la marea apenas se nota.'),
  ('a1b2c3d4-0003-4000-8000-000000000003', 'Rocas de Cabo de Gata', 36.722, -2.193,
   (SELECT id FROM spot_types WHERE name = 'roca'),
   'Zona de ejemplo. Cuidado con el levante.'),
  ('a1b2c3d4-0004-4000-8000-000000000004', 'Playa de Bolonia', 36.088, -5.772,
   (SELECT id FROM spot_types WHERE name = 'playa'),
   'Zona de ejemplo.'),
  ('a1b2c3d4-0005-4000-8000-000000000005', 'Playa de Matalascañas', 36.99, -6.55,
   (SELECT id FROM spot_types WHERE name = 'playa'),
   'Zona de ejemplo.'),
  ('a1b2c3d4-0006-4000-8000-000000000006', 'Playa de Altafulla', 41.131, 1.378,
   (SELECT id FROM spot_types WHERE name = 'playa'),
   'Zona de ejemplo.'),
  ('a1b2c3d4-0007-4000-8000-000000000007', 'Rocas de Cabo Peñas', 43.656, -5.849,
   (SELECT id FROM spot_types WHERE name = 'roca'),
   'Zona de ejemplo.'),
  ('a1b2c3d4-0008-4000-8000-000000000008', 'Rocas de Cabo de Trafalgar', 36.183, -6.034,
   (SELECT id FROM spot_types WHERE name = 'roca'),
   -- Sin notas: NULL significa "no hay dato".
   NULL)
ON CONFLICT (id) DO NOTHING;

COMMIT;
