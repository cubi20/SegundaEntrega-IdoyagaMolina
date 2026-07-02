import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const productManager = new ProductManager();

// GET / - Vista home: lista estática de productos renderizada por HTTP (sin websockets)
router.get("/", async (req, res) => {
  const products = await productManager.getProducts();
  res.render("home", { title: "Home - Lista de productos", products });
});

// GET /realtimeproducts - Vista en tiempo real: la lista se maneja íntegramente por websockets
router.get("/realtimeproducts", async (req, res) => {
  res.render("realTimeProducts", { title: "Productos en tiempo real" });
});

export default router;
