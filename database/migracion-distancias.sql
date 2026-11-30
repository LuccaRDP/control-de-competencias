-- =====================================================
-- MIGRACIÓN: distancias que se pueden dar de baja
-- Usá este archivo SOLO si ya tenés la base creada y no querés perder los datos.
-- (Si preferís empezar de cero, ejecutá schema.sql completo.)
-- =====================================================
USE sistema_carreras;
ALTER TABLE distancias ADD COLUMN activa TINYINT(1) NOT NULL DEFAULT 1;
