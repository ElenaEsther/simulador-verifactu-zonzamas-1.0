document.addEventListener("DOMContentLoaded", () => {
    cargarTablaRectificativas();
});

function cargarTablaRectificativas() {
    const rectis = BD.cargar("rectificativas") || [];
    const tabla = document.getElementById("tablaRectis");
    tabla.innerHTML = "";

    rectis.forEach((r, index) => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${r.numero}</td>
            <td>${r.fecha}</td>
            <td>${r.facturaOriginal}</td>
            <td>${r.diferencia} €</td>
            <td>
                <button onclick="verRectificativa(${index})">👁 Ver</button>
            </td>
        `;

        tabla.appendChild(tr);
    });
}

function verRectificativa(index) {
    const rectis = BD.cargar("rectificativas");
    BD.guardar("rectificativaTemp", rectis[index]);
    window.location.href = "rectificativa_ver.html";
}
