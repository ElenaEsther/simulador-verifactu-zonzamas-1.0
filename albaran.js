document.addEventListener("DOMContentLoaded", () => {

    const clientes = BD.cargar("clientes") || [];
    const clienteSelect = document.getElementById("clienteSelect");

    // Llenar desplegable de clientes
    clientes.forEach((c, index) => {
        const op = document.createElement("option");
        op.value = index;
        op.textContent = `${c.nombre} (${c.nif})`;
        clienteSelect.appendChild(op);
    });

    agregarLinea();
    agregarLinea();

    document.getElementById("formAlbaran").addEventListener("submit", generarAlbaran);
});


// Añadir nuevas líneas
function agregarLinea() {
    const contenedor = document.getElementById("lineas");

    const div = document.createElement("div");
    div.className = "linea";

    div.innerHTML = `
        <label>Concepto:</label>
        <input type="text" class="concepto">

        <label>Cantidad:</label>
        <input type="number" class="cantidad" value="1">
        <hr>
    `;

    contenedor.appendChild(div);
}


// GENERAR ALBARÁN
function generarAlbaran(e) {
    e.preventDefault();

    const empresa = BD.cargar("empresa");
    const clientes = BD.cargar("clientes");
    const cliente = clientes[document.getElementById("clienteSelect").value];
    const numAlbaran = document.getElementById("numAlbaran").value;
    const fecha = document.getElementById("fecha").value;
    const tipo = document.getElementById("tipoAlbaran").value; // compra/venta

    let totalUnidades = 0;

    const lineas = document.querySelectorAll(".linea");
    const listaLineas = [];

    lineas.forEach(l => {
        const concepto = l.querySelector(".concepto").value;
        const cantidad = parseFloat(l.querySelector(".cantidad").value);

        if (!concepto || cantidad <= 0) return;

        listaLineas.push({ concepto, cantidad });
        totalUnidades += cantidad;
    });

    // ===============================
    //   INTEGRACIÓN CON INVENTARIO
    // ===============================
    let productos = BD.cargar("productos") || [];

    if (productos.length === 0) {
        console.warn("No hay productos registrados para impacto de inventario.");
    } else {
        listaLineas.forEach(l => {
            const prod = productos.find(p => p.nombre === l.concepto);

            if (!prod) return; // si no existe ese producto, no impacta

            if (tipo === "compra") {
                // ENTRA MERCANCÍA
                prod.stock += l.cantidad;

            } else if (tipo === "venta") {
                // SALE MERCANCÍA
                if (l.cantidad > prod.stock) {
                    alert(`❌ No hay stock suficiente de ${prod.nombre}`);
                    return;
                }
                prod.stock -= l.cantidad;
            }
        });

        BD.guardar("productos", productos);
    }


    // ===============================
    //       OBJETO ALBARÁN REAL
    // ===============================
    const albaran = {
        numero: numAlbaran,
        fecha,
        tipo,
        empresa,
        cliente,
        lineas: listaLineas,
        totalUnidades,
        impactoInventario: true  // ⭐ YA IMPACTÓ INVENTARIO
    };

    // Guardar en BD
    let albaranes = BD.cargar("albaranes") || [];
    albaranes.push(albaran);
    BD.guardar("albaranes", albaranes);


    // ===============================
    //     HTML FINAL PARA MOSTRAR
    // ===============================
    const albaranHTML = `
        <h2>Albarán Nº ${numAlbaran}</h2>
        <p><strong>Fecha:</strong> ${fecha}</p>
        <p><strong>Tipo:</strong> ${tipo.toUpperCase()}</p>

        <h3>Empresa:</h3>
        <p>${empresa.nombre}<br>${empresa.cif}<br>${empresa.direccion} – ${empresa.isla}</p>

        <h3>Cliente:</h3>
        <p>${cliente.nombre}<br>${cliente.nif}<br>${cliente.direccion} – ${cliente.isla}</p>

        <h3>Líneas del albarán</h3>
        ${listaLineas.map(l => `
            <p>${l.concepto} – Cantidad: <strong>${l.cantidad}</strong></p>
        `).join("")}

        <h3>Total de unidades:</h3>
        <p><strong>${totalUnidades}</strong></p>
    `;

    const contenedorFinal = document.getElementById("albaranFinal");
    contenedorFinal.innerHTML = albaranHTML;

    document.getElementById("resultado").style.display = "block";
}
