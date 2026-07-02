import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.join(__dirname, "../data/carts.json");

class CartManager {
  constructor() {
    this.path = filePath;
  }

  async #readFile() {
    try {
      const data = await fs.readFile(this.path, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      if (error.code === "ENOENT") {
        await fs.writeFile(this.path, "[]");
        return [];
      }
      throw error;
    }
  }

  async #writeFile(carts) {
    await fs.writeFile(this.path, JSON.stringify(carts, null, 2));
  }

  #generateId(carts) {
    if (carts.length === 0) return 1;
    const maxId = carts.reduce((max, cart) => (cart.id > max ? cart.id : max), 0);
    return maxId + 1;
  }

  async createCart() {
    const carts = await this.#readFile();

    const newCart = {
      id: this.#generateId(carts),
      products: [],
    };

    carts.push(newCart);
    await this.#writeFile(carts);
    return newCart;
  }

  async getCartById(cid) {
    const carts = await this.#readFile();
    const cart = carts.find((c) => c.id === Number(cid));
    if (!cart) {
      throw new Error(`No existe un carrito con el id ${cid}`);
    }
    return cart;
  }

  async addProductToCart(cid, pid) {
    const carts = await this.#readFile();
    const cartIndex = carts.findIndex((c) => c.id === Number(cid));

    if (cartIndex === -1) {
      throw new Error(`No existe un carrito con el id ${cid}`);
    }

    const cart = carts[cartIndex];
    const productInCart = cart.products.find((p) => p.product === Number(pid));

    if (productInCart) {
      // Si el producto ya existe, se incrementa el campo quantity
      productInCart.quantity += 1;
    } else {
      // Se agrega de a uno, solo con el id del producto
      cart.products.push({ product: Number(pid), quantity: 1 });
    }

    await this.#writeFile(carts);
    return cart;
  }
}

export default CartManager;
