class BibliotecaApp {
    constructor() {
        this.API_BASE = 'http://localhost:3000';
        this.libros = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.cargarTodosLosLibros();
    }

    bindEvents() {
        // Formulario de nuevo libro
        document.getElementById('libroForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.agregarLibro();
        });

        // Búsqueda
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.buscarLibros();
        });

        // Mostrar todos
        document.getElementById('showAllBtn').addEventListener('click', () => {
            this.cargarTodosLosLibros();
        });

        // Buscar al presionar Enter
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.buscarLibros();
            }
        });
    }

    async hacerPeticion(url, options = {}) {
        try {
            this.mostrarLoading(true);
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            const data = await response.json();
            return data;
        } catch (error) {
            this.mostrarMensaje('Error de conexión con el servidor', 'danger');
            console.error('Error:', error);
            return null;
        } finally {
            this.mostrarLoading(false);
        }
    }

    mostrarLoading(mostrar) {
        const loading = document.getElementById('loading');
        if (mostrar) {
            loading.classList.remove('d-none');
        } else {
            loading.classList.add('d-none');
        }
    }

    async cargarTodosLosLibros() {
        document.getElementById('searchInput').value = '';
        const data = await this.hacerPeticion(`${this.API_BASE}/libros`);

        if (data && data.success) {
            this.libros = data.data;
            this.mostrarLibros(this.libros);
            this.actualizarEstadisticas();
        }
    }

    async buscarLibros() {
        const query = document.getElementById('searchInput').value.trim();

        if (!query) {
            this.cargarTodosLosLibros();
            return;
        }

        const data = await this.hacerPeticion(
            `${this.API_BASE}/libros/buscar?nombre=${encodeURIComponent(query)}`
        );

        if (data && data.success) {
            this.mostrarLibros(data.data, `Resultados para "${query}"`);
        }
    }

    async agregarLibro() {
        const nombre = document.getElementById('nombre').value.trim();
        const anio = document.getElementById('anio').value.trim();

        if (!nombre || !anio) {
            this.mostrarMensaje('Por favor completa todos los campos', 'warning');
            return;
        }

        const data = await this.hacerPeticion(`${this.API_BASE}/libros`, {
            method: 'POST',
            body: JSON.stringify({ nombre, anio: parseInt(anio) })
        });

        if (data && data.success) {
            this.mostrarMensaje('¡Libro agregado exitosamente!', 'success');
            document.getElementById('libroForm').reset();
            this.cargarTodosLosLibros();
        } else {
            this.mostrarMensaje(data?.message || 'Error al agregar el libro', 'danger');
        }
    }

    mostrarLibros(libros, titulo = 'Todos los Libros') {
        const container = document.getElementById('resultsContainer');
        const contador = document.getElementById('contadorResultados');

        if (!libros || libros.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-book-x display-1 text-muted"></i>
                    <h5 class="mt-3 text-muted">No se encontraron libros</h5>
                    <p class="text-muted">Intenta con otros términos de búsqueda</p>
                </div>
            `;
            contador.textContent = '0 libros';
            return;
        }

        container.innerHTML = libros.map(libro => {
            const esClasico = libro.anio < 1900;
            const esModerno = libro.anio >= 2000;
            const claseLibro = esClasico ? 'libro-clasico' : (esModerno ? 'libro-moderno' : '');

            return `
                <div class="libro-card ${claseLibro} fade-in">
                    <div class="libro-header">
                        <div class="flex-grow-1">
                            <div class="libro-titulo">${this.escapeHtml(libro.nombre)}</div>
                            <div class="libro-anio">
                                <i class="bi bi-calendar3"></i> Publicado en ${libro.anio}
                                ${esClasico ? '<span class="badge bg-warning ms-2">Clásico</span>' : ''}
                                ${esModerno ? '<span class="badge bg-success ms-2">Moderno</span>' : ''}
                            </div>
                        </div>
                        <span class="libro-id">ID: ${libro.id}</span>
                    </div>
                </div>
            `;
        }).join('');

        contador.textContent = `${libros.length} ${libros.length === 1 ? 'libro' : 'libros'}`;
    }

    actualizarEstadisticas() {
        const totalLibros = this.libros.length;
        const librosModernos = this.libros.filter(libro => libro.anio >= 2000).length;
        const librosClasicos = this.libros.filter(libro => libro.anio < 1900).length;
        const añoActual = new Date().getFullYear();
        const librosEsteAnio = this.libros.filter(libro => libro.anio === añoActual).length;

        document.getElementById('totalLibros').textContent = totalLibros;
        document.getElementById('librosModernos').textContent = librosModernos;
        document.getElementById('librosClasicos').textContent = librosClasicos;
        document.getElementById('librosEsteAnio').textContent = librosEsteAnio;
    }

    mostrarMensaje(mensaje, tipo = 'success') {
        // Crear alerta de Bootstrap
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${tipo} alert-dismissible fade show fade-in`;
        alertDiv.innerHTML = `
            <i class="bi bi-${this.getIconoPorTipo(tipo)}"></i> ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        // Insertar al inicio del container
        const container = document.querySelector('.container');
        container.insertBefore(alertDiv, container.firstChild);

        // Auto-remover después de 5 segundos
        setTimeout(() => {
            if (alertDiv.parentElement) {
                alertDiv.remove();
            }
        }, 5000);
    }

    getIconoPorTipo(tipo) {
        const iconos = {
            'success': 'check-circle-fill',
            'danger': 'exclamation-triangle-fill',
            'warning': 'exclamation-triangle-fill',
            'info': 'info-circle-fill'
        };
        return iconos[tipo] || 'info-circle-fill';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new BibliotecaApp();
});