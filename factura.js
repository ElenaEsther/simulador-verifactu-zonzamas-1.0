document.addEventListener("DOMContentLoaded", () => {

    const clientes = BD.cargar("clientes") || [];
    const empresa = BD.cargar("empresa");
    const clienteSelect = document.getElementById("clienteSelect");

    // Cargar clientes en el desplegable
    clientes.forEach((c, index) => {
        const op = document.createElement("option");
        op.value = index;
        op.textContent = `${c.nombre} (${c.nif})`;
        clienteSelect.appendChild(op);
    });

    agregarLinea();
    agregarLinea(); // dos líneas por defecto

    document.getElementById("formFactura").addEventListener("submit", generarFactura);
});


function agregarLinea() {
    const contenedor = document.getElementById("lineas");

    const div = document.createElement("div");
    div.className = "linea";

    div.innerHTML = `
        <label>Concepto:</label>
        <input type="text" class="concepto">

        <label>Cantidad:</label>
        <input type="number" class="cantidad" value="1">

        <label>Precio unitario:</label>
        <input type="number" class="precio" value="0">
        <hr>
    `;

    contenedor.appendChild(div);
}


function generarFactura(e) {
    e.preventDefault();

    const empresa = BD.cargar("empresa");
    const clientes = BD.cargar("clientes");
    const cliente = clientes[document.getElementById("clienteSelect").value];
    const numFactura = document.getElementById("numFactura").value;
    const fecha = document.getElementById("fecha").value;

    let subtotal = 0;

    const lineas = document.querySelectorAll(".linea");
    const listaLineas = [];

    lineas.forEach(l => {
        const concepto = l.querySelector(".concepto").value.trim();
        const cantidad = parseFloat(l.querySelector(".cantidad").value);
        const precio = parseFloat(l.querySelector(".precio").value);

        if (!concepto || cantidad <= 0) return;

        const totalLinea = cantidad * precio;
        subtotal += totalLinea;

        listaLineas.push({ concepto, cantidad, precio, totalLinea });
    });

    const dto = parseFloat(document.getElementById("dto").value) || 0;
    const igic = parseFloat(document.getElementById("igic").value) || 0;

    let subtotalConDto = subtotal - (subtotal * dto / 100);
    let total = subtotalConDto + (subtotalConDto * igic / 100);

    // ======================================================
    //   INTEGRACIÓN CON INVENTARIO (SOLO SALIDAS)
    // ======================================================

    let productos = BD.cargar("productos") || [];

    for (let linea of listaLineas) {
        const prod = productos.find(p => p.nombre.toLowerCase() === linea.concepto.toLowerCase());

        if (!prod) continue; // Si no existe producto, no afecta inventario

        if (linea.cantidad > prod.stock) {
            alert(`❌ No hay stock suficiente del producto "${prod.nombre}".`);
            return; // NO SE GENERA FACTURA
        }

        // SALIDA de stock (la factura nunca aumenta stock)
        prod.stock -= linea.cantidad;
    }

    // Guardar inventario actualizado
    BD.guardar("productos", productos);

    // ======================================================
    //   GENERAR HUELLA Y QR
    // ======================================================

    const hash = btoa(numFactura + total + new Date().toISOString());

    const urlQR = `aeat.html?factura=${encodeURIComponent(numFactura)}&hash=${hash}`;
    const qr = generarQR(urlQR);

    // ======================================================
    //   GUARDAR FACTURA PARA RECTIFICATIVAS
    // ======================================================

    let facturas = BD.cargar("facturas") || [];
    facturas.push({
        numero: numFactura,
        fecha,
        cliente: cliente.nombre,
        total: total.toFixed(2),
        lineas: listaLineas
    });
    BD.guardar("facturas", facturas);

    // ======================================================
    //   MONTAR FACTURA FINAL
    // ======================================================

    const facturaHTML = `
        <h2>Factura Nº ${numFactura}</h2>
        <p><strong>Fecha:</strong> ${fecha}</p>

        <h3>Empresa:</h3>
        <p>${empresa.nombre}<br>${empresa.cif}<br>${empresa.direccion} – ${empresa.isla}</p>

        <h3>Cliente:</h3>
        <p>${cliente.nombre}<br>${cliente.nif}<br>${cliente.direccion} – ${cliente.isla}</p>

        <h3>Líneas</h3>
        ${listaLineas.map(l => `
            <p>${l.concepto} – ${l.cantidad} x ${l.precio} = 
            <strong>${l.totalLinea.toFixed(2)} €</strong></p>
        `).join("")}

        <h3>Totales</h3>
        <p>Subtotal: ${subtotal.toFixed(2)} €</p>
        <p>Descuento aplicado: ${dto}%</p>
        <p>IGIC: ${igic}%</p>
        <p><strong>Total: ${total.toFixed(2)} €</strong></p>

        <h3>Firma electrónica</h3>
        <p>Firmado electrónicamente por ${empresa.nombre}</p>
        <p>Huella digital: ${hash}</p>

        <h3>Verificación QR</h3>
    `;

    const facturaFinal = document.getElementById("facturaFinal");
    facturaFinal.innerHTML = facturaHTML;
    facturaFinal.appendChild(qr);

    document.getElementById("resultado").style.display = "block";
}
