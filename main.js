class Articulo {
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
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }
            datosCrudos = await res.json();
            localStorage.setItem('posts_guardados', JSON.stringify(datosCrudos));
        }
        articulosEnMemoria = datosCrudos.map(item => new Articulo(item.id, item.titulo, item.categoria, item.fecha, item.tiempoLectura, item.resumen, item.contenido));
        renderizarArticulos(articulosEnMemoria);
    }
    catch (error) {
        console.error('Error al cargar los artículos:', error);
        grilla.innerHTML = '<p>No se pudieron cargar los artículos.</p>';
    }
}
function aplicarFiltros() {
    const inputBuscador = document.getElementById('buscadorArticulos');
    const selectCategoria = document.getElementById('filtroCategoria');
    const texto = inputBuscador ? inputBuscador.value.trim().toLowerCase() : '';
    const categoria = selectCategoria ? selectCategoria.value : '';
    const filtrados = articulosEnMemoria.filter(art => {
        const coincideTitulo = art.titulo.toLowerCase().includes(texto);
        const coincideCategoria = categoria === '' || art.categoria === categoria;
        return coincideTitulo && coincideCategoria;
    });
    renderizarArticulos(filtrados);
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
function cerrarLectura() {
    const grilla = document.getElementById('grillaArticulos');
    const controles = document.querySelectorAll('.controles');
    const vistaLectura = document.getElementById('vistaLectura');
    controles.forEach(el => el.classList.remove('oculto'));
    if (grilla)
        grilla.classList.remove('oculto');
    if (vistaLectura)
        vistaLectura.classList.add('oculto');
}
const USUARIOS_RESPALDO = [
    {
        id: 'usr-01',
        nombre: 'Franco Admin',
        rol: 'Administrador',
        isAdmin: true,
        likedPostIDs: ['post-01']
    },
    {
        id: 'usr-02',
        nombre: 'Lucía Lectora',
        rol: 'Editora / Lectora',
        isAdmin: false,
        likedPostIDs: []
    }
];
let usuariosEnMemoria = [];
let usuarioActivo = null;
let historialRequests = [];
function registrarRequest(action, allowed, payload) {
    const nuevoRequest = {
        id: `req-${Date.now()}`,
        action,
        userId: usuarioActivo ? usuarioActivo.id : 'sin-usuario',
        userName: usuarioActivo ? usuarioActivo.nombre : 'Anónimo',
        isAdmin: usuarioActivo ? usuarioActivo.isAdmin : false,
        allowed,
        timestamp: new Date().toISOString(),
        payload
    };
    historialRequests.unshift(nuevoRequest);
    console.log('[REQUEST]', nuevoRequest);
    const salida = document.getElementById('salidaRequest');
    if (salida) {
        salida.textContent = JSON.stringify(historialRequests.slice(0, 8), null, 2);
    }
}
function actualizarPermisosUI() {
    const estado = document.getElementById('estadoPermisos');
    const panelCrud = document.getElementById('panelCrud');
    if (!usuarioActivo)
        return;
    if (estado) {
        estado.textContent = usuarioActivo.isAdmin
            ? `Usuario: ${usuarioActivo.nombre} (${usuarioActivo.rol}) — Permisos ADMIN activos.`
            : `Usuario: ${usuarioActivo.nombre} (${usuarioActivo.rol}) — Solo lectura/consulta (sin permisos ADMIN).`;
    }
    if (panelCrud) {
        if (usuarioActivo.isAdmin) {
            panelCrud.classList.remove('oculto');
        }
        else {
            panelCrud.classList.add('oculto');
        }
    }
}
async function inicializarDashboardAsync() {
    const selector = document.getElementById('selectorUsuario');
    if (!selector)
        return;
    try {
        const desdeStorage = localStorage.getItem('usuarios_guardados');
        if (desdeStorage) {
            usuariosEnMemoria = JSON.parse(desdeStorage);
        }
        else {
            const res = await fetch('usuarios.json');
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }
            usuariosEnMemoria = await res.json();
            localStorage.setItem('usuarios_guardados', JSON.stringify(usuariosEnMemoria));
        }
    }
    catch (error) {
        console.warn('Fallo al cargar usuarios.json, usando respaldo local:', error);
        usuariosEnMemoria = USUARIOS_RESPALDO;
    }
    selector.innerHTML = '';
    usuariosEnMemoria.forEach(usr => {
        const option = document.createElement('option');
        option.value = usr.id;
        option.textContent = `${usr.nombre} (${usr.isAdmin ? 'Admin' : 'No Admin'})`;
        selector.appendChild(option);
    });
    usuarioActivo = usuariosEnMemoria[0] || null;
    selector.value = usuarioActivo ? usuarioActivo.id : '';
    actualizarPermisosUI();
    registrarRequest('SELECT_USER_INIT', Boolean(usuarioActivo?.isAdmin), {
        selectedUserId: usuarioActivo?.id ?? null
    });
    selector.addEventListener('change', () => {
        const encontrado = usuariosEnMemoria.find(u => u.id === selector.value) || null;
        usuarioActivo = encontrado;
        actualizarPermisosUI();
        registrarRequest('SWITCH_USER', Boolean(usuarioActivo?.isAdmin), {
            selectedUserId: usuarioActivo?.id ?? null
        });
    });
}
document.addEventListener('DOMContentLoaded', () => {
    cargarArticulosAsync();
    inicializarDashboardAsync();
    const inputBuscador = document.getElementById('buscadorArticulos');
    const selectCategoria = document.getElementById('filtroCategoria');
    const btnVolver = document.getElementById('btnVolverArticulos');
    if (inputBuscador)
        inputBuscador.addEventListener('input', aplicarFiltros);
    if (selectCategoria)
        selectCategoria.addEventListener('change', aplicarFiltros);
    if (btnVolver)
        btnVolver.addEventListener('click', cerrarLectura);
});
//En caso de querer reescribir el posts.json, escribí lo siguiente en el console.log: localStorage.removeItem('posts_guardados'); location.reload();

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
//# sourceMappingURL=main.js.map