import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import Condominio from '@/models/Condominio';
import Rol from '@/models/Rol';
import Usuario from '@/models/Usuario';
import Espacio from '@/models/Espacio';
import Reservacion from '@/models/Reservacion';
import OpcionMenu from '@/models/OpcionMenu';
import TipoAnuncio from '@/models/TipoAnuncio';
import EstatusEvento from '@/models/EstatusEvento';
import ConceptosRecibo from '@/models/ConceptosRecibo';

let seedPromise = null;

export async function ensureBaseData() {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    await connectDB();

    // 1. Condominio base
    let condominio = await Condominio.findOne({ rif: 'J-40123456-0' });
    if (!condominio) {
      condominio = await Condominio.create({
        nombre: 'Condominio Residencial Mediterranée Aguasal',
        rif: 'J-40123456-0',
        direccion: 'Av. Costanera Sur, Sector Aguasal, Higuerote',
        moneda_base: 'USD',
        moneda_secundaria: 'VES',
        dia_corte: 1,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });
    }

    // 2. Roles base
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

    // 3. Usuarios base (seed)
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
        const hashedPassword = await bcrypt.hash(u.passwordPlain, 10);
        usuario = await Usuario.create({
          id_condominio: condominio._id,
          nombres: u.nombres,
          apellidos: u.apellidos,
          email: u.email,
          telefono: u.telefono,
          password: hashedPassword,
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

    // 4. Espacios base (según prototipo)
    const espaciosCount = await Espacio.countDocuments({ id_condominio: condominio._id });
    let espaciosCreados = [];
    if (espaciosCount === 0) {
      espaciosCreados = await Espacio.insertMany([
        {
          id_condominio: condominio._id,
          nombre: 'Piscina',
          subtitulo: 'Área recreativa',
          descripcion:
            'Piscina principal con vista al mar, zona de tumbonas y pérgola de descanso. Ideal para disfrutar en familia por bloques de horario.',
          imagen_url: '/images/toldosPiscina.jpeg',
          icono: 'pool',
          modalidad_reserva: 'POR_HORAS',
          hora_apertura: '08:00',
          hora_cierre: '20:00',
          capacidad_maxima: 25,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          id_condominio: condominio._id,
          nombre: 'Salón social',
          subtitulo: 'Eventos y reuniones',
          descripcion:
            'Amplio salón climatizado con mobiliario, terraza y área de cocina para celebraciones privadas y eventos del condominio.',
          imagen_url: '/images/bannerReservas.jpeg',
          icono: 'salon',
          modalidad_reserva: 'DIA_COMPLETO',
          hora_apertura: '09:00',
          hora_cierre: '23:00',
          capacidad_maxima: 60,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          id_condominio: condominio._id,
          nombre: 'Parrillera',
          subtitulo: 'Recreación al aire libre',
          descripcion:
            'Área de parrillera techada con mesón de piedra, lavaplatos y mesas exteriores para compartir al aire libre.',
          imagen_url: '/images/parrillera1.jpeg',
          icono: 'grill',
          modalidad_reserva: 'POR_HORAS',
          hora_apertura: '10:00',
          hora_cierre: '22:00',
          capacidad_maxima: 18,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
      ]);
    } else {
      await Espacio.updateMany(
        { id_condominio: condominio._id, nombre: /^piscina$/i, imagen_url: '/images/piscina.svg' },
        { $set: { imagen_url: '/images/toldosPiscina.jpeg' } }
      );
      await Espacio.updateMany(
        {
          id_condominio: condominio._id,
          nombre: /cancha.*ten/i,
          imagen_url: { $in: [null, '', '/images/piscina.svg', '/images/salon-social.svg', '/images/parrillera.svg'] },
        },
        { $set: { imagen_url: '/images/canchaTennis1.jpeg' } }
      );
      await Espacio.updateMany(
        {
          id_condominio: condominio._id,
          nombre: /sal[oó]n/i,
          imagen_url: { $in: [null, '', '/images/piscina.svg', '/images/salon-social.svg'] },
        },
        { $set: { imagen_url: '/images/bannerReservas.jpeg' } }
      );
      await Espacio.updateMany(
        {
          id_condominio: condominio._id,
          nombre: /parrillera/i,
          imagen_url: { $in: [null, '', '/images/piscina.svg', '/images/parrillera.svg'] },
        },
        { $set: { imagen_url: '/images/parrillera1.jpeg' } }
      );
      espaciosCreados = await Espacio.find({ id_condominio: condominio._id });
    }

    // 5. Reserva de ejemplo para que el calendario muestre actividad inicial
    const reservasCount = await Reservacion.countDocuments({ id_condominio: condominio._id });
    if (reservasCount === 0 && espaciosCreados.length > 0) {
      const salon = espaciosCreados.find((e) => e.nombre === 'Salón social') || espaciosCreados[0];
      const hoy = new Date();
      const yyyy = hoy.getFullYear();
      const mm = String(hoy.getMonth() + 1).padStart(2, '0');
      const dd = String(Math.min(hoy.getDate() + 2, 28)).padStart(2, '0');
      const fechaDemo = `${yyyy}-${mm}-${dd}`;

      await Reservacion.create({
        codigo_reserva: `RES-${yyyy}${mm}-0001`,
        id_condominio: condominio._id,
        id_espacio: salon._id,
        id_usuario: admin._id,
        fecha_reserva: fechaDemo,
        modalidad: salon.modalidad_reserva,
        hora_inicio: salon.modalidad_reserva === 'POR_HORAS' ? '14:00' : null,
        hora_fin: salon.modalidad_reserva === 'POR_HORAS' ? '17:00' : null,
        cantidad_invitados: 15,
        observaciones: 'Reunión de bienvenida residencial (Reserva inicial de ejemplo)',
        estatus: 'CONFIRMADA',
        creado_por: admin.email,
        actualizado_por: admin.email,
      });
    }

    // 6. Opciones de menú del Sidebar por rol
    const todosRoles = Object.values(rolesMap).map((r) => r._id);
    const adminRol = rolesMap['ADMINISTRADOR']?._id ? [rolesMap['ADMINISTRADOR']._id] : [];
    const adminCondoRol = rolesMap['ADMINISTRADOR_DE_CONDOMINIO']?._id
      ? [rolesMap['ADMINISTRADOR_DE_CONDOMINIO']._id]
      : [];
    const adminGroupRoles = [
      rolesMap['ADMINISTRADOR']?._id,
      rolesMap['ADMINISTRADOR_DE_CONDOMINIO']?._id,
    ].filter(Boolean);
    const propietarioRol = rolesMap['PROPIETARIO']?._id ? [rolesMap['PROPIETARIO']._id] : [];
    const adminControlRecibosRoles = [
      rolesMap['ADMINISTRADOR']?._id,
      rolesMap['ADMINISTRADOR_DE_CONDOMINIO']?._id,
    ].filter(Boolean);
    const entradaRoles = [
      rolesMap['VIGILANCIA']?._id,
      rolesMap['ADMINISTRADOR_DE_CONDOMINIO']?._id,
    ].filter(Boolean);
    const controlGroupRoles = [
      rolesMap['ADMINISTRADOR']?._id,
      rolesMap['ADMINISTRADOR_DE_CONDOMINIO']?._id,
      rolesMap['VIGILANCIA']?._id,
    ].filter(Boolean);

    const opcionesCount = await OpcionMenu.countDocuments();
    if (opcionesCount === 0) {
      await OpcionMenu.insertMany([
        {
          codigo: 'inicio',
          nombre: 'Inicio',
          ruta: '/dashboard',
          icono: 'home',
          orden: 1,
          coincidencia_ruta: 'EXACT',
          roles: todosRoles,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'recibos',
          nombre: 'Recibos',
          ruta: '/dashboard/recibos',
          icono: 'receipt',
          orden: 2,
          coincidencia_ruta: 'PREFIX',
          roles: propietarioRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'cartelera',
          nombre: 'Cartelera Digital',
          ruta: '/dashboard/administracion/cartelera',
          icono: 'campaign',
          id_padre: null,
          orden: 4,
          coincidencia_ruta: 'EXACT',
          roles: todosRoles,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'pase_digital',
          nombre: 'Solicitar pase digital',
          ruta: '/dashboard/pase-digital',
          icono: 'meeting_room',
          orden: 5,
          coincidencia_ruta: 'PREFIX',
          roles: propietarioRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
      ]);

      const grupoControl = await OpcionMenu.create({
        codigo: 'control',
        nombre: 'Control',
        ruta: '',
        icono: 'settings',
        orden: 3,
        coincidencia_ruta: 'PREFIX',
        roles: controlGroupRoles,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });

      await OpcionMenu.insertMany([
        {
          codigo: 'control_recibos',
          nombre: 'Control de recibos',
          ruta: '/dashboard/recibos/control',
          icono: 'receipt',
          id_padre: grupoControl._id,
          orden: 1,
          coincidencia_ruta: 'EXACT',
          roles: adminControlRecibosRoles,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'entrada',
          nombre: 'Accesos a la Residencias',
          ruta: '/dashboard/entrada',
          icono: 'meeting_room',
          id_padre: grupoControl._id,
          orden: 2,
          coincidencia_ruta: 'PREFIX',
          roles: entradaRoles,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
      ]);

      const grupoAdmonRecibos = await OpcionMenu.create({
        codigo: 'admon_recibos',
        nombre: 'Admon de Recibos',
        ruta: '',
        icono: 'receipt',
        orden: 4,
        coincidencia_ruta: 'PREFIX',
        roles: adminCondoRol,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });

      await OpcionMenu.insertMany([
        {
          codigo: 'config_recibos',
          nombre: 'Configuración de recibos',
          ruta: '/dashboard/recibos/configuracion',
          icono: 'settings',
          id_padre: grupoAdmonRecibos._id,
          orden: 1,
          coincidencia_ruta: 'EXACT',
          roles: adminCondoRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'categorias_conceptos',
          nombre: 'Categorías de conceptos',
          ruta: '/dashboard/recibos/categorias',
          icono: 'list_alt',
          id_padre: grupoAdmonRecibos._id,
          orden: 2,
          coincidencia_ruta: 'EXACT',
          roles: adminCondoRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
      ]);

      const grupoReservas = await OpcionMenu.create({
        codigo: 'reservaciones',
        nombre: 'Reservación de espacios',
        ruta: '',
        icono: 'event_available',
        orden: 6,
        coincidencia_ruta: 'PREFIX',
        roles: propietarioRol,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });

      await OpcionMenu.insertMany([
        {
          codigo: 'reservar',
          nombre: 'Reservar',
          ruta: '/dashboard/reservaciones/reservar',
          icono: 'calendar',
          id_padre: grupoReservas._id,
          orden: 1,
          coincidencia_ruta: 'EXACT',
          roles: propietarioRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'mis_reservas',
          nombre: 'Mis reservas',
          ruta: '/dashboard/reservaciones/mis-reservas',
          icono: 'list_alt',
          id_padre: grupoReservas._id,
          orden: 2,
          coincidencia_ruta: 'EXACT',
          roles: propietarioRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
      ]);

      const grupoAdmin = await OpcionMenu.create({
        codigo: 'administracion',
        nombre: 'Administración',
        ruta: '',
        icono: 'admin_panel',
        orden: 7,
        coincidencia_ruta: 'PREFIX',
        roles: adminGroupRoles,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });

      await OpcionMenu.insertMany([
        {
          codigo: 'usuarios',
          nombre: 'Usuarios',
          ruta: '/dashboard/usuarios',
          icono: 'people',
          id_padre: grupoAdmin._id,
          orden: 1,
          coincidencia_ruta: 'EXACT',
          roles: adminRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'roles',
          nombre: 'Roles',
          ruta: '/dashboard/roles',
          icono: 'security',
          id_padre: grupoAdmin._id,
          orden: 2,
          coincidencia_ruta: 'EXACT',
          roles: adminRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'informe',
          nombre: 'Informe del edificio',
          ruta: '/dashboard/administracion/informe',
          icono: 'assessment',
          id_padre: grupoAdmin._id,
          orden: 3,
          coincidencia_ruta: 'EXACT',
          roles: adminCondoRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'formas',
          nombre: 'Formas',
          ruta: '/dashboard/administracion/formas',
          icono: 'description',
          id_padre: grupoAdmin._id,
          orden: 5,
          coincidencia_ruta: 'EXACT',
          roles: adminCondoRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'encuestas',
          nombre: 'Encuestas',
          ruta: '/dashboard/administracion/encuestas',
          icono: 'poll',
          id_padre: grupoAdmin._id,
          orden: 6,
          coincidencia_ruta: 'EXACT',
          roles: adminCondoRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'soporte',
          nombre: 'Soporte',
          ruta: '/dashboard/administracion/soporte',
          icono: 'support_agent',
          id_padre: grupoAdmin._id,
          orden: 7,
          coincidencia_ruta: 'EXACT',
          roles: adminRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'areas_comunes',
          nombre: 'Administración de áreas comunes',
          ruta: '/dashboard/reservaciones/areas-comunes',
          icono: 'settings',
          id_padre: grupoAdmin._id,
          orden: 8,
          coincidencia_ruta: 'EXACT',
          roles: adminCondoRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
        {
          codigo: 'anuncios',
          nombre: 'Anuncios',
          ruta: '/dashboard/administracion/anuncios',
          icono: 'campaign',
          id_padre: grupoAdmin._id,
          orden: 9,
          coincidencia_ruta: 'EXACT',
          roles: adminCondoRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        },
      ]);
    }

    // Grupo Control con Control de recibos y Control de entrada anidados
    let grupoControlDoc = await OpcionMenu.findOne({ codigo: 'control' });
    if (!grupoControlDoc) {
      grupoControlDoc = await OpcionMenu.create({
        codigo: 'control',
        nombre: 'Control',
        ruta: '',
        icono: 'settings',
        id_padre: null,
        orden: 3,
        coincidencia_ruta: 'PREFIX',
        roles: controlGroupRoles,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });
    } else {
      await OpcionMenu.updateOne(
        { _id: grupoControlDoc._id },
        { $set: { nombre: 'Control', id_padre: null, orden: 3, roles: controlGroupRoles } }
      );
    }

    const existeControlRecibos = await OpcionMenu.exists({ codigo: 'control_recibos' });
    if (!existeControlRecibos) {
      await OpcionMenu.create({
        codigo: 'control_recibos',
        nombre: 'Control de recibos',
        ruta: '/dashboard/recibos/control',
        icono: 'receipt',
        id_padre: grupoControlDoc._id,
        orden: 1,
        coincidencia_ruta: 'EXACT',
        roles: adminControlRecibosRoles,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });
    } else {
      await OpcionMenu.updateOne(
        { codigo: 'control_recibos' },
        { $set: { id_padre: grupoControlDoc._id, orden: 1, roles: adminControlRecibosRoles } }
      );
    }

    // Grupo Admon de Recibos con Configuración de recibos y Categorías de conceptos
    let grupoAdmonRecibosDoc = await OpcionMenu.findOne({ codigo: 'admon_recibos' });
    if (!grupoAdmonRecibosDoc) {
      grupoAdmonRecibosDoc = await OpcionMenu.create({
        codigo: 'admon_recibos',
        nombre: 'Admon de Recibos',
        ruta: '',
        icono: 'receipt',
        id_padre: null,
        orden: 4,
        coincidencia_ruta: 'PREFIX',
        roles: adminCondoRol,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });
    } else {
      await OpcionMenu.updateOne(
        { _id: grupoAdmonRecibosDoc._id },
        { $set: { nombre: 'Admon de Recibos', id_padre: null, orden: 4, roles: adminCondoRol } }
      );
    }

    const existeConfigRecibos = await OpcionMenu.exists({ codigo: 'config_recibos' });
    if (!existeConfigRecibos) {
      await OpcionMenu.create({
        codigo: 'config_recibos',
        nombre: 'Configuración de recibos',
        ruta: '/dashboard/recibos/configuracion',
        icono: 'settings',
        id_padre: grupoAdmonRecibosDoc._id,
        orden: 1,
        coincidencia_ruta: 'EXACT',
        roles: adminCondoRol,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });
    } else {
      await OpcionMenu.updateOne(
        { codigo: 'config_recibos' },
        { $set: { id_padre: grupoAdmonRecibosDoc._id, orden: 1, roles: adminCondoRol } }
      );
    }

    const existeCategoriasConceptos = await OpcionMenu.exists({
      codigo: 'categorias_conceptos',
    });
    if (!existeCategoriasConceptos) {
      await OpcionMenu.create({
        codigo: 'categorias_conceptos',
        nombre: 'Categorías de conceptos',
        ruta: '/dashboard/recibos/categorias',
        icono: 'list_alt',
        id_padre: grupoAdmonRecibosDoc._id,
        orden: 2,
        coincidencia_ruta: 'EXACT',
        roles: adminCondoRol,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });
    } else {
      await OpcionMenu.updateOne(
        { codigo: 'categorias_conceptos' },
        { $set: { id_padre: grupoAdmonRecibosDoc._id, orden: 2, roles: adminCondoRol } }
      );
    }

    // Recibos, reservaciones, reservar y mis_reservas solo visibles para PROPIETARIO
    await OpcionMenu.updateOne({ codigo: 'recibos' }, { $set: { roles: propietarioRol } });
    await OpcionMenu.updateMany(
      { codigo: { $in: ['reservaciones', 'reservar', 'mis_reservas'] } },
      { $set: { roles: propietarioRol } }
    );
    const grupoAdminDoc = await OpcionMenu.findOne({ codigo: 'administracion' })
      .select('_id')
      .lean();
    if (grupoAdminDoc) {
      await OpcionMenu.updateOne(
        { codigo: 'areas_comunes' },
        { $set: { id_padre: grupoAdminDoc._id, orden: 8, roles: adminCondoRol } }
      );
      const existeAnuncios = await OpcionMenu.exists({ codigo: 'anuncios' });
      if (!existeAnuncios) {
        await OpcionMenu.create({
          codigo: 'anuncios',
          nombre: 'Anuncios',
          ruta: '/dashboard/administracion/anuncios',
          icono: 'campaign',
          id_padre: grupoAdminDoc._id,
          orden: 9,
          coincidencia_ruta: 'EXACT',
          roles: adminCondoRol,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        });
      } else {
        await OpcionMenu.updateOne(
          { codigo: 'anuncios' },
          { $set: { id_padre: grupoAdminDoc._id, orden: 9, roles: adminCondoRol } }
        );
      }
    }
    await OpcionMenu.updateMany(
      { codigo: { $in: ['usuarios', 'roles'] } },
      { $set: { roles: adminRol } }
    );
    await OpcionMenu.updateMany(
      { codigo: { $in: ['encuestas', 'formas', 'informe'] } },
      { $set: { roles: adminCondoRol } }
    );

    // Asegurar que Cartelera Digital esté a nivel superior y visible para todos los roles
    await OpcionMenu.updateOne(
      { codigo: 'cartelera' },
      { $set: { id_padre: null, orden: 4, roles: todosRoles } }
    );
    await OpcionMenu.updateOne(
      { codigo: 'entrada' },
      { $set: { id_padre: grupoControlDoc._id, orden: 2, roles: entradaRoles } }
    );
    const existePaseDigital = await OpcionMenu.exists({ codigo: 'pase_digital' });
    if (!existePaseDigital) {
      await OpcionMenu.create({
        codigo: 'pase_digital',
        nombre: 'Solicitar pase digital',
        ruta: '/dashboard/pase-digital',
        icono: 'meeting_room',
        id_padre: null,
        orden: 5,
        coincidencia_ruta: 'PREFIX',
        roles: propietarioRol,
        estatus: 'ACTIVO',
        creado_por: 'SEED',
        actualizado_por: 'SEED',
      });
    } else {
      await OpcionMenu.updateOne(
        { codigo: 'pase_digital' },
        { $set: { id_padre: null, orden: 5, roles: propietarioRol } }
      );
    }
    await OpcionMenu.updateOne({ codigo: 'reservaciones' }, { $set: { orden: 6 } });
    await OpcionMenu.updateOne(
      { codigo: 'administracion' },
      { $set: { orden: 7, roles: adminGroupRoles } }
    );

    // 7. Catálogos de Anuncios (TipoAnuncio y EstatusEvento)
    const tiposAnuncioSeed = ['COMUNICADOS', 'EVENTOS', 'JORNADAS'];
    for (const nombre of tiposAnuncioSeed) {
      const existe = await TipoAnuncio.exists({ nombre });
      if (!existe) {
        await TipoAnuncio.create({
          nombre,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        });
      }
    }

    const estatusEventosSeed = [
      'IMPORTANTE',
      'VIGENTE',
      'CONFIRMADO',
      'POR CONFIRMAR',
      'PROXIMO',
      'PROGRAMADA',
    ];
    for (const nombre of estatusEventosSeed) {
      const existe = await EstatusEvento.exists({ nombre });
      if (!existe) {
        await EstatusEvento.create({
          nombre,
          estatus: 'ACTIVO',
          creado_por: 'SEED',
          actualizado_por: 'SEED',
        });
      }
    }

    // Migrar conceptos existentes con tipo_concepto 'DEFECTO' a 'POR_DEFECTO'
    await ConceptosRecibo.updateMany(
      { tipo_concepto: 'DEFECTO' },
      { $set: { tipo_concepto: 'POR_DEFECTO' } }
    );

    return { condominio, admin, espaciosCount: espaciosCreados.length };
  })();

  try {
    return await seedPromise;
  } catch (err) {
    seedPromise = null;
    throw err;
  }
}
