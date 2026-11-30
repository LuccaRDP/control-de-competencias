// Carga corredores de prueba en las dos carreras:
//  - 30 ya inscriptos (con todos sus datos)
//  - 5 números habilitados (pagaron pero todavía no completaron sus datos)
// Uso: npm run demo
import { db } from './db.js';

const nombresF = ['Lucía', 'Martina', 'Sofía', 'Valentina', 'Camila', 'Julieta', 'Florencia', 'Agustina'];
const nombresM = ['Mateo', 'Santiago', 'Benjamín', 'Joaquín', 'Tomás', 'Facundo', 'Nicolás', 'Franco'];
const apellidos = ['Gómez', 'Díaz', 'Herrera', 'Paz', 'Medina', 'Romano', 'Ruiz', 'Juárez', 'Sosa', 'Acosta'];
const localidades = ['Yerba Buena', 'San Miguel de Tucumán', 'Tafí Viejo', 'Banda del Río Salí', 'Lules'];
const teams = ['Runners YB', 'Cerro Team', 'Libre', 'Tafí Trail', 'Club Atlético'];
const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];
const codigo = () => Math.random().toString(36).slice(2, 6).toUpperCase();

for (const carreraId of [1, 2]) {
  const [[{ hay }]] = await db.query('SELECT COUNT(*) AS hay FROM inscripciones WHERE carrera_id = ?', [carreraId]);
  if (hay > 0) { console.log(`La carrera ${carreraId} ya tiene datos, la salteo`); continue; }

  const [dists] = await db.query('SELECT id FROM distancias WHERE carrera_id = ?', [carreraId]);

  for (let n = 1; n <= 30; n++) {
    const sexo = n % 2 === 0 ? 'F' : 'M';
    const edad = 18 + Math.floor(Math.random() * 40);
    const nacimiento = `${new Date().getFullYear() - edad}-0${1 + (n % 9)}-15`;
    const [[cat]] = await db.query(
      'SELECT id FROM categorias WHERE carrera_id = ? AND sexo = ? AND ? BETWEEN edad_min AND edad_max',
      [carreraId, sexo, edad]
    );
    await db.query(
      `INSERT INTO inscripciones (carrera_id, dorsal, codigo, estado, nota, nombre, apellido, dni, fecha_nacimiento, sexo,
         telefono, email, localidad, team, distancia_id, categoria_id, inscripto_en)
       VALUES (?,?,?,'inscripto','Demo',?,?,?,?,?,?,?,?,?,?,?,NOW())`,
      [carreraId, n, codigo(), azar(sexo === 'F' ? nombresF : nombresM), azar(apellidos), String(40000000 + n),
       nacimiento, sexo, `381-55${String(n).padStart(5, '0')}`, `corredor${n}@demo.com`,
       azar(localidades), azar(teams), azar(dists).id, cat.id]
    );
  }

  // 5 números pagados que todavía no completaron sus datos
  for (let n = 31; n <= 35; n++) {
    await db.query(
      "INSERT INTO inscripciones (carrera_id, dorsal, codigo, nota) VALUES (?,?,?,'Pagó (demo)')",
      [carreraId, n, n === 31 ? 'DEMO' : codigo()]
    );
  }
}

console.log('✅ Datos de prueba cargados. Para probar la inscripción: dorsal 0031, código DEMO');
process.exit(0);
