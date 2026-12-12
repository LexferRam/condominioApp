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

  let rolAdmin = await Rol.findOne({ nombre: 'ADMINISTRADOR' });
  if (!rolAdmin) {
    rolAdmin = await Rol.create({ nombre: 'ADMINISTRADOR', estatus: 'ACTIVO' });
  }

  let admin = await Usuario.findOne({ email: 'admin@condominio.com' });
  if (!admin) {
    const password = await bcrypt.hash('Admin123*', 10);
    admin = await Usuario.create({
      id_condominio: condominio._id,
      nombres: 'Reinaldo',
      apellidos: 'Requena',
      email: 'admin@condominio.com',
      telefono: '+58 412-5550199',
      password,
      id_rol: rolAdmin._id,
      estatus: 'ACTIVO',
      cambio_pass: false,
      creado_por: 'SEED',
      actualizado_por: 'SEED',
    });
  }

  console.log('Seed completado. Admin:', admin.email);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
