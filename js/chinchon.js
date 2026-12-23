
let jugadores = [
    { id: 1, nombre: "Jugador 1", puntaje: 0, chinchon: false },
    { id: 2, nombre: "Jugador 2", puntaje: 0, chinchon: false }
];

let siguienteId = 3;
let partidaFinalizadaPorChinchon = false;

const listaJugadores = document.getElementById("lista-jugadores");
const botonAgregar = document.getElementById("agregar-jugador");
const botonRegistrar = document.getElementById("registrar-mano");
const botonReiniciar = document.getElementById("reiniciar");

// Obtener el estado de un jugador
function obtenerEstado(jugador) {

    if (jugador.chinchon || jugador.puntaje <= -100) {
        return "ganador";
    }

    if (jugador.puntaje >= 100) {
        return "perdedor";
    }

    return "";
}

// Comprobar si un jugador ya terminó
function jugadorFinalizado(jugador) {
    return obtenerEstado(jugador) !== "";
}

// Mostrar las columnas de los jugadores
function mostrarJugadores() {

    listaJugadores.innerHTML = "";

    jugadores.forEach(jugador => {

        const tarjeta = document.createElement("article");
        tarjeta.classList.add("jugador");

        const nombre = document.createElement("input");
        nombre.type = "text";
        nombre.classList.add("nombre-jugador");
        nombre.value = jugador.nombre;
        nombre.maxLength = 20;

        nombre.addEventListener("input", () => {
            jugador.nombre = nombre.value;
            actualizarResultado();
        });

        const etiquetaPuntaje = document.createElement("span");
        etiquetaPuntaje.classList.add("etiqueta-puntaje");
        etiquetaPuntaje.textContent = "Puntaje acumulado";

        const puntaje = document.createElement("span");
        puntaje.classList.add("puntaje-acumulado");
        puntaje.textContent = jugador.puntaje;

        const estado = obtenerEstado(jugador);

        if (jugador.puntaje < 0) {
            puntaje.classList.add("negativo");
        }

        if (estado === "perdedor") {
            puntaje.classList.add("perdedor");
        }

        if (estado === "ganador") {
            puntaje.classList.add("ganador");
        }

        const separador = document.createElement("div");
        separador.classList.add("separador");

        const etiquetaMano = document.createElement("label");
        etiquetaMano.classList.add("etiqueta-nueva-mano");
        etiquetaMano.textContent = "Puntos de esta partida";

        const puntosMano = document.createElement("input");
        puntosMano.type = "number";
        puntosMano.step = "1";
        puntosMano.classList.add("puntos-mano");
        puntosMano.dataset.jugador = jugador.id;
        puntosMano.placeholder = "Ej: 10 o -10";

        // No seguir modificando el puntaje de quien ya ganó o perdió
		puntosMano.disabled = jugadorFinalizado(jugador) || partidaFinalizadaPorChinchon;

        etiquetaMano.appendChild(puntosMano);

        const botonChinchon = document.createElement("button");
        botonChinchon.classList.add("boton-chinchon");
        botonChinchon.textContent = "¡Hice Chinchón!";
        botonChinchon.disabled = jugadorFinalizado(jugador) || partidaFinalizadaPorChinchon;

        botonChinchon.addEventListener("click", () => {
            registrarChinchon(jugador.id);
        });

        const estadoTexto = document.createElement("span");
        estadoTexto.classList.add("estado-jugador");

        if (estado === "ganador") {
            estadoTexto.textContent = jugador.chinchon
                ? "¡Ganó por Chinchón!"
                : "¡Ganó!";
            estadoTexto.classList.add("ganador");
        }

        if (estado === "perdedor") {
            estadoTexto.textContent = "Perdió";
            estadoTexto.classList.add("perdedor");
        }

        const eliminar = document.createElement("button");
        eliminar.classList.add("boton-eliminar");
        eliminar.textContent = "Eliminar jugador";

       eliminar.disabled = jugadores.length <= 2 || partidaFinalizadaPorChinchon;

        eliminar.addEventListener("click", () => {
            eliminarJugador(jugador.id);
        });

        tarjeta.append(
            nombre,
            etiquetaPuntaje,
            puntaje,
            separador,
            etiquetaMano,
            botonChinchon,
            estadoTexto,
            eliminar
        );

        listaJugadores.appendChild(tarjeta);
    });
}

// Agregar jugador
function agregarJugador() {

    const nuevoJugador = {
        id: siguienteId,
        nombre: "Jugador " + siguienteId,
        puntaje: 0,
        chinchon: false
    };

    siguienteId++;

    jugadores.push(nuevoJugador);

    mostrarJugadores();
}

// Eliminar jugador
function eliminarJugador(id) {

    if (jugadores.length <= 2) return;

    jugadores = jugadores.filter(jugador => jugador.id !== id);

    mostrarJugadores();
    actualizarResultado();
}

// Registrar puntos de una mano
function registrarMano() {

	if (partidaFinalizadaPorChinchon) return;
	
    const entradas = document.querySelectorAll(".puntos-mano");

    const nuevosPuntajes = [];

    for (const entrada of entradas) {

        const jugador = jugadores.find(j =>
            j.id === Number(entrada.dataset.jugador)
        );

        // Los jugadores que ya terminaron no necesitan ingresar puntos
        if (jugadorFinalizado(jugador)) continue;

        if (entrada.value.trim() === "") {
            alert("Ingresá los puntos de todos los jugadores que siguen jugando.");
            entrada.focus();
            return;
        }

        const puntos = Number(entrada.value);

        if (!Number.isInteger(puntos)) {
            alert("Los puntos deben ser números enteros.");
            entrada.focus();
            return;
        }

        nuevosPuntajes.push({
            id: jugador.id,
            puntos: puntos
        });
    }

    nuevosPuntajes.forEach(resultado => {

        const jugador = jugadores.find(j =>
            j.id === resultado.id
        );

        jugador.puntaje += resultado.puntos;
    });

    mostrarJugadores();
    actualizarResultado();
}

// Registrar victoria por Chinchón
function registrarChinchon(id) {

    const jugador = jugadores.find(j =>
        j.id === id
    );

    if (!jugador || jugadorFinalizado(jugador)) return;

    jugador.chinchon = true;
    partidaFinalizadaPorChinchon = true;

    mostrarJugadores();
    actualizarResultado();
}

// Mostrar los resultados de la partida
function actualizarResultado() {

    const resultado = document.getElementById("resultado");
    const etiqueta = document.getElementById("resultado-etiqueta");
    const mensaje = document.getElementById("mensaje-resultado");
    const detalle = document.getElementById("detalle-resultado");

    const ganadores = jugadores.filter(jugador =>
        obtenerEstado(jugador) === "ganador"
    );

    const perdedores = jugadores.filter(jugador =>
        obtenerEstado(jugador) === "perdedor"
    );

    if (ganadores.length > 0 || perdedores.length > 0) {

        resultado.classList.remove("oculto");

        etiqueta.textContent = "RESULTADOS DE LA PARTIDA";

        mensaje.textContent = ganadores.length > 0
            ? "¡Tenemos " + ganadores.length + " ganador!"
            : "¡Hay jugadores que perdieron!";

        const detalles = [];

        if (ganadores.length > 0) {
            detalles.push(
                "Ganadores: " +
                ganadores.map(j => j.nombre).join(", ")
            );
        }

        if (perdedores.length > 0) {
            detalles.push(
                "Perdedores: " +
                perdedores.map(j => j.nombre).join(", ")
            );
        }

        detalle.textContent = detalles.join(" | ");

    } else {

        resultado.classList.add("oculto");
    }
    if (partidaFinalizadaPorChinchon) {

    const ganador = jugadores.find(j => j.chinchon);

    resultado.classList.remove("oculto");

    etiqueta.textContent = "PARTIDA FINALIZADA";
    mensaje.textContent = "¡" + ganador.nombre + " ganó por Chinchón!";
    detalle.textContent = "La partida terminó. No se pueden registrar más puntos.";

    return;
}
}

// Reiniciar partida
function reiniciarPartida() {

    if (confirm("¿Querés comenzar una nueva partida?")) {

        partidaFinalizadaPorChinchon = false;

        jugadores.forEach(jugador => {
            jugador.puntaje = 0;
            jugador.chinchon = false;
        });

        mostrarJugadores();
        actualizarResultado();
    }
}
// Eventos
botonAgregar.addEventListener("click", agregarJugador);

botonRegistrar.addEventListener("click", registrarMano);

botonReiniciar.addEventListener("click", reiniciarPartida);

// Mostrar jugadores iniciales
mostrarJugadores();

