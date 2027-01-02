-- Esquema de la base de datos de pesca-fullstack (PostgreSQL en Neon).
-- Crea las tablas vacías. Los datos de ejemplo están en seed.sql.
--
-- Equivalencia con el enunciado: categories -> spot_types, products -> spots.
-- El diseño está explicado en docs/arquitectura-datos.md.

-- Todo va en una transacción: o se crean las dos tablas, o no se crea ninguna.
BEGIN;

-- Tipos de zona de pesca: playa, espigon y roca.
CREATE TABLE spot_types (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(30) NOT NULL UNIQUE,
  description TEXT
);

-- Zonas de pesca. Cada zona tiene un solo tipo; un tipo puede tener muchas zonas.
CREATE TABLE spots (
  id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(60)  NOT NULL,
  -- 5 decimales equivalen a 1 metro aproximadamente, la misma precisión que usa la API.
  latitude   NUMERIC(7,5) NOT NULL,
  longitude  NUMERIC(8,5) NOT NULL,
  type_id    UUID         NOT NULL,
  water_type VARCHAR(20)  NOT NULL DEFAULT 'mar',
  notes      VARCHAR(500),
  created_at TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_spots_type
    FOREIGN KEY (type_id) REFERENCES spot_types (id) ON DELETE RESTRICT,
  CONSTRAINT chk_spots_name       CHECK (TRIM(name) <> ''),
  CONSTRAINT chk_spots_latitude   CHECK (latitude BETWEEN -90 AND 90),
  CONSTRAINT chk_spots_longitude  CHECK (longitude BETWEEN -180 AND 180),
  -- De momento solo hay zonas de mar. Para la pesca de interior se añadirá 'interior'.
  CONSTRAINT chk_spots_water_type CHECK (water_type IN ('mar'))
);

-- PostgreSQL no crea un índice para las foreign keys. Este acelera buscar las zonas
-- de un tipo y comprobar si un tipo tiene zonas antes de borrarlo.
CREATE INDEX idx_spots_type_id ON spots (type_id);

COMMIT;
