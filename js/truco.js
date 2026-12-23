const CLAVE_PARTIDA = "anotador-truco";

let puntajes = {
    nosotros: 0,
    ellos: 0
};


const botonesSumar = document.querySelectorAll(".boton-sumar");
const botonesRestar = document.querySelectorAll(".boton-restar");
const botonReiniciar = document.getElementById("reiniciar");


// Guardar la partida en LocalStorage
function guardarPartida() {

    const partida = {
        puntajes: puntajes,
        nosotros: document.getElementById("nombre-nosotros").value,
        ellos: document.getElementById("nombre-ellos").value
    };

    localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(partida));
}

// Recuperar la última partida guardada
function cargarPartida() {

    const partidaGuardada = localStorage.getItem(CLAVE_PARTIDA);

    if (!partidaGuardada) return;

    try {

        const partida = JSON.parse(partidaGuardada);

        if (
            !partida.puntajes ||
            !Number.isInteger(partida.puntajes.nosotros) ||
            !Number.isInteger(partida.puntajes.ellos) ||
            partida.puntajes.nosotros < 0 ||
            partida.puntajes.nosotros > 30 ||
            partida.puntajes.ellos < 0 ||
            partida.puntajes.ellos > 30
        ) {
            return;
        }

        puntajes.nosotros = partida.puntajes.nosotros;
        puntajes.ellos = partida.puntajes.ellos;

        document.getElementById("nombre-nosotros").value =
            partida.nosotros || "Nosotros";

        document.getElementById("nombre-ellos").value =
            partida.ellos || "Ellos";

    } catch (error) {

        console.error("No se pudo recuperar la partida guardada.");
    }
}


// Sumar puntos
botonesSumar.forEach(boton => {
    boton.addEventListener("click", () => {

        const equipo = boton.dataset.equipo;

        if (hayGanador()) return;

        if (puntajes[equipo] < 30) {
            puntajes[equipo]++;
            actualizarTablero();
        }
    });
});

// Restar puntos
botonesRestar.forEach(boton => {
    boton.addEventListener("click", () => {

        const equipo = boton.dataset.equipo;

        if (puntajes[equipo] > 0) {
            puntajes[equipo]--;
            actualizarTablero();
        }
    });
});

// Reiniciar partida
botonReiniciar.addEventListener("click", () => {

    if (confirm("¿Querés reiniciar la partida?")) {

        puntajes.nosotros = 0;
        puntajes.ellos = 0;

        actualizarTablero();
    }
});

// Comprobar si hay un ganador
function hayGanador() {
    return puntajes.nosotros === 30 || puntajes.ellos === 30;
}

// Generar los palitos de un grupo
function crearGrupoPalitos(cantidad) {

    const lados = [
        "M15 15 L85 15",
        "M85 15 L85 85",
        "M85 85 L15 85",
        "M15 85 L15 15",
        "M15 85 L85 15"
    ];

    let trazos = "";

    for (let i = 0; i < cantidad; i++) {
        trazos += `<path class="trazo" d="${lados[i]}"></path>`;
    }

    return `
        <div class="grupo-palitos">
            <svg viewBox="0 0 100 100" aria-hidden="true">
                ${trazos}
            </svg>
        </div>
    `;
}


// Generar el marcador completo
function generarPalitos(cantidad) {

    let html = "";

    // Se generan seis grupos de cinco puntos
    for (let i = 0; i < 30; i += 5) {

        // Al llegar a los 15 puntos, agregar el separador
        if (i === 15) {
            html += `<div class="separador-horizontal"></div>`;
        }

        // Determinar cuántos palitos corresponden a este grupo
        const puntosGrupo = Math.max(
            0,
            Math.min(5, cantidad - i)
        );

        html += crearGrupoPalitos(puntosGrupo);
    }

    return html;
}

// Actualizar los marcadores
function actualizarTablero() {

    const equipos = ["nosotros", "ellos"];

    equipos.forEach(equipo => {

        const puntos = puntajes[equipo];

        document.getElementById("puntaje-" + equipo).textContent = puntos;

        document.getElementById("marcador-" + equipo).innerHTML =
            generarPalitos(puntos);
    });

    actualizarResultado();
    guardarPartida();
}

// Guardar cuando se modifica el nombre de un equipo
document.querySelectorAll(".nombre-equipo").forEach(input => {

    input.addEventListener("input", () => {
        guardarPartida();
    });

});


// Mostrar al ganador
function actualizarResultado() {

    const resultado = document.getElementById("resultado");
    const mensaje = document.getElementById("mensaje-ganador");

    if (hayGanador()) {

        const ganador = puntajes.nosotros === 30
            ? "nosotros"
            : "ellos";

        const nombre = document.getElementById("nombre-" + ganador).value.trim()
            || (ganador === "nosotros" ? "Nosotros" : "Ellos");

        mensaje.textContent = "¡Ganó " + nombre + "!";

        resultado.classList.remove("oculto");

    } else {

        resultado.classList.add("oculto");
    }

    // Deshabilitar los botones de suma cuando termina la partida
    botonesSumar.forEach(boton => {
        boton.disabled = hayGanador();
    });
}

// Mostrar el marcador inicial
cargarPartida();
actualizarTablero();

