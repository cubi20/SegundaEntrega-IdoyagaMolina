import express from "express";
import { engine } from "express-handlebars";
import { Server } from "socket.io";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";

import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";
import ProductManager from "./managers/ProductManager.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = 8080;

const productManager = new ProductManager();

// Middlewares para leer JSON y datos de formularios, y servir archivos estáticos
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "../public")));

// Motor de plantillas Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// Rutas de la API REST
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// Rutas de vistas (home y realTimeProducts)
app.use("/", viewsRouter);

// Se crea el servidor HTTP y sobre él se monta el servidor de socket.io
const httpServer = createServer(app);
const io = new Server(httpServer);

// Se guarda la instancia de io en la app para poder emitir desde los routers
// (esto permite usar un emit dentro del POST de la API HTTP)
app.set("io", io);

// Lógica de websockets
io.on("connection", async (socket) => {
  console.log(`Cliente conectado: ${socket.id}`);

  // Al conectarse, se le envía la lista actual de productos
  socket.emit("products", await productManager.getProducts());

  // Alta de un producto desde el formulario de la vista (por websocket)
  socket.on("newProduct", async (productData) => {
    try {
      await productManager.addProduct(productData);
      // Se emite la lista actualizada a TODOS los clientes conectados
      io.emit("products", await productManager.getProducts());
    } catch (error) {
      socket.emit("errorMessage", error.message);
    }
  });

  // Baja de un producto desde la vista (por websocket)
  socket.on("deleteProduct", async (pid) => {
    try {
      await productManager.deleteProduct(pid);
      io.emit("products", await productManager.getProducts());
    } catch (error) {
      socket.emit("errorMessage", error.message);
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
