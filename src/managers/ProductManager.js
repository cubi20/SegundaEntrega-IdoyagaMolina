import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.join(__dirname, "../data/products.json");

class ProductManager {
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

  async #writeFile(products) {
    await fs.writeFile(this.path, JSON.stringify(products, null, 2));
  }

  #generateId(products) {
    if (products.length === 0) return 1;
    const maxId = products.reduce(
      (max, product) => (product.id > max ? product.id : max),
      0
    );
    return maxId + 1;
  }

  async getProducts() {
    return await this.#readFile();
  }

  async getProductById(pid) {
    const products = await this.#readFile();
    const product = products.find((p) => p.id === Number(pid));
    if (!product) {
      throw new Error(`No existe un producto con el id ${pid}`);
    }
    return product;
  }

  async addProduct(productData) {
    const { title, description, code, price, status, stock, category, thumbnails } = productData;

    if (!title || !description || !code || price === undefined || stock === undefined || !category) {
      throw new Error(
        "Faltan campos obligatorios: title, description, code, price, stock y category son requeridos"
      );
    }

    const products = await this.#readFile();

    const codeExists = products.some((p) => p.code === code);
    if (codeExists) {
      throw new Error(`Ya existe un producto con el código ${code}`);
    }

    const newProduct = {
      id: this.#generateId(products),
      title: String(title),
      description: String(description),
      code: String(code),
      price: Number(price),
      status: status !== undefined ? Boolean(status) : true,
      stock: Number(stock),
      category: String(category),
      thumbnails: Array.isArray(thumbnails) ? thumbnails : [],
    };

    products.push(newProduct);
    await this.#writeFile(products);
    return newProduct;
  }

  async updateProduct(pid, updates) {
    const products = await this.#readFile();
    const index = products.findIndex((p) => p.id === Number(pid));

    if (index === -1) {
      throw new Error(`No existe un producto con el id ${pid}`);
    }

    // Nunca se actualiza ni elimina el id
    const { id, ...allowedUpdates } = updates;

    products[index] = { ...products[index], ...allowedUpdates, id: products[index].id };
    await this.#writeFile(products);
    return products[index];
  }

  async deleteProduct(pid) {
    const products = await this.#readFile();
    const index = products.findIndex((p) => p.id === Number(pid));

    if (index === -1) {
      throw new Error(`No existe un producto con el id ${pid}`);
    }

    const [deletedProduct] = products.splice(index, 1);
    await this.#writeFile(products);
    return deletedProduct;
  }
}

export default ProductManager;
