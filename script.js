// Load and display watches from JSON
document.addEventListener('DOMContentLoaded', () => {
    cargarRelojes();
    configurarBuscador();
    configurarToggleFiltros();
    configurarModal();
});

let todosLosRelojes = [];
let filtrosActivos = {
    marcas: [],
    animes: [],
    yearMin: null,
    yearMax: null
};

async function cargarRelojes() {
    try {
        const response = await fetch('watches.json');
        const relojes = await response.json();
        todosLosRelojes = relojes;
        generarFiltros(relojes);
        mostrarRelojes(relojes);
    } catch (error) {
        console.error('Error al cargar los relojes:', error);
        document.getElementById('lista-relojes').innerHTML = '<p class="error">Error al cargar el archivo de relojes.</p>';
    }
}

function generarFiltros(relojes) {
    // Obtener marcas únicas
    const marcasUnicas = [...new Set(relojes.map(r => r.marca))].sort();
    const containerMarcas = document.getElementById('filter-marcas');
    containerMarcas.innerHTML = marcasUnicas.map(marca => `
        <button class="filter-btn" data-type="marca" data-value="${marca}">${marca}</button>
    `).join('');

    // Obtener animes únicos
    const animesUnicos = [...new Set(relojes.map(r => r.anime))].sort();
    const containerAnimes = document.getElementById('filter-animes');
    containerAnimes.innerHTML = animesUnicos.map(anime => `
        <button class="filter-btn" data-type="anime" data-value="${anime}">${anime}</button>
    `).join('');

    // Llenar categorías
    generarCategorias(marcasUnicas, animesUnicos);

    // Agregar event listeners a los botones de filtro
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', manejarFiltro);
    });

    // Event listener para limpiar filtros
    document.getElementById('reset-filters').addEventListener('click', limpiarFiltros);

    // Event listeners para los filtros de año
    document.getElementById('year-min').addEventListener('input', aplicarFiltros);
    document.getElementById('year-max').addEventListener('input', aplicarFiltros);
}

function generarCategorias(marcas, animes) {
    // Llenar sección de categorías
    const animesList = document.getElementById('animes-list');
    animesList.innerHTML = animes.map(anime => `
        <a href="#" data-filter="anime" data-value="${anime}">${anime}</a>
    `).join('');

    const brandsList = document.getElementById('brands-list');
    brandsList.innerHTML = marcas.map(marca => `
        <a href="#" data-filter="marca" data-value="${marca}">${marca}</a>
    `).join('');

    // Agregar listeners a las categorías
    document.querySelectorAll('[data-filter]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tipo = e.target.dataset.filter;
            const valor = e.target.dataset.value;
            
            if (tipo === 'marca') {
                filtrosActivos.marcas = [valor];
            } else if (tipo === 'anime') {
                filtrosActivos.animes = [valor];
            }
            
            actualizarBotonesActivos();
            aplicarFiltros();
        });
    });
}

function actualizarBotonesActivos() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        const tipo = btn.dataset.type;
        const valor = btn.dataset.value;
        
        if ((tipo === 'marca' && filtrosActivos.marcas.includes(valor)) ||
            (tipo === 'anime' && filtrosActivos.animes.includes(valor))) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function mostrarRelojes(relojes) {
    const galeria = document.getElementById('lista-relojes');
    
    if (relojes.length === 0) {
        galeria.innerHTML = '<p class="no-results">No se encontraron relojes.</p>';
        return;
    }

    galeria.innerHTML = relojes.map((reloj, index) => `
        <div class="watch-card" data-index="${index}">
            <div class="watch-image">
                <img src="anime_watches_archive_logo.png" alt="${reloj.anime} - ${reloj.marca}">
            </div>
            <div class="watch-info">
                <h3>${reloj.marca} ${reloj.modelo}</h3>
                <p class="collection-tag">${reloj.collection}</p>
                <p class="anime-tag">Anime: ${reloj.anime}</p>
                <p class="badge">${reloj.edicion}</p>
                <p><strong>Año:</strong> ${reloj.año}</p>
                <p><small>${reloj.detalles}</small></p>
            </div>
        </div>
    `).join('');

    // Agregar event listeners a las tarjetas
    document.querySelectorAll('.watch-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const index = card.dataset.index;
            mostrarDetallesReloj(relojes[index]);
        });
    });
}

function configurarBuscador() {
    const buscador = document.getElementById('buscador');
    buscador.addEventListener('input', aplicarFiltros);
}

function configurarToggleFiltros() {
    const toggleBtn = document.getElementById('toggle-filters');
    const filtersSection = document.getElementById('filters');
    
    toggleBtn.addEventListener('click', () => {
        filtersSection.classList.toggle('show');
        toggleBtn.classList.toggle('active');
    });
}

function mostrarDetallesReloj(reloj) {
    // Llenar los detalles del modal
    document.getElementById('modal-watch-image').src = 'anime_watches_archive_logo.png';
    document.getElementById('modal-watch-title').textContent = `${reloj.marca} ${reloj.modelo}`;
    document.getElementById('modal-collection').textContent = reloj.collection;
    document.getElementById('modal-anime').textContent = reloj.anime;
    document.getElementById('modal-brand').textContent = reloj.marca;
    document.getElementById('modal-model').textContent = reloj.modelo;
    document.getElementById('modal-edition').textContent = reloj.edicion;
    document.getElementById('modal-year').textContent = reloj.año;
    document.getElementById('modal-details').textContent = reloj.detalles;
    
    // Mostrar el modal
    document.getElementById('watch-modal').style.display = 'block';
}

function cerrarModal() {
    document.getElementById('watch-modal').style.display = 'none';
}

function configurarModal() {
    const modal = document.getElementById('watch-modal');
    const closeBtn = document.querySelector('.close');
    
    closeBtn.addEventListener('click', cerrarModal);
    
    // Cerrar al hacer click fuera del modal
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            cerrarModal();
        }
    });
}

function manejarFiltro(e) {
    const tipo = e.target.dataset.type;
    const valor = e.target.dataset.value;
    
    // Toggle del filtro
    if (tipo === 'marca') {
        const index = filtrosActivos.marcas.indexOf(valor);
        if (index > -1) {
            filtrosActivos.marcas.splice(index, 1);
        } else {
            filtrosActivos.marcas.push(valor);
        }
    } else if (tipo === 'anime') {
        const index = filtrosActivos.animes.indexOf(valor);
        if (index > -1) {
            filtrosActivos.animes.splice(index, 1);
        } else {
            filtrosActivos.animes.push(valor);
        }
    }
    
    // Actualizar apariencia del botón
    e.target.classList.toggle('active');
    
    // Aplicar filtros
    aplicarFiltros();
}

function limpiarFiltros() {
    filtrosActivos.marcas = [];
    filtrosActivos.animes = [];
    filtrosActivos.yearMin = null;
    filtrosActivos.yearMax = null;
    document.getElementById('buscador').value = '';
    document.getElementById('year-min').value = '';
    document.getElementById('year-max').value = '';
    
    // Remover clase active de todos los botones
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    mostrarRelojes(todosLosRelojes);
}

function aplicarFiltros() {
    const termino = document.getElementById('buscador').value.toLowerCase();
    const yearMin = document.getElementById('year-min').value ? parseInt(document.getElementById('year-min').value) : null;
    const yearMax = document.getElementById('year-max').value ? parseInt(document.getElementById('year-max').value) : null;
    
    // Guardar los valores en el objeto de filtros activos
    filtrosActivos.yearMin = yearMin;
    filtrosActivos.yearMax = yearMax;
    
    let relojesFiltrados = todosLosRelojes.filter(reloj => {
        // Filtro de búsqueda
        const coincideBusqueda = !termino || 
            reloj.anime.toLowerCase().includes(termino) ||
            reloj.marca.toLowerCase().includes(termino) ||
            reloj.modelo.toLowerCase().includes(termino) ||
            reloj.edicion.toLowerCase().includes(termino);
        
        // Filtro de marcas
        const coincideMarca = filtrosActivos.marcas.length === 0 || 
            filtrosActivos.marcas.includes(reloj.marca);
        
        // Filtro de animes
        const coincideAnime = filtrosActivos.animes.length === 0 || 
            filtrosActivos.animes.includes(reloj.anime);
        
        // Filtro de año
        const coincideAño = 
            (!yearMin || reloj.año >= yearMin) &&
            (!yearMax || reloj.año <= yearMax);
        
        return coincideBusqueda && coincideMarca && coincideAnime && coincideAño;
    });
    
    mostrarRelojes(relojesFiltrados);
}
