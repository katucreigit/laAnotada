let jugadores = [
    { id: 1, nombre: "Jugador 1" },
    { id: 2, nombre: "Jugador 2" }
];

let siguienteId = 3;

const categorias = [
    { id: "unos", nombre: "1" },
    { id: "doses", nombre: "2" },
    { id: "treses", nombre: "3" },
    { id: "cuatros", nombre: "4" },
    { id: "cincos", nombre: "5" },
    { id: "seises", nombre: "6" },
    { id: "escalera", nombre: "Escalera" },
    { id: "full", nombre: "Full" },
    { id: "poker", nombre: "Póker" },
    { id: "generala", nombre: "Generala" },
    { id: "doble-generala", nombre: "Generala doble" }
];

const encabezadoTabla = document.getElementById("encabezado-tabla");
const cuerpoTabla = document.getElementById("cuerpo-tabla");

const botonAgregar = document.getElementById("agregar-jugador");
const botonReiniciar = document.getElementById("reiniciar");

function mostrarTabla() {
    encabezadoTabla.innerHTML = "";
    cuerpoTabla.innerHTML = "";

    const filaEncabezado = document.createElement("tr");

    const columnaCategoria = document.createElement("th");
    columnaCategoria.textContent = "Categoría";

    filaEncabezado.appendChild(columnaCategoria);

    jugadores.forEach(jugador => {
        const columna = document.createElement("th");

        const nombre = document.createElement("input");
        nombre.type = "text";
        nombre.classList.add("nombre-jugador");
        nombre.value = jugador.nombre;
        nombre.maxLength = 20;

        nombre.addEventListener("input", () => {
            jugador.nombre = nombre.value;
            actualizarResultado();
        });

        const eliminar = document.createElement("button");
        eliminar.classList.add("boton-eliminar");
        eliminar.textContent = "Eliminar";
        eliminar.disabled = jugadores.length <= 1;

        eliminar.addEventListener("click", () => eliminarJugador(jugador.id));

        columna.append(nombre, eliminar);
        filaEncabezado.appendChild(columna);
    });

    encabezadoTabla.appendChild(filaEncabezado);

    categorias.forEach(categoria => {
        const fila = document.createElement("tr");

        const columnaNombre = document.createElement("th");
        columnaNombre.classList.add("columna-categoria");

        const nombreCategoria = document.createElement("span");
        nombreCategoria.textContent = categoria.nombre;

        const descripcion = document.createElement("span");
        descripcion.classList.add("descripcion-categoria");
        descripcion.textContent = categoria.descripcion;

        columnaNombre.append(nombreCategoria, descripcion);
        fila.appendChild(columnaNombre);

        jugadores.forEach(jugador => {
            const celda = document.createElement("td");

            let entrada;

            const opciones = {
                escalera: [0, 20, 25],
                full: [0, 30, 35],
                poker: [0, 40, 45],
                generala: [0, 50, 100],
                "doble-generala": [0, 100]
            };

            if (opciones[categoria.id]) {
                entrada = document.createElement("select");
                entrada.classList.add("puntos-celda");

                const opcionVacia = document.createElement("option");
                opcionVacia.value = "";
                opcionVacia.textContent = "—";
                entrada.appendChild(opcionVacia);

                opciones[categoria.id].forEach(puntos => {
                    const opcion = document.createElement("option");
                    opcion.value = puntos;
                    opcion.textContent = puntos === 0 ? "0" : puntos + " pts";
                    entrada.appendChild(opcion);
                });
            } else {
                entrada = document.createElement("input");
                entrada.type = "number";
                entrada.min = "0";

                const numero = Number(
                    categoria.id === "unos" ? 1 :
                    categoria.id === "doses" ? 2 :
                    categoria.id === "treses" ? 3 :
                    categoria.id === "cuatros" ? 4 :
                    categoria.id === "cincos" ? 5 : 6
                );

                entrada.max = numero * 5;
                entrada.step = numero;
                entrada.placeholder = "—";
            }

            entrada.classList.add("puntos-celda");
            entrada.dataset.jugador = jugador.id;
            entrada.dataset.categoria = categoria.id;

            entrada.addEventListener("input", () => {
                const puntos = Number(entrada.value);
                const numero = Number(
                    categoria.id === "unos" ? 1 :
                    categoria.id === "doses" ? 2 :
                    categoria.id === "treses" ? 3 :
                    categoria.id === "cuatros" ? 4 :
                    categoria.id === "cincos" ? 5 : 6
                );

                if (entrada.value !== "") {
                    const valido = Number.isInteger(puntos) && puntos >= numero && puntos <= numero * 5 && puntos % numero === 0;
                    entrada.classList.toggle("invalido", !valido);
                } else {
                    entrada.classList.remove("invalido");
                }

                actualizarResultado();
            });

            entrada.addEventListener("change", actualizarResultado);

            celda.appendChild(entrada);
            fila.appendChild(celda);
        });

        cuerpoTabla.appendChild(fila);
    });

    const filaTotal = document.createElement("tr");
    filaTotal.classList.add("fila-total");

    const tituloTotal = document.createElement("th");
    tituloTotal.textContent = "TOTAL";

    filaTotal.appendChild(tituloTotal);

    jugadores.forEach(jugador => {
        const celdaTotal = document.createElement("td");
        celdaTotal.classList.add("puntaje-total");
        celdaTotal.id = "total-" + jugador.id;
        celdaTotal.textContent = "0";

        filaTotal.appendChild(celdaTotal);
    });

    cuerpoTabla.appendChild(filaTotal);

    actualizarResultado();
}

function calcularPuntaje(jugadorId) {
    let total = 0;
    const entradas = document.querySelectorAll(`.puntos-celda[data-jugador="${jugadorId}"]`);

    const numeros = {
        unos: 1,
        doses: 2,
        treses: 3,
        cuatros: 4,
        cincos: 5,
        seises: 6
    };

    for (const entrada of entradas) {
        if (entrada.value.trim() === "") continue;

        const puntos = Number(entrada.value);
        const categoria = entrada.dataset.categoria;

        if (!Number.isInteger(puntos) || puntos < 0) continue;

        if (numeros[categoria]) {
            const numero = numeros[categoria];
            if (puntos < numero || puntos > numero * 5 || puntos % numero !== 0) continue;
        }

        total += puntos;
    }

    return total;
}

function tablaCompleta() {
    const entradas = document.querySelectorAll(".puntos-celda");

    const numeros = {
        unos: 1,
        doses: 2,
        treses: 3,
        cuatros: 4,
        cincos: 5,
        seises: 6
    };

    return Array.from(entradas).every(entrada => {
        if (entrada.value.trim() === "") return false;

        const puntos = Number(entrada.value);
        if (!Number.isInteger(puntos) || puntos < 0) return false;

        const numero = numeros[entrada.dataset.categoria];
        if (numero) return puntos >= numero && puntos <= numero * 5 && puntos % numero === 0;

        return true;
    });
}
