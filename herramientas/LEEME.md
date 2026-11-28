# Herramientas

El perfil enlaza `herramientas/`. Esa página lee `catalogo.json` y separa las fichas en MikroTik, Alertas, Revisión y Desarrollo. La guía desde cero está en `guia/`.

```json
{
  "secciones": [
    {
      "nombre": "MikroTik",
      "herramientas": [
        {
          "nombre": "Nombre",
          "resumen": "Qué hace, en una línea",
          "href": "herramientas/nombre/"
        }
      ]
    }
  ]
}
```

`href` es la carpeta de la herramienta, contada desde la raíz del sitio. Cada herramienta es esa carpeta con su `index.html`. Las de MikroTik son de RouterOS v7 y se revisan antes de pegarlas. Para otra, copia una carpeta, cambia el `index.html` y añade la ficha en su sección.
