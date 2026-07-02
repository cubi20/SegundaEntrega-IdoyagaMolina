import { Router } from "express";
import CartManager from "../managers/CartManager.js";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const cartManager = new CartManager();
const productManager = new ProductManager();

// POST / - Crea un nuevo carrito con id autogenerado y array de productos vacío
router.post("/", async (req, res) => {
  try {
    const newCart = await cartManager.createCart();
    res.status(201).json({ status: "success", payload: newCart });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// GET /:cid - Lista los productos que pertenecen al carrito indicado
router.get("/:cid", async (req, res) => {
  try {
    const cart = await cartManager.getCartById(req.params.cid);
    res.status(200).json({ status: "success", payload: cart.products });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

// POST /:cid/product/:pid - Agrega el producto al carrito (incrementa quantity si ya existe)
router.post("/:cid/product/:pid", async (req, res) => {
  try {
    // Se valida que el producto exista antes de agregarlo al carrito
    await productManager.getProductById(req.params.pid);

    const updatedCart = await cartManager.addProductToCart(req.params.cid, req.params.pid);
    res.status(200).json({ status: "success", payload: updatedCart });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

export default router;
