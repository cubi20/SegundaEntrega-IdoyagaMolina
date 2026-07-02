import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const productManager = new ProductManager();

// GET / - Lista todos los productos
router.get("/", async (req, res) => {
  try {
    const products = await productManager.getProducts();
    res.status(200).json({ status: "success", payload: products });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// GET /:pid - Trae solo el producto con el id proporcionado
router.get("/:pid", async (req, res) => {
  try {
    const product = await productManager.getProductById(req.params.pid);
    res.status(200).json({ status: "success", payload: product });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

// POST / - Agrega un nuevo producto (id autogenerado)
router.post("/", async (req, res) => {
  try {
    const newProduct = await productManager.addProduct(req.body);

    // Se recupera la instancia de io y se emite la lista actualizada.
    // Así, al crear un producto por HTTP, la vista realTimeProducts también se sincroniza.
    const io = req.app.get("io");
    io.emit("products", await productManager.getProducts());

    res.status(201).json({ status: "success", payload: newProduct });
  } catch (error) {
    res.status(400).json({ status: "error", message: error.message });
  }
});

// PUT /:pid - Actualiza un producto sin modificar ni eliminar el id
router.put("/:pid", async (req, res) => {
  try {
    const updatedProduct = await productManager.updateProduct(req.params.pid, req.body);
    res.status(200).json({ status: "success", payload: updatedProduct });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

// DELETE /:pid - Elimina el producto con el pid indicado
router.delete("/:pid", async (req, res) => {
  try {
    const deletedProduct = await productManager.deleteProduct(req.params.pid);

    // Al eliminar por HTTP también se emite la lista actualizada por websockets
    const io = req.app.get("io");
    io.emit("products", await productManager.getProducts());

    res.status(200).json({ status: "success", payload: deletedProduct });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

export default router;
