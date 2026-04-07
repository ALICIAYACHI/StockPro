import { Router } from "express";
import Producto from "../models/producto.js";

const router = Router();

// ──────────────────────────────────────────────
// POST /productos — Crear un nuevo producto
// ──────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const producto = new Producto(req.body);
    const savedProducto = await producto.save();
    res.status(201).json({
      success: true,
      message: "Producto creado exitosamente",
      data: savedProducto,
    });
  } catch (error) {
    // Error de validación de Mongoose
    if (error.name === "ValidationError") {
      const mensajes = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: "Error de validación",
        errors: mensajes,
      });
    }
    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      error: error.message,
    });
  }
});

// ──────────────────────────────────────────────
// GET /productos — Listar todos los productos
// ──────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const { categoria, search } = req.query;
    const filtro = {};

    if (categoria) filtro.categoria = categoria;
    if (search) filtro.nombre = { $regex: search, $options: "i" };

    const productos = await Producto.find(filtro).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      total: productos.length,
      data: productos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al obtener los productos",
      error: error.message,
    });
  }
});

// ──────────────────────────────────────────────
// GET /productos/:id — Ver un solo producto
// ──────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado",
      });
    }
    res.status(200).json({
      success: true,
      data: producto,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "ID de producto inválido",
      });
    }
    res.status(500).json({
      success: false,
      message: "Error al obtener el producto",
      error: error.message,
    });
  }
});

// ──────────────────────────────────────────────
// PUT /productos/:id — Actualizar un producto
// ──────────────────────────────────────────────
router.put("/:id", async (req, res) => {
  try {
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,           // retorna el documento actualizado
        runValidators: true, // ejecuta validaciones del schema
      }
    );

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado",
      });
    }

    res.status(200).json({
      success: true,
      message: "Producto actualizado exitosamente",
      data: producto,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const mensajes = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: "Error de validación",
        errors: mensajes,
      });
    }
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "ID de producto inválido",
      });
    }
    res.status(500).json({
      success: false,
      message: "Error al actualizar el producto",
      error: error.message,
    });
  }
});

// ──────────────────────────────────────────────
// DELETE /productos/:id — Eliminar un producto
// ──────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);

    if (!producto) {
      return res.status(404).json({
        success: false,
        message: "Producto no encontrado",
      });
    }

    res.status(200).json({
      success: true,
      message: "Producto eliminado exitosamente",
      data: producto,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "ID de producto inválido",
      });
    }
    res.status(500).json({
      success: false,
      message: "Error al eliminar el producto",
      error: error.message,
    });
  }
});

export default router;