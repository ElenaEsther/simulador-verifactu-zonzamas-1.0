document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formEmpresa");

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const empresa = {
            nombre: document.getElementById("nombre").value,
            cif: document.getElementById("cif").value,
            direccion: document.getElementById("direccion").value,
            isla: document.getElementById("isla").value,
            tipo: document.getElementById("tipo").value,
            fechaCreacion: new Date().toLocaleString()
        };

        BD.guardar("empresa", empresa);

        alert("Empresa guardada correctamente.");
        window.location.href = "index.html";
    });
});
