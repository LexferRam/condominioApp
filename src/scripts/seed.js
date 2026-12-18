import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/condominio_app';

async function runSeed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Conectado a MongoDB:', MONGODB_URI);

  const Condominio =
    mongoose.models.Condominio ||
    mongoose.model(
      'Condominio',
      new mongoose.Schema(
        {
          nombre: String,
          rif: { type: String, unique: true },
          direccion: String,
          moneda_base: String,
          moneda_secundaria: String,
          dia_corte: Number,
          estatus: String,
          creado_por: String,
          actualizado_por: String,
        },
        { timestamps: true, collection: 'condominios' }
      )
    );

  const Rol =
    mongoose.models.Rol ||
    mongoose.model(
      'Rol',
      new mongoose.Schema({ nombre: { type: String, unique: true }, estatus: String }, { timestamps: true, collection: 'roles' })
    );

  const Usuario =
    mongoose.models.Usuario ||
    mongoose.model(
      'Usuario',
      new mongoose.Schema(
        {
          id_condominio: mongoose.Schema.Types.ObjectId,
          nombres: String,
          apellidos: String,
          email: { type: String, unique: true },
          telefono: String,
          password: String,
          id_rol: mongoose.Schema.Types.ObjectId,
          estatus: String,
          cambio_pass: Boolean,
          creado_por: String,
          actualizado_por: String,
        },
        { timestamps: true, collection: 'usuarios' }
      )
    );

  let condominio = await Condominio.findOne({ rif: 'J-40123456-0' });
  if (!condominio) {
    condominio = await Condominio.create({
      nombre: 'Condominio Residencial Mediterranée Aquasal',
      rif: 'J-40123456-0',
      direccion: 'Av. Costanera Sur, Sector Aquasal, Higuerote',
      moneda_base: 'USD',
      moneda_secundaria: 'VES',
      dia_corte: 1,
      estatus: 'ACTIVO',
      creado_por: 'SEED',
      actualizado_por: 'SEED',
    });
  }

  const rolesNombres = [
    'ADMINISTRADOR',
    'PROPIETARIO',
    'JUNTA_CONDOMINIO',
    'VIGILANCIA',
    'ADMINISTRADOR_DE_CONDOMINIO',
  ];
  const rolesMap = {};
  for (const nombre of rolesNombres) {
    let rol = await Rol.findOne({ nombre });
    if (!rol) {
      rol = await Rol.create({ nombre, estatus: 'ACTIVO' });
    }
    rolesMap[nombre] = rol;
  }

  const usuariosSeed = [
    {
      nombres: 'jhon',
      apellidos: 'Doe',
      email: 'admin@condominio.com',
      telefono: '+58 412-5550199',
      passwordPlain: 'Admin123*',
      rolNombre: 'ADMINISTRADOR',
    },
    {
      nombres: 'Carlos',
      apellidos: 'Mendoza',
      email: 'propietario@condominio.com',
      telefono: '+58 412-5550101',
      passwordPlain: 'Propietario123*',
      rolNombre: 'PROPIETARIO',
    },
    {
      nombres: 'Luis',
      apellidos: 'Pérez',
      email: 'vigilancia@condominio.com',
      telefono: '+58 412-5550102',
      passwordPlain: 'Vigilancia123*',
      rolNombre: 'VIGILANCIA',
    },
    {
      nombres: 'María',
      apellidos: 'Rodríguez',
      email: 'admin.condominio@condominio.com',
      telefono: '+58 412-5550103',
      passwordPlain: 'AdminCondo123*',
      rolNombre: 'ADMINISTRADOR_DE_CONDOMINIO',
    },
  ];

  let admin = null;
  for (const u of usuariosSeed) {
    let usuario = await Usuario.findOne({ email: u.email });
    if (!usuario) {
      const password = await bcrypt.hash(u.passwordPlain, 10);
      usuario = await Usuario.create({
        id_condominio: condominio._id,
        nombres: u.nombres,
        apellidos: u.apellidos,
        email: u.email,
        telefono: u.telefono,
        password,
        id_rol: rolesMap[u.rolNombre]._id,
        estatus: 'ACTIVO',
        cambio_pass: false,
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });
    }
    if (u.rolNombre === 'ADMINISTRADOR') {
      admin = usuario;
    }
  }

  console.log('Seed completado. Admin:', admin?.email);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
