# Catálogo de productos por categoría

La galería original de `index.html` sigue siendo la base visible de la web. Estas carpetas permiten ampliar cada categoría: los diseños nuevos de `catalogo.js` se agregan automáticamente a la galería, mientras los que ya existen en la página no se duplican.

Para agregar un diseño a una categoría existente:

1. Guarda la foto dentro de `images/` de la categoría correspondiente.
2. Abre el archivo `catalogo.js` de esa categoría.
3. Agrega un objeto nuevo dentro de `designs`, usando una ruta como:

```js
{
  title: 'Nombre del diseño',
  description: 'Descripción breve del modelo.',
  badge: 'Texto de categoría para la foto',
  detail: 'Característica destacada',
  image: new URL('./images/nombre-de-la-foto.jpg', import.meta.url).href,
  alt: 'Descripción de la foto para accesibilidad',
  quote: 'Hola Cortinas DIANIX, deseo cotizar este diseño'
}
```

La lista de carpetas y categorías adicionales se administra en `index.js`. Para crear una categoría completamente nueva, regístrala allí y agrega su botón en la lista de filtros de `index.html`.
