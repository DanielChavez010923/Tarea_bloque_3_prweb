const express = require('express');
const app = express();
app.use(express.json());
// Servir archivos estáticos desde la carpeta 'public'
app.use(express.static('public'));

// Base de datos en memoria
let libros = [
    { id: 1, nombre: 'El Principito', anio: 1943 },
    { id: 2, nombre: 'Cien años de soledad', anio: 1967 },
    { id: 3, nombre: '1984', anio: 1949 },
    { id: 4, nombre: 'Don Quijote de la Mancha', anio: 1605 },
    { id: 5, nombre: 'Harry Potter y la piedra filosofal', anio: 1997 }
];

// 1. Listar todos los libros
app.get('/libros', (req, res) => {
    res.json({
        success: true,
        count: libros.length,
        data: libros
    });
});

// 2. Buscar libros por nombre
app.get('/libros/buscar', (req, res) => {
    const nombreBusqueda = req.query.nombre?.toLowerCase();

    if (!nombreBusqueda) {
        return res.status(400).json({
            success: false,
            message: 'Debes proporcionar un parámetro de búsqueda "nombre"'
        });
    }

    const librosEncontrados = libros.filter(libro =>
        libro.nombre.toLowerCase().includes(nombreBusqueda)
    );

    res.json({
        success: true,
        count: librosEncontrados.length,
        data: librosEncontrados
    });
});

// 3. Obtener libro por ID
app.get('/libros/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const libro = libros.find(libro => libro.id === id);

    if (!libro) {
        return res.status(404).json({
            success: false,
            message: `Libro con ID ${id} no encontrado`
        });
    }

    res.json({
        success: true,
        data: libro
    });
});

// 4. Crear nuevo libro
app.post('/libros', (req, res) => {
    const { nombre, anio } = req.body;

    if (!nombre || !anio) {
        return res.status(400).json({
            success: false,
            message: 'Debes proporcionar "nombre" y "anio" del libro'
        });
    }

    const nuevoLibro = {
        id: libros.length + 1,
        nombre: nombre,
        anio: anio
    };

    libros.push(nuevoLibro);

    res.status(201).json({
        success: true,
        message: 'Libro creado exitosamente',
        data: nuevoLibro
    });
});

// Iniciar servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});