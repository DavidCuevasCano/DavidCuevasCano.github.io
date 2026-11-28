# Herramientas

La página de inicio lee este directorio. Una herramienta es una carpeta con su `index.html` y una entrada en `catalogo.json`.

```json
[
  {
    "nombre": "Nombre",
    "resumen": "Qué hace, en una línea",
    "href": "herramientas/nombre/"
  }
]
```

`href` puede ser esa carpeta o un repositorio. Con la lista vacía, la página dice que la carpeta está vacía.

Ya están la calculadora, el lector de firewall, la ficha de cabeceras y el generador de túnel. Para otra, copia una carpeta, cambia el `index.html` y añade una línea al catálogo.
