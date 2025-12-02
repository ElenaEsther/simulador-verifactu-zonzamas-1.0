document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formCliente");
    const lista = document.getElementById("listaClientes");

    function mostrarClientes() {
        lista.innerHTML = "";
        const clientes = BD.cargar("clientes") || [];

        clientes.forEach((c, index) => {
            const li = document.createElement("li");
            li.textContent = `${c.nombre} - ${c.nif} - ${c.isla}`;
            lista.appendChild(li);
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const cliente = {
            nombre: document.getElementById("nombre").value,
            nif: document.getElementById("nif").value,
            direccion: document.getElementById("direccion").value,
            isla: document.getElementById("isla").value,
            email: document.getElementById("email").value,
            telefono: document.getElementById("telefono").value,
            descuento: parseFloat(document.getElementById("descuento").value)
        };

        const clientes = BD.cargar("clientes") || [];
        clientes.push(cliente);

        BD.guardar("clientes", clientes);

        alert("Cliente guardado");
        form.reset();
        mostrarClientes();
    });

    mostrarClientes();
});
