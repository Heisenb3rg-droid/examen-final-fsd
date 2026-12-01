class Articulo {
    id;
    titulo;
    categoria;
    fecha;
    tiempoLectura;
    resumen;
    contenido;
    constructor(id, titulo, categoria, fecha, tiempoLectura, resumen, contenido) {
        this.id = id;
        this.titulo = titulo;
        this.categoria = categoria;
        this.fecha = fecha;
        this.tiempoLectura = tiempoLectura;
        this.resumen = resumen;
        this.contenido = contenido;
    }
}
let articulosEnMemoria = [];
async function cargarArticulosAsync() {
    const grilla = document.getElementById('grillaArticulos');
    if (!grilla)
        return;
    try {
        const desdeStorage = localStorage.getItem('posts_guardados');
        let datosCrudos;
        if (desdeStorage) {
            datosCrudos = JSON.parse(desdeStorage);
        }
        else {
            const res = await fetch('posts.json');
            datosCrudos = await res.json();
            localStorage.setItem('posts_guardados', JSON.stringify(datosCrudos));
        }
        articulosEnMemoria = datosCrudos.map(item => new Articulo(item.id, item.titulo, item.categoria, item.fecha, item.tiempoLectura, item.resumen, item.contenido));
        renderizarArticulos(articulosEnMemoria);
    }
    catch (error) {
        console.error('Error al cargar los artículos:', error);
    }
}
function renderizarArticulos(lista) {
    const grilla = document.getElementById('grillaArticulos');
    if (!grilla)
        return;
    grilla.innerHTML = '';
    if (lista.length === 0) {
        grilla.innerHTML = '<p>No hay artículos para mostrar.</p>';
        return;
    }
    lista.forEach(art => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.innerHTML = `
      <h3>${art.titulo}</h3>
      <p>Categoría: ${art.categoria}</p>
      <p>${art.fecha} · ${art.tiempoLectura}</p>
      <p>${art.resumen}</p>
    `;
        card.onclick = () => abrirLectura(art);
        grilla.appendChild(card);
    });
}
function abrirLectura(art) {
    const grilla = document.getElementById('grillaArticulos');
    const controles = document.querySelectorAll('.controles');
    const vistaLectura = document.getElementById('vistaLectura');
    const detalle = document.getElementById('detalleArticulo');
    controles.forEach(el => el.classList.add('oculto'));
    if (grilla)
        grilla.classList.add('oculto');
    if (vistaLectura)
        vistaLectura.classList.remove('oculto');
    if (detalle) {
        detalle.innerHTML = `
      <h2>${art.titulo}</h2>
      <p><strong>${art.categoria}</strong> | ${art.fecha} | ${art.tiempoLectura}</p>
      <p style="margin-top: 1rem;">${art.contenido}</p>
    `;
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
//# sourceMappingURL=main.js.map