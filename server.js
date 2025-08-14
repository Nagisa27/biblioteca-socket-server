const net = require('net');
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, 'usuarios.json');
const BOOKS_PATH = path.join(__dirname, 'libros.json');
const RESERVAS_PATH = path.join(__dirname, 'reservas.json');
const CARRERAS_PATH = path.join(__dirname, 'carreras.json');

if (!fs.existsSync(DATA_PATH)) fs.writeFileSync(DATA_PATH, '[]');
if (!fs.existsSync(BOOKS_PATH)) fs.writeFileSync(BOOKS_PATH, '[]');
if (!fs.existsSync(RESERVAS_PATH)) fs.writeFileSync(RESERVAS_PATH, '[]');
if (!fs.existsSync(CARRERAS_PATH)) fs.writeFileSync(CARRERAS_PATH, '[]');

const server = net.createServer((socket) => {
  console.log('Cliente conectado');

  socket.on('data', (data) => {
    try {
      const message = JSON.parse(data.toString());
      const users = JSON.parse(fs.readFileSync(DATA_PATH));
      const books = JSON.parse(fs.readFileSync(BOOKS_PATH));
      const reservas = JSON.parse(fs.readFileSync(RESERVAS_PATH));
      const carreras = JSON.parse(fs.readFileSync(CARRERAS_PATH));

      // ------------- CARRERAS ----------------

      if (message.type === 'add_carrera') {
        const nuevaCarrera = {
          id: Date.now(),
          nombre: message.nombre
        };
        carreras.push(nuevaCarrera);
        fs.writeFileSync(CARRERAS_PATH, JSON.stringify(carreras, null, 2));
        socket.write('CARRERA_AGREGADA');
      }
      else if (message.type === 'get_carreras') {
        socket.write(JSON.stringify(carreras));
      }
      else if (message.type === 'edit_carrera') {
        const index = carreras.findIndex(c => c.id === message.id);
        if (index !== -1) {
          carreras[index].nombre = message.nombre;
          fs.writeFileSync(CARRERAS_PATH, JSON.stringify(carreras, null, 2));
          socket.write('CARRERA_EDITADA');
        } else {
          socket.write('CARRERA_NO_ENCONTRADA');
        }
      }
      else if (message.type === 'delete_carrera') {
        const index = carreras.findIndex(c => c.id === message.id);
        if (index !== -1) {
          carreras.splice(index, 1);
          fs.writeFileSync(CARRERAS_PATH, JSON.stringify(carreras, null, 2));
          socket.write('CARRERA_ELIMINADA');
        } else {
          socket.write('CARRERA_NO_ENCONTRADA');
        }
      }

      // ------------- USUARIOS ----------------

      else if (message.type === 'register') {
        const exists = users.find(u => u.email === message.email);
        if (exists) {
          socket.write('EMAIL_EXISTS');
        } else {
          const newUser = {
            name: message.name,
            lastName: message.lastName,
            email: message.email,
            password: message.password,
            image: null
          };
          users.push(newUser);
          fs.writeFileSync(DATA_PATH, JSON.stringify(users, null, 2));
          socket.write('REGISTER_SUCCESS');
        }
      }

      else if (message.type === 'login') {
        const user = users.find(u => u.email === message.email && u.password === message.password);
        if (user) {
          socket.write(JSON.stringify({
            status: 'SUCCESS',
            name: user.name,
            lastName: user.lastName,
            email: user.email
          }));
        } else {
          socket.write('FAIL');
        }
      }

      else if (message.type === 'get_profile') {
        const user = users.find(u => u.email === message.email);
        if (user) {
          socket.write(JSON.stringify(user));
        } else {
          socket.write('USER_NOT_FOUND');
        }
      }

      else if (message.type === 'update_profile') {
        const index = users.findIndex(u => u.email === message.email);
        if (index !== -1) {
          users[index].name = message.name;
          users[index].lastName = message.lastName;
          users[index].password = message.password;
          users[index].image = message.image;
          fs.writeFileSync(DATA_PATH, JSON.stringify(users, null, 2));
          socket.write('PROFILE_UPDATED');
        } else {
          socket.write('USER_NOT_FOUND');
        }
      }

      // ------------- LIBROS -------------------

      else if (message.type === 'add_book') {
        const newBook = {
          id: Date.now(),
          carrera: message.carrera,
          titulo: message.titulo,
          autor: message.autor,
          editorial: message.editorial,
          descripcion: message.descripcion,
          paginas: message.paginas,
          dimensiones: {
            alto_cm: message.dimensiones?.alto_cm,
            largo_cm: message.dimensiones?.largo_cm,
            ancho_cm: message.dimensiones?.ancho_cm
          },
          idioma: message.idioma,
          anio_publicacion: message.anio_publicacion,
          anio_adquisicion: message.anio_adquisicion,
          fecha_registro: message.fecha_registro,
          ubicacion: message.ubicacion,
          imagenUrl: message.imagenUrl,
          signatura: message.signatura
        };

        books.push(newBook);
        fs.writeFileSync(BOOKS_PATH, JSON.stringify(books, null, 2));
        socket.write('BOOK_ADDED');
      }

      else if (message.type === 'get_books') {
        socket.write(JSON.stringify(books));
      }

      else if (message.type === 'edit_book') {
        const index = books.findIndex(b => b.id === message.id);
        if (index !== -1) {
          books[index] = {
            id: message.id,
            carrera: message.carrera,
            titulo: message.titulo,
            autor: message.autor,
            editorial: message.editorial,
            descripcion: message.descripcion,
            paginas: message.paginas,
            dimensiones: {
              alto_cm: message.dimensiones?.alto_cm,
              largo_cm: message.dimensiones?.largo_cm,
              ancho_cm: message.dimensiones?.ancho_cm
            },
            idioma: message.idioma,
            anio_publicacion: message.anio_publicacion,
            anio_adquisicion: message.anio_adquisicion,
            fecha_registro: message.fecha_registro,
            ubicacion: message.ubicacion,
            imagenUrl: message.imagenUrl,
            signatura: message.signatura
          };
          fs.writeFileSync(BOOKS_PATH, JSON.stringify(books, null, 2));
          socket.write('BOOK_EDITED');
        } else {
          socket.write('BOOK_NOT_FOUND');
        }
      }

      else if (message.type === 'delete_book') {
        const index = books.findIndex(b => b.id === message.id);
        if (index !== -1) {
          books.splice(index, 1);
          fs.writeFileSync(BOOKS_PATH, JSON.stringify(books, null, 2));
          socket.write('BOOK_DELETED');
        } else {
          socket.write('BOOK_NOT_FOUND');
        }
      }

      // ------------- RESERVAS ------------------

      else if (message.type === 'reservar') {
        if (
          !Array.isArray(message.fechas) ||
          !message.horaRecogida ||
          !message.horaEntrega
        ) {
          socket.write('FORMATO_INVALIDO');
          return;
        }

        const reservasExistentes = reservas.filter(r => r.libro.id === message.libro.id);
        const fechaOcupada = message.fechas.find(fecha =>
          reservasExistentes.some(
            r =>
              r.fecha === fecha &&
              r.horaRecogida === message.horaRecogida
          )
        );

        if (fechaOcupada) {
          socket.write('FECHA_OCUPADA');
        } else {
          for (const fecha of message.fechas) {
            const nuevaReserva = {
              libro: message.libro,
              usuario: message.usuario,
              fecha: fecha,
              horaRecogida: message.horaRecogida,
              horaEntrega: message.horaEntrega,
              entregado: false
            };
            reservas.push(nuevaReserva);
          }
          fs.writeFileSync(RESERVAS_PATH, JSON.stringify(reservas, null, 2));
          socket.write('RESERVA_OK');
        }
      }

      else if (message.type === 'get_reservas') {
        const userReservas = reservas.filter(r => r.usuario === message.usuario);
        socket.write(JSON.stringify(userReservas));
      }

      else if (message.type === 'get_todas_reservas') {
        socket.write(JSON.stringify(reservas));
      }

      else if (message.type === 'marcar_entregado') {
        const index = reservas.findIndex(
          r =>
            r.usuario === message.usuario &&
            r.libro.id === message.libroId &&
            r.fecha === message.fecha &&
            r.horaRecogida === message.horaRecogida
        );
        if (index !== -1) {
          reservas[index].entregado = true;
          fs.writeFileSync(RESERVAS_PATH, JSON.stringify(reservas, null, 2));
          socket.write('ENTREGADO_OK');
        } else {
          socket.write('RESERVA_NO_ENCONTRADA');
        }
      }

      else if (message.type === 'horarios_ocupados') {
        const horarios = reservas
          .filter(
            r =>
              r.libro.id === message.libroId && r.fecha === message.fecha
          )
          .map(r => r.horaRecogida);
        socket.write(JSON.stringify(horarios));
      }

      else {
        socket.write('UNKNOWN_COMMAND');
      }
    } catch (err) {
      console.error('Error:', err);
      socket.write('ERROR');
    }
  });

  socket.on('end', () => console.log('Cliente desconectado'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor activo en el puerto ${PORT}`);
});
