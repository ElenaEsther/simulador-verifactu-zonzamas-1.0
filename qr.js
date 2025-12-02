function generarQR(texto) {
    const div = document.createElement("div");
    new QRCode(div, {
        text: texto,
        width: 120,
        height: 120
    });
    return div;
}
