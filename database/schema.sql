-- =====================================================
-- SISTEMA CARRERAS - Base de datos
-- Ejecutar completo en MySQL Workbench (o en la consola)
-- =====================================================

SET NAMES utf8mb4;  -- para que los acentos (Tucumán) se guarden bien
DROP DATABASE IF EXISTS sistema_carreras;
CREATE DATABASE sistema_carreras CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sistema_carreras;

-- -----------------------------------------------------
-- USUARIOS: solo administradores (los corredores NO crean cuenta)
-- -----------------------------------------------------
CREATE TABLE usuarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(60)  NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  creado_en     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- CARRERAS
-- largada_ms / fin_ms: hora exacta en milisegundos (Date.now())
-- -----------------------------------------------------
CREATE TABLE carreras (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(120) NOT NULL,
  tipo        ENUM('trail','calle','ciclismo') NOT NULL,
  fecha       DATE         NOT NULL,
  hora        VARCHAR(5)   NOT NULL,
  lugar       VARCHAR(120) NOT NULL,
  descripcion TEXT,
  estado      ENUM('inscripcion','en_curso','finalizada') NOT NULL DEFAULT 'inscripcion',
  largada_ms  BIGINT NULL,
  fin_ms      BIGINT NULL
);

-- DISTANCIAS de cada carrera (25K, 15K, etc.)
CREATE TABLE distancias (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  carrera_id INT NOT NULL,
  nombre     VARCHAR(20) NOT NULL,
  km         DECIMAL(5,1) NOT NULL,
  activa     TINYINT(1) NOT NULL DEFAULT 1,   -- 0 = dada de baja (no aparece para inscribirse)
  FOREIGN KEY (carrera_id) REFERENCES carreras(id) ON DELETE CASCADE
);

-- CATEGORÍAS de cada carrera (por sexo y edad)
CREATE TABLE categorias (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  carrera_id INT NOT NULL,
  nombre     VARCHAR(40) NOT NULL,
  sexo       ENUM('F','M') NOT NULL,
  edad_min   INT NOT NULL,
  edad_max   INT NOT NULL,
  FOREIGN KEY (carrera_id) REFERENCES carreras(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- INSCRIPCIONES (una fila por número de corredor)
-- 1) Cuando el corredor PAGA, el admin habilita un dorsal:
--    se crea la fila con dorsal + código y estado 'habilitado'.
-- 2) Cuando el corredor entra con su dorsal + código y completa
--    sus datos, la fila pasa a 'inscripto'.
-- -----------------------------------------------------
CREATE TABLE inscripciones (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  carrera_id       INT NOT NULL,
  dorsal           INT NOT NULL,
  codigo           VARCHAR(6) NOT NULL,          -- clave corta para inscribirse
  estado           ENUM('habilitado','inscripto') NOT NULL DEFAULT 'habilitado',
  nota             VARCHAR(120),                 -- ej: "Pagó Juan, efectivo"
  -- datos que completa el corredor:
  nombre           VARCHAR(60),
  apellido         VARCHAR(60),
  dni              VARCHAR(15),
  fecha_nacimiento DATE,
  sexo             ENUM('F','M'),
  telefono         VARCHAR(30),
  email            VARCHAR(120),
  localidad        VARCHAR(80),
  team             VARCHAR(80),
  distancia_id     INT NULL,
  categoria_id     INT NULL,
  habilitado_en    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  inscripto_en     TIMESTAMP NULL,
  UNIQUE (carrera_id, dorsal),   -- no se repite el dorsal en la carrera
  UNIQUE (carrera_id, dni),      -- una persona se inscribe una sola vez por carrera
  FOREIGN KEY (carrera_id)   REFERENCES carreras(id) ON DELETE CASCADE,
  FOREIGN KEY (distancia_id) REFERENCES distancias(id),
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- -----------------------------------------------------
-- LLEGADAS: el tiempo de cada corredor
-- tiempo_ms = momento del Enter - largada_ms
-- video_seg = segundo del video donde se ve la llegada
-- -----------------------------------------------------
CREATE TABLE llegadas (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  carrera_id     INT NOT NULL,
  inscripcion_id INT NOT NULL UNIQUE,  -- un corredor llega una sola vez
  hora_ms        BIGINT NOT NULL,
  tiempo_ms      BIGINT NOT NULL,
  video_seg      DECIMAL(10,2) NULL,
  metodo         ENUM('voz','teclado') NOT NULL DEFAULT 'teclado',
  FOREIGN KEY (carrera_id)     REFERENCES carreras(id),
  FOREIGN KEY (inscripcion_id) REFERENCES inscripciones(id) ON DELETE CASCADE
);

-- -----------------------------------------------------
-- CONFIGURACIÓN del sistema (clave = valor)
-- -----------------------------------------------------
CREATE TABLE configuracion (
  clave VARCHAR(50) PRIMARY KEY,
  valor VARCHAR(255) NOT NULL
);
INSERT INTO configuracion (clave, valor) VALUES ('microfono_activo', '1');

-- =====================================================
-- DATOS DE PRUEBA: dos carreras ficticias
-- (el usuario admin lo crea el backend al iniciar)
-- =====================================================
INSERT INTO carreras (nombre, tipo, fecha, hora, lugar, descripcion) VALUES
('Trail Cerro San Javier', 'trail', '2026-12-13', '07:30', 'Yerba Buena, Tucumán',
 'Recorrido de montaña por senderos del cerro, con vistas a toda la ciudad. Hidratación cada 5 km.'),
('Nocturna Ciudad de Tucumán', 'calle', '2026-12-20', '21:00', 'Parque 9 de Julio, San Miguel de Tucumán',
 'Carrera de calle nocturna, circuito rápido y llano alrededor del parque. Ideal para hacer marca.');

INSERT INTO distancias (carrera_id, nombre, km) VALUES
(1, '25K', 25), (1, '15K', 15), (1, '8K', 8),
(2, '21K', 21.1), (2, '10K', 10), (2, '5K', 5);

-- Mismas categorías para las dos carreras
INSERT INTO categorias (carrera_id, nombre, sexo, edad_min, edad_max)
SELECT c.id, x.nombre, x.sexo, x.edad_min, x.edad_max
FROM carreras c
CROSS JOIN (
  SELECT 'Damas 18-29' AS nombre, 'F' AS sexo, 18 AS edad_min, 29 AS edad_max UNION ALL
  SELECT 'Damas 30-39', 'F', 30, 39 UNION ALL
  SELECT 'Damas 40-49', 'F', 40, 49 UNION ALL
  SELECT 'Damas 50+',   'F', 50, 99 UNION ALL
  SELECT 'Caballeros 18-29', 'M', 18, 29 UNION ALL
  SELECT 'Caballeros 30-39', 'M', 30, 39 UNION ALL
  SELECT 'Caballeros 40-49', 'M', 40, 49 UNION ALL
  SELECT 'Caballeros 50+',   'M', 50, 99
) x;
