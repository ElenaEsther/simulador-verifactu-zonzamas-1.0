document.addEventListener("DOMContentLoaded", () => {
    cargarProveedores();
    agregarLinea();
    agregarLinea();

    document
        .getElementById("formFacturaCompra")
        .addEventListener("submit", generarFacturaCompra);
});


function cargarProveedores() {
    const proveedores = BD.cargar("proveedores") || [];
    const select = document.getElementById("proveedorSelect");

    proveedores.forEach((p, index) => {
        const op = document.createElement("option");
        op.value = index;
        op.textContent = `${p.nombre} (${p.cif})`;
        select.appendChild(op);
    });
}


function agregarLinea() {
    const cont = document.getElementById("lineas");

    const div = document.createElement("div");
    div.className = "linea";

    div.innerHTML = `
        <label>Concepto:</label>
        <input type="text" class="concepto">

        <label>Cantidad:</label>
        <input type="number" class="cantidad" value="1">

        <label>Precio unitario (€):</label>
        <input type="number" class="precio" value="0">
        <hr>
    `;

    cont.appendChild(div);
}


function generarFacturaCompra(e) {
    e.preventDefault();

    const proveedores = BD.cargar("proveedores");
    const proveedor = proveedores[document.getElementById("proveedorSelect").value];

    const numFactura = document.getElementById("numFacturaCompra").value;
    const fecha = document.getElementById("fecha").value;

    let subtotal = 0;

    const lineas = document.querySelectorAll(".linea");
    const listaLineas = [];

    lineas.forEach(l => {
        let concepto = l.querySelector(".concepto").value;
        let cantidad = parseFloat(l.querySelector(".cantidad").value);
        let precio = parseFloat(l.querySelector(".precio").value);

        let totalLinea = cantidad * precio;
        subtotal += totalLinea;

        listaLineas.push({ concepto, cantidad, precio, totalLinea });
    });

    const igic = parseFloat(document.getElementById("igic").value) || 0;
    const total = subtotal + (subtotal * igic / 100);

    // Guardar en BD
    let compras = BD.cargar("facturasCompra") || [];

    compras.push({
        numFactura,
        fecha,
        proveedor,
        lineas: listaLineas,
        subtotal,
        igic,
        total
    });

    BD.guardar("facturasCompra", compras);

    // Mostrar resultado
    const html = `
        <h3>Factura Proveedor Nº ${numFactura}</h3>
        <p>Fecha: ${fecha}</p>

        <h3>Proveedor:</h3>
        <p>${proveedor.nombre}<br>${proveedor.cif}<br>${proveedor.direccion}</p>

        <h3>Líneas:</h3>
        ${listaLineas
            .map(l => `<p>${l.concepto} — ${l.cantidad} x ${l.precio} = <strong>${l.totalLinea} €</strong></p>`)
            .join("")}

        <h3>Totales:</h3>
        <p>Subtotal: ${subtotal.toFixed(2)} €</p>
        <p>IGIC soportado: ${igic}%</p>
        <p><strong>Total: ${total.toFixed(2)} €</strong></p>
    `;

    document.getElementById("facturaCompraFinal").innerHTML = html;
    document.getElementById("resultado").style.display = "block";
}
