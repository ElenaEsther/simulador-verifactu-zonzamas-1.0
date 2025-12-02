class BD {
    static guardar(clave, valor) {
        localStorage.setItem(clave, JSON.stringify(valor));
    }

    static cargar(clave) {
        let dato = localStorage.getItem(clave);
        return dato ? JSON.parse(dato) : null;
    }

    static borrar(clave) {
        localStorage.removeItem(clave);
    }
}
