# Segunda Entrega - Programación Backend I

**Alumno:** Agustín Idoyaga Molina
**Curso:** Programación Backend I: Desarrollo avanzado de Backend (CoderHouse)

## Descripción

Servidor desarrollado con Node.js y Express que gestiona productos y carritos a través de una API REST, ahora extendido con el motor de plantillas **Handlebars** y un servidor de **WebSockets (Socket.io)** para mostrar la lista de productos en tiempo real. La persistencia se mantiene con el sistema de archivos (`products.json` y `carts.json`), gestionada por las clases `ProductManager` y `CartManager`.

## Instalación y ejecución

```bash
npm install
npm start
```

El servidor escucha en el puerto **8080**.

## Vistas (Handlebars)

| Ruta                | Vista                        | Descripción                                                                 |
| ------------------- | ---------------------------- | --------------------------------------------------------------------------- |
| `/`                 | `home.handlebars`            | Lista estática de todos los productos, renderizada por HTTP (sin websockets). |
| `/realtimeproducts` | `realTimeProducts.handlebars`| Lista de productos en tiempo real. Se actualiza sola al crear o eliminar.   |

La vista `realTimeProducts` incluye un formulario simple para dar de alta productos y un botón para eliminarlos. Ambas acciones viajan por WebSocket, no por HTTP.

## WebSockets (Socket.io)

El servidor de Socket.io se monta sobre el servidor HTTP de Express. La lista de productos se sincroniza mediante estos eventos:

| Evento          | Emisor    | Descripción                                                              |
| --------------- | --------- | ------------------------------------------------------------------------ |
| `products`      | Servidor  | Envía la lista completa de productos (al conectarse y tras cada cambio). |
| `newProduct`    | Cliente   | Solicita el alta de un producto desde el formulario de la vista.         |
| `deleteProduct` | Cliente   | Solicita la baja de un producto por su `id`.                             |
| `errorMessage`  | Servidor  | Informa un error de validación (ej: faltan campos o código duplicado).   |

### Conexión entre HTTP y WebSocket (emit dentro del POST)

Para que la vista en tiempo real refleje también los cambios hechos desde la API HTTP, la instancia de `io` se guarda en la aplicación con `app.set("io", io)`. De esta forma, dentro de los handlers `POST` y `DELETE` de `products.router.js` se recupera con `req.app.get("io")` y se emite la lista actualizada:

```js
const io = req.app.get("io");
io.emit("products", await productManager.getProducts());
```

Así, tanto un alta hecha por el formulario (WebSocket) como una hecha por Postman (HTTP `POST /api/products`) actualizan automáticamente la vista `/realtimeproducts` de todos los clientes conectados.

## Endpoints de la API

### Productos (`/api/products`)

| Método | Ruta    | Descripción                                      |
| ------ | ------- | ------------------------------------------------ |
| GET    | `/`     | Lista todos los productos                        |
| GET    | `/:pid` | Devuelve el producto con el id indicado          |
| POST   | `/`     | Crea un producto (id autogenerado) y emite `products` |
| PUT    | `/:pid` | Actualiza un producto (el id nunca se modifica)  |
| DELETE | `/:pid` | Elimina el producto con el pid indicado y emite `products` |

Campos del producto: `id`, `title`, `description`, `code`, `price`, `status`, `stock`, `category`, `thumbnails`.

### Carritos (`/api/carts`)

| Método | Ruta                  | Descripción                                                            |
| ------ | --------------------- | ---------------------------------------------------------------------- |
| POST   | `/`                   | Crea un carrito nuevo con id autogenerado y `products` vacío           |
| GET    | `/:cid`               | Lista los productos del carrito indicado                               |
| POST   | `/:cid/product/:pid`  | Agrega el producto al carrito; si ya existe incrementa su `quantity`   |

## Estructura del proyecto

```
src/
├── app.js                       # Servidor Express + Handlebars + Socket.io
├── managers/
│   ├── ProductManager.js
│   └── CartManager.js
├── routes/
│   ├── products.router.js       # API de productos (emite por websocket en POST y DELETE)
│   ├── carts.router.js
│   └── views.router.js          # Rutas de vistas: / y /realtimeproducts
├── views/
│   ├── layouts/
│   │   └── main.handlebars
│   ├── home.handlebars
│   └── realTimeProducts.handlebars
└── data/
    ├── products.json
    └── carts.json

public/
├── css/
│   └── styles.css
└── js/
    └── realtime.js              # Cliente de Socket.io de la vista en tiempo real
```

## Tecnologías

- Node.js (ES Modules)
- Express
- Express-Handlebars
- Socket.io
