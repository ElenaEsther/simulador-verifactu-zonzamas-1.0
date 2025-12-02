document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formProveedor");
    const lista = document.getElementById("listaProveedores");

    function mostrarProveedores() {
        lista.innerHTML = "";
        const proveedores = BD.cargar("proveedores") || [];

        proveedores.forEach((p, index) => {
            const li = document.createElement("li");
            li.textContent = `${p.nombre} - ${p.nif} - ${p.isla}`;
            lista.appendChild(li);
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const proveedor = {
            nombre: document.getElementById("nombre").value,
            nif: document.getElementById("nif").value,
            direccion: document.getElementById("direccion").value,
            isla: document.getElementById("isla").value,
            email: document.getElementById("email").value,
            telefono: document.getElementById("telefono").value,
            plazo: parseInt(document.getElementById("plazo").value)
        };

        const proveedores = BD.cargar("proveedores") || [];
        proveedores.push(proveedor);

        BD.guardar("proveedores", proveedores);

        alert("Proveedor guardado");
        form.reset();
        mostrarProveedores();
    });

    mostrarProveedores();
});
