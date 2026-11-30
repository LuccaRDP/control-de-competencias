-- =====================================================
-- PARTICIPANTES DE MUESTRA: 100 corredores ficticios
-- Cada categoría estándar tiene entre 10 y 25 participantes:
--   Damas 18-29         10 participantes
--   Damas 30-39         10 participantes
--   Damas 40-49         13 participantes
--   Damas 50+           12 participantes
--   Caballeros 18-29    19 participantes
--   Caballeros 30-39    10 participantes
--   Caballeros 40-49    10 participantes
--   Caballeros 50+      16 participantes
-- La distancia de cada uno es al azar entre las distancias ACTIVAS de la carrera.
--
-- CÓMO USARLO:
--  1) Cambiá el número de @carrera por el id de la carrera que quieras.
--     (Para ver los id: SELECT id, nombre FROM carreras;)
--  2) La carrera tiene que tener al menos una distancia activa y categorías.
--     Si tus categorías son distintas a las estándar, a cada uno le toca
--     la que corresponde por sexo y edad (o la primera de su sexo).
--  3) Tocá el rayo ⚡. Se ejecuta UNA vez por carrera
--     (si lo repetís en la misma, da error porque los DNI ya existen ahí).
-- =====================================================
USE sistema_carreras;

SET @carrera = 1;   -- <<< CAMBIÁ ESTE NÚMERO

-- 1) Tabla temporal con las personas (desaparece sola al cerrar Workbench)
--    "azar" es un número al azar que se usa para elegir la distancia
DROP TEMPORARY TABLE IF EXISTS personas;
CREATE TEMPORARY TABLE personas (
  n INT, nombre VARCHAR(60), apellido VARCHAR(60), dni VARCHAR(15), fecha_nacimiento DATE, sexo CHAR(1),
  telefono VARCHAR(30), email VARCHAR(120), localidad VARCHAR(80), team VARCHAR(80), azar INT
);

INSERT INTO personas VALUES
(  1, 'Agustina', 'Flores', '24766007', '1986-01-12', 'F', '381-4461477', 'agustina.flores27@ejemplo.com', 'Concepción', 'San Javier Runners', 458),
(  2, 'Julieta', 'Albornoz', '31030433', '2002-09-27', 'F', '381-6191381', 'julieta.albornoz6@ejemplo.com', 'Yerba Buena', 'Tafí Trail', 853),
(  3, 'Fernando', 'Acosta', '14566277', '1961-10-15', 'M', '381-6576142', 'fernando.acosta91@ejemplo.com', 'Tafí del Valle', 'Corredores del Norte', 190),
(  4, 'Julieta', 'Pérez', '33273762', '2008-05-19', 'F', '381-5994259', 'julieta.perez5@ejemplo.com', 'Yerba Buena', NULL, 349),
(  5, 'Lorena', 'Ríos', '24427417', '1986-05-05', 'F', '381-5247450', 'lorena.rios29@ejemplo.com', 'Monteros', 'San Javier Runners', 62),
(  6, 'Agustina', 'Coronel', '12617668', '1956-05-22', 'F', '381-4669481', 'agustina.coronel37@ejemplo.com', 'Monteros', 'Tafí Trail', 286),
(  7, 'Romina', 'Carrizo', '17657167', '1969-01-10', 'F', '381-4795594', 'romina.carrizo40@ejemplo.com', 'San Miguel de Tucumán', NULL, 326),
(  8, 'Damián', 'Cabrera', '25017273', '1987-06-13', 'M', '381-5230495', 'damian.cabrera74@ejemplo.com', 'San Miguel de Tucumán', NULL, 875),
(  9, 'Sergio', 'Álvarez', '20868500', '1977-10-06', 'M', '381-4260626', 'sergio.alvarez84@ejemplo.com', 'Lules', NULL, 58),
( 10, 'Federico', 'Aguirre', '20026486', '1975-08-14', 'M', '381-5627482', 'federico.aguirre90@ejemplo.com', 'Tafí Viejo', NULL, 800),
( 11, 'Andrea', 'Molina', '14002224', '1960-10-18', 'F', '381-5931369', 'andrea.molina44@ejemplo.com', 'San Miguel de Tucumán', NULL, 86),
( 12, 'Nicolás', 'Luna', '22250491', '1980-09-20', 'M', '381-6239690', 'nicolas.luna76@ejemplo.com', 'Banda del Río Salí', 'Corredores del Norte', 425),
( 13, 'Sofía', 'Juárez', '28601495', '1996-01-17', 'F', '381-6364745', 'sofia.juarez13@ejemplo.com', 'San Miguel de Tucumán', NULL, 45),
( 14, 'Gustavo', 'Molina', '23752357', '1984-03-11', 'M', '381-6208998', 'gustavo.molina77@ejemplo.com', 'San Miguel de Tucumán', 'Team Aconquija', 302),
( 15, 'Franco', 'Vega', '16295593', '1965-01-06', 'M', '381-4185780', 'franco.vega100@ejemplo.com', 'Banda del Río Salí', 'Tafí Trail', 726),
( 16, 'Bruno', 'Ibáñez', '17425534', '1968-06-06', 'M', '381-4216095', 'bruno.ibanez85@ejemplo.com', 'Famaillá', 'Runners YB', 891),
( 17, 'Josefina', 'González', '28435115', '1996-02-04', 'F', '381-5444950', 'josefina.gonzalez17@ejemplo.com', 'Banda del Río Salí', 'Club Atlético', 284),
( 18, 'Marcelo', 'Ríos', '20207087', '1975-07-08', 'M', '381-6441353', 'marcelo.rios95@ejemplo.com', 'Banda del Río Salí', NULL, 217),
( 19, 'Lucía', 'Rodríguez', '30333912', '2000-04-15', 'F', '381-6732073', 'lucia.rodriguez7@ejemplo.com', 'Concepción', NULL, 23),
( 20, 'Natalia', 'Toledo', '27824601', '1994-05-27', 'F', '381-4117256', 'natalia.toledo15@ejemplo.com', 'Tafí Viejo', 'Tafí Trail', 639),
( 21, 'Luciana', 'Ruiz', '25651417', '1989-08-09', 'F', '381-6253378', 'luciana.ruiz19@ejemplo.com', 'Lules', 'San Javier Runners', 639),
( 22, 'Sergio', 'Ruiz', '23890075', '1984-05-18', 'M', '381-4194729', 'sergio.ruiz83@ejemplo.com', 'Banda del Río Salí', 'San Javier Runners', 173),
( 23, 'Federico', 'Pérez', '25286879', '1988-09-17', 'M', '381-5861446', 'federico.perez65@ejemplo.com', 'Alderetes', 'Team Aconquija', 761),
( 24, 'Diego', 'Acosta', '20943551', '1977-10-14', 'M', '381-6221527', 'diego.acosta78@ejemplo.com', 'Tafí Viejo', 'Corredores del Norte', 952),
( 25, 'Inés', 'Lazarte', '28659576', '1996-10-01', 'F', '381-6500625', 'ines.lazarte14@ejemplo.com', 'Famaillá', 'Cerro Team', 528),
( 26, 'Andrea', 'Juárez', '25215497', '1988-08-10', 'F', '381-6129457', 'andrea.juarez11@ejemplo.com', 'San Miguel de Tucumán', 'Club Atlético', 705),
( 27, 'Ana', 'Flores', '31293338', '2003-05-13', 'F', '381-6845928', 'ana.flores4@ejemplo.com', 'Yerba Buena', 'Cerro Team', 996),
( 28, 'Fernando', 'Aguirre', '32715196', '2006-08-09', 'M', '381-5283718', 'fernando.aguirre61@ejemplo.com', 'Alderetes', 'Cerro Team', 625),
( 29, 'Sofía', 'Correa', '19474318', '1973-05-03', 'F', '381-6261586', 'sofia.correa45@ejemplo.com', 'Banda del Río Salí', 'Club Atlético', 317),
( 30, 'Micaela', 'Romero', '21762998', '1979-06-01', 'F', '381-6410933', 'micaela.romero22@ejemplo.com', 'Banda del Río Salí', 'San Javier Runners', 71),
( 31, 'Martín', 'Sánchez', '23013245', '1982-01-26', 'M', '381-4794816', 'martin.sanchez79@ejemplo.com', 'Concepción', NULL, 541),
( 32, 'Laura', 'Torres', '21798677', '1979-07-24', 'F', '381-6351862', 'laura.torres26@ejemplo.com', 'Tafí del Valle', 'Team Aconquija', 192),
( 33, 'Silvia', 'Costilla', '17069184', '1967-01-04', 'F', '381-4733651', 'silvia.costilla35@ejemplo.com', 'Tafí del Valle', 'Team Aconquija', 903),
( 34, 'Roberto', 'Herrera', '14155201', '1960-04-22', 'M', '381-4981223', 'roberto.herrera93@ejemplo.com', 'Monteros', NULL, 821),
( 35, 'Joaquín', 'Juárez', '23509927', '1983-06-24', 'M', '381-6368970', 'joaquin.juarez82@ejemplo.com', 'Tafí del Valle', NULL, 25),
( 36, 'Maximiliano', 'Gómez', '26940548', '1992-05-10', 'M', '381-5594315', 'maximiliano.gomez67@ejemplo.com', 'Famaillá', 'Club Atlético', 180),
( 37, 'Claudia', 'Rojas', '26763651', '1991-03-11', 'F', '381-5870727', 'claudia.rojas16@ejemplo.com', 'San Miguel de Tucumán', 'Team Aconquija', 450),
( 38, 'Patricia', 'Quiroga', '28082682', '1995-07-28', 'F', '381-6758934', 'patricia.quiroga20@ejemplo.com', 'Alderetes', 'Team Aconquija', 954),
( 39, 'Sergio', 'Costilla', '22349902', '1980-06-05', 'M', '381-5724688', 'sergio.costilla81@ejemplo.com', 'Tafí del Valle', 'Club Atlético', 120),
( 40, 'Nicolás', 'Costilla', '19643619', '1974-01-28', 'M', '381-6355739', 'nicolas.costilla94@ejemplo.com', 'Monteros', NULL, 391),
( 41, 'Ignacio', 'Figueroa', '29183538', '1997-01-19', 'M', '381-6114000', 'ignacio.figueroa48@ejemplo.com', 'Monteros', 'San Javier Runners', 689),
( 42, 'Lorena', 'Carrizo', '22003544', '1980-01-19', 'F', '381-5389063', 'lorena.carrizo31@ejemplo.com', 'Tafí Viejo', 'San Javier Runners', 497),
( 43, 'Paula', 'Torres', '25957053', '1989-03-01', 'F', '381-6614637', 'paula.torres12@ejemplo.com', 'Monteros', 'Cerro Team', 946),
( 44, 'Matías', 'Benítez', '17865900', '1969-06-03', 'M', '381-4328847', 'matias.benitez88@ejemplo.com', 'San Miguel de Tucumán', 'Cerro Team', 154),
( 45, 'Javier', 'Toledo', '31184915', '2002-02-14', 'M', '381-5315547', 'javier.toledo58@ejemplo.com', 'Concepción', 'Club Atlético', 425),
( 46, 'Carlos', 'Álvarez', '29221235', '1998-10-27', 'M', '381-4121898', 'carlos.alvarez59@ejemplo.com', 'Tafí del Valle', 'Club Atlético', 111),
( 47, 'Patricia', 'González', '29789410', '1999-04-16', 'F', '381-6918746', 'patricia.gonzalez10@ejemplo.com', 'Famaillá', 'Corredores del Norte', 268),
( 48, 'Iván', 'Albornoz', '29618762', '1999-01-17', 'M', '381-5680012', 'ivan.albornoz57@ejemplo.com', 'Concepción', 'Cerro Team', 753),
( 49, 'Fernando', 'Suárez', '31345720', '2003-04-15', 'M', '381-5646275', 'fernando.suarez52@ejemplo.com', 'Tafí Viejo', 'Tafí Trail', 263),
( 50, 'Claudia', 'Figueroa', '23075816', '1982-04-15', 'F', '381-4288772', 'claudia.figueroa32@ejemplo.com', 'Yerba Buena', 'Corredores del Norte', 704),
( 51, 'Lucía', 'Luna', '29489791', '1998-06-17', 'F', '381-5385149', 'lucia.luna8@ejemplo.com', 'Monteros', 'Cerro Team', 643),
( 52, 'Bruno', 'Ferreyra', '30318947', '2000-08-03', 'M', '381-4992499', 'bruno.ferreyra60@ejemplo.com', 'Alderetes', 'San Javier Runners', 289),
( 53, 'Ignacio', 'Costilla', '32013432', '2005-02-10', 'M', '381-5804972', 'ignacio.costilla49@ejemplo.com', 'Alderetes', NULL, 975),
( 54, 'Sergio', 'Sosa', '33320155', '2008-03-02', 'M', '381-4465025', 'sergio.sosa63@ejemplo.com', 'San Miguel de Tucumán', 'Team Aconquija', 588),
( 55, 'Andrea', 'Ruiz', '25921108', '1989-05-22', 'F', '381-4871670', 'andrea.ruiz18@ejemplo.com', 'Tafí del Valle', NULL, 676),
( 56, 'Benjamín', 'Costilla', '25139981', '1987-08-17', 'M', '381-5323068', 'benjamin.costilla72@ejemplo.com', 'Banda del Río Salí', 'Corredores del Norte', 594),
( 57, 'Sergio', 'Flores', '28802935', '1997-04-11', 'M', '381-6846528', 'sergio.flores62@ejemplo.com', 'San Miguel de Tucumán', 'Club Atlético', 667),
( 58, 'Leandro', 'Ibáñez', '21923635', '1979-01-02', 'M', '381-5974269', 'leandro.ibanez80@ejemplo.com', 'Alderetes', 'Team Aconquija', 802),
( 59, 'Roberto', 'Morales', '26417223', '1991-06-14', 'M', '381-6967335', 'roberto.morales68@ejemplo.com', 'Lules', NULL, 468),
( 60, 'Diego', 'Molina', '27914081', '1994-01-17', 'M', '381-6494656', 'diego.molina71@ejemplo.com', 'San Miguel de Tucumán', 'Corredores del Norte', 421),
( 61, 'Gonzalo', 'Torres', '32484675', '2006-02-02', 'M', '381-6343934', 'gonzalo.torres47@ejemplo.com', 'Lules', 'Runners YB', 730),
( 62, 'Natalia', 'Sánchez', '21628330', '1979-07-24', 'F', '381-5208251', 'natalia.sanchez24@ejemplo.com', 'Tafí del Valle', 'Team Aconquija', 491),
( 63, 'Joaquín', 'González', '27524969', '1993-01-02', 'M', '381-4437105', 'joaquin.gonzalez66@ejemplo.com', 'Lules', 'Runners YB', 958),
( 64, 'Marcelo', 'Lazarte', '17577814', '1968-03-06', 'M', '381-4995537', 'marcelo.lazarte96@ejemplo.com', 'Monteros', NULL, 403),
( 65, 'Facundo', 'Vega', '14358415', '1960-07-17', 'M', '381-4764511', 'facundo.vega98@ejemplo.com', 'Banda del Río Salí', 'Club Atlético', 705),
( 66, 'Ezequiel', 'Ledesma', '31318488', '2003-08-20', 'M', '381-5852036', 'ezequiel.ledesma51@ejemplo.com', 'Tafí del Valle', 'Team Aconquija', 830),
( 67, 'Pilar', 'Paz', '23418945', '1983-09-18', 'F', '381-5307636', 'pilar.paz30@ejemplo.com', 'San Miguel de Tucumán', 'Cerro Team', 316),
( 68, 'Celeste', 'Álvarez', '21270687', '1978-05-23', 'F', '381-6962233', 'celeste.alvarez23@ejemplo.com', 'Tafí del Valle', 'Runners YB', 73),
( 69, 'Cristian', 'López', '25078861', '1987-08-09', 'M', '381-4879408', 'cristian.lopez69@ejemplo.com', 'Lules', NULL, 919),
( 70, 'Diego', 'Bulacio', '13984651', '1959-03-03', 'M', '381-4788843', 'diego.bulacio92@ejemplo.com', 'Monteros', 'Corredores del Norte', 84),
( 71, 'Facundo', 'Benítez', '30124728', '2000-10-17', 'M', '381-6282300', 'facundo.benitez50@ejemplo.com', 'Tafí del Valle', 'San Javier Runners', 655),
( 72, 'Brenda', 'Medina', '13577908', '1958-04-25', 'F', '381-4241081', 'brenda.medina39@ejemplo.com', 'Yerba Buena', NULL, 96),
( 73, 'Brenda', 'Ledesma', '12808175', '1957-04-27', 'F', '381-4378139', 'brenda.ledesma43@ejemplo.com', 'Tafí Viejo', 'Team Aconquija', 396),
( 74, 'Romina', 'Paz', '21230719', '1978-03-23', 'F', '381-6603544', 'romina.paz33@ejemplo.com', 'Concepción', 'San Javier Runners', 598),
( 75, 'Gonzalo', 'Rodríguez', '31986037', '2004-07-11', 'M', '381-5295881', 'gonzalo.rodriguez56@ejemplo.com', 'Tafí Viejo', 'Team Aconquija', 303),
( 76, 'Ezequiel', 'Medina', '33332122', '2008-03-05', 'M', '381-4314811', 'ezequiel.medina55@ejemplo.com', 'Concepción', 'Corredores del Norte', 91),
( 77, 'Tomás', 'Ruiz', '16081552', '1965-01-07', 'M', '381-5890222', 'tomas.ruiz89@ejemplo.com', 'Tafí del Valle', 'Tafí Trail', 908),
( 78, 'Graciela', 'Figueroa', '29844663', '1999-02-07', 'F', '381-5445657', 'graciela.figueroa9@ejemplo.com', 'Yerba Buena', 'Tafí Trail', 147),
( 79, 'Marcelo', 'Ortiz', '32760555', '2006-02-04', 'M', '381-4547458', 'marcelo.ortiz53@ejemplo.com', 'Yerba Buena', NULL, 26),
( 80, 'Fernando', 'Vega', '25840309', '1989-06-17', 'M', '381-5364799', 'fernando.vega70@ejemplo.com', 'Lules', NULL, 29),
( 81, 'Lautaro', 'Ferreyra', '14341531', '1960-01-28', 'M', '381-6374390', 'lautaro.ferreyra97@ejemplo.com', 'Banda del Río Salí', 'San Javier Runners', 667),
( 82, 'Sebastián', 'Vega', '26286853', '1990-06-03', 'M', '381-4125625', 'sebastian.vega73@ejemplo.com', 'Banda del Río Salí', NULL, 376),
( 83, 'Milagros', 'Torres', '22053599', '1980-03-23', 'F', '381-5301276', 'milagros.torres21@ejemplo.com', 'Tafí Viejo', 'San Javier Runners', 996),
( 84, 'Inés', 'Molina', '21750527', '1979-03-24', 'F', '381-5444412', 'ines.molina28@ejemplo.com', 'Yerba Buena', 'San Javier Runners', 288),
( 85, 'Emiliano', 'Navarro', '32672182', '2006-07-18', 'M', '381-5599450', 'emiliano.navarro64@ejemplo.com', 'Famaillá', 'Club Atlético', 915),
( 86, 'Ricardo', 'Costilla', '19465781', '1973-03-18', 'M', '381-5943215', 'ricardo.costilla86@ejemplo.com', 'San Miguel de Tucumán', NULL, 824),
( 87, 'Natalia', 'Juárez', '17046312', '1967-03-25', 'F', '381-5135549', 'natalia.juarez41@ejemplo.com', 'Tafí Viejo', 'Tafí Trail', 862),
( 88, 'Gonzalo', 'Cabrera', '30486234', '2001-03-06', 'M', '381-6828738', 'gonzalo.cabrera46@ejemplo.com', 'Banda del Río Salí', 'Runners YB', 674),
( 89, 'Diego', 'Pérez', '23281737', '1983-10-02', 'M', '381-5464830', 'diego.perez75@ejemplo.com', 'Lules', 'Cerro Team', 653),
( 90, 'Brenda', 'Luna', '29481156', '1998-06-15', 'F', '381-4769055', 'brenda.luna3@ejemplo.com', 'Famaillá', 'Tafí Trail', 509),
( 91, 'Belén', 'Pérez', '30122193', '2000-03-07', 'F', '381-6488918', 'belen.perez2@ejemplo.com', 'San Miguel de Tucumán', NULL, 262),
( 92, 'Pilar', 'Figueroa', '24104935', '1985-01-19', 'F', '381-6182471', 'pilar.figueroa25@ejemplo.com', 'Concepción', 'Club Atlético', 662),
( 93, 'Gustavo', 'Aguirre', '19968624', '1974-07-06', 'M', '381-6755253', 'gustavo.aguirre99@ejemplo.com', 'Tafí Viejo', NULL, 413),
( 94, 'Claudia', 'Díaz', '19608290', '1974-03-14', 'F', '381-6416305', 'claudia.diaz38@ejemplo.com', 'Tafí del Valle', 'Tafí Trail', 570),
( 95, 'Patricia', 'Martínez', '33226699', '2008-01-13', 'F', '381-6806518', 'patricia.martinez1@ejemplo.com', 'Lules', NULL, 50),
( 96, 'Carolina', 'Molina', '16218397', '1965-08-28', 'F', '381-6656603', 'carolina.molina42@ejemplo.com', 'Yerba Buena', 'Corredores del Norte', 34),
( 97, 'Brenda', 'Ferreyra', '19209788', '1973-02-01', 'F', '381-4581004', 'brenda.ferreyra34@ejemplo.com', 'Concepción', 'Team Aconquija', 312),
( 98, 'Federico', 'Paz', '30622732', '2001-01-19', 'M', '381-4436673', 'federico.paz54@ejemplo.com', 'Yerba Buena', 'San Javier Runners', 77),
( 99, 'Antonella', 'Morales', '18907987', '1972-05-07', 'F', '381-5559150', 'antonella.morales36@ejemplo.com', 'Tafí Viejo', NULL, 332),
(100, 'Benjamín', 'Ledesma', '20434343', '1976-03-18', 'M', '381-5339986', 'benjamin.ledesma87@ejemplo.com', 'Concepción', 'San Javier Runners', 79);

-- 2) Distancias activas de la carrera, numeradas 1, 2, 3...
DROP TEMPORARY TABLE IF EXISTS dist_tmp;
CREATE TEMPORARY TABLE dist_tmp AS
  SELECT id, ROW_NUMBER() OVER (ORDER BY km DESC) AS pos
  FROM distancias WHERE carrera_id = @carrera AND activa = 1;
SET @cant_dist = (SELECT COUNT(*) FROM dist_tmp);

-- 3) El próximo número de corredor libre
SET @ultimo = (SELECT COALESCE(MAX(dorsal), 0) FROM inscripciones WHERE carrera_id = @carrera);

-- 4) Inscribir a todos
INSERT INTO inscripciones
  (carrera_id, dorsal, codigo, estado, nota, nombre, apellido, dni, fecha_nacimiento, sexo,
   telefono, email, localidad, team, distancia_id, categoria_id, inscripto_en)
SELECT
  @carrera,
  @ultimo + p.n,
  UPPER(SUBSTRING(MD5(RAND()), 1, 4)),
  'inscripto',
  'Muestra',
  p.nombre, p.apellido, p.dni, p.fecha_nacimiento, p.sexo, p.telefono, p.email, p.localidad, p.team,
  dt.id,
  COALESCE(
    (SELECT c.id FROM categorias c
      WHERE c.carrera_id = @carrera AND c.sexo = p.sexo
        AND TIMESTAMPDIFF(YEAR, p.fecha_nacimiento, CURDATE()) BETWEEN c.edad_min AND c.edad_max
      ORDER BY c.edad_min LIMIT 1),
    (SELECT c.id FROM categorias c WHERE c.carrera_id = @carrera AND c.sexo = p.sexo ORDER BY c.edad_min LIMIT 1)
  ),
  NOW()
FROM personas p
JOIN dist_tmp dt ON dt.pos = (p.azar % @cant_dist) + 1;

-- 5) Resumen: cuántos quedaron en cada categoría y distancia
SELECT c.nombre AS categoria, d.nombre AS distancia, COUNT(*) AS participantes
FROM inscripciones i
JOIN distancias d ON d.id = i.distancia_id
LEFT JOIN categorias c ON c.id = i.categoria_id
WHERE i.carrera_id = @carrera AND i.nota = 'Muestra'
GROUP BY c.nombre, d.nombre, c.sexo, c.edad_min, d.km
ORDER BY c.sexo, c.edad_min, d.km DESC;
