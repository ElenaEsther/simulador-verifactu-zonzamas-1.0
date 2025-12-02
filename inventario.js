document.addEventListener("DOMContentLoaded", () => {
    cargarTabla();
    cargarSelector();

    document.getElementById("formProducto").addEventListener("submit", guardarProducto);
    document.getElementById("formMov").addEventListener("submit", registrarMovimiento);
});


function guardarProducto(e) {
    e.preventDefault();

    const productos = BD.cargar("productos") || [];

    const producto = {
        nombre: document.getElementById("nombreProd").value,
        stock: parseInt(document.getElementById("stockInicial").value),
        pmp: parseFloat(document.getElementById("precioInicial").value),
        stockMin: parseInt(document.getElementById("stockMin").value)
    };

    productos.push(producto);
    BD.guardar("productos", productos);

    alert("Producto registrado correctamente");
    cargarTabla();
    cargarSelector();
}


function registrarMovimiento(e) {
    e.preventDefault();

    let productos = BD.cargar("productos") || [];
    const index = document.getElementById("selectProducto").value;
    const prod = productos[index];

    const tipo = document.getElementById("tipoMov").value;
    const cantidad = parseInt(document.getElementById("cantidadMov").value);
    const precio = parseFloat(document.getElementById("precioMov").value);

    if (tipo === "entrada") {
        // PMP
        const valorAnterior = prod.stock * prod.pmp;
        const valorEntrada = cantidad * precio;

        const nuevoStock = prod.stock + cantidad;
        const nuevoPMP = (valorAnterior + valorEntrada) / nuevoStock;

        prod.stock = nuevoStock;
        prod.pmp = parseFloat(nuevoPMP.toFixed(2)); // ⭐ FORMATO MEJORADO

    } else {
        // SALIDA
        if (cantidad > prod.stock) {
            alert("No hay suficiente stock");
            return;
        }

        prod.stock -= cantidad;
    }

    productos[index] = prod;
    BD.guardar("productos", productos);

    cargarTabla();
}


// ========================================================
//   NUEVAS FUNCIONES DE MEJORA
// ========================================================

// 🟢 Eliminar producto
function borrarProducto(index) {
    let productos = BD.cargar("productos") || [];
    productos.splice(index, 1);
    BD.guardar("productos", productos);
    cargarTabla();
    cargarSelector();
}


// 🟢 Editar producto (solo stock mínimo y nombre)
function editarProducto(index) {
    let productos = BD.cargar("productos") || [];
    const prod = productos[index];

    const nuevoNombre = prompt("Nuevo nombre:", prod.nombre);
    const nuevoStockMin = prompt("Nuevo stock mínimo:", prod.stockMin);

    if (nuevoNombre !== null) prod.nombre = nuevoNombre;
    if (nuevoStockMin !== null) prod.stockMin = parseInt(nuevoStockMin);

    productos[index] = prod;
    BD.guardar("productos", productos);

    cargarTabla();
    cargarSelector();
}


// ========================================================
//   Cargar selector y tabla
// ========================================================

function cargarSelector() {
    const productos = BD.cargar("productos") || [];
    const select = document.getElementById("selectProducto");

    select.innerHTML = "";

    productos.forEach((p, i) => {
        const opt = document.createElement("option");
        opt.value = i;
        opt.textContent = p.nombre;
        select.appendChild(opt);
    });
}


function cargarTabla() {
    const productos = BD.cargar("productos") || [];
    const tabla = document.getElementById("tablaInventario");

    tabla.innerHTML = "";

    productos.forEach((p, index) => {
        const valorTotal = (p.stock * p.pmp).toFixed(2); // ⭐ NUEVO

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${p.nombre}</td>
            <td>${p.stock}</td>
            <td>${p.pmp.toFixed(2)}</td>
            <td>${p.stockMin}</td>
            <td>${valorTotal} €</td>
            <td style="color:${p.stock <= p.stockMin ? 'red' : 'inherit'};">
                ${p.stock <= p.stockMin ? "⚠️ Bajo mínimo" : ""}
            </td>
            <td>
                <button onclick="editarProducto(${index})">✏ Editar</button>
                <button onclick="borrarProducto(${index})">🗑 Eliminar</button>
            </td>
        `;

        tabla.appendChild(tr);
    });
}

