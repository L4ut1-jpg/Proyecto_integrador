const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();
const PORT = 3000;

const MONGO_URI =
  "mongodb+srv://artazalautaro19_db_user:UAXTL3N7ieWRAcC8@pac-foro.vltqedy.mongodb.net/pacforo?retryWrites=true&w=majority";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// --- Modelos de Mongoose ---
const usuarioSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true }
});

const mensajeSchema = new mongoose.Schema({
  autor: { type: String, required: true, trim: true },
  texto: { type: String, required: true, trim: true },
  fecha: { type: Date, default: Date.now }
});

const Usuario = mongoose.model("Usuario", usuarioSchema);
const Mensaje = mongoose.model("Mensaje", mensajeSchema);

// --- Rutas de Sesión ---
app.post("/api/registro", async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const password = (req.body.password || "").trim();

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Completá usuario y contraseña para crear la cuenta." });
    }

    const existe = await Usuario.findOne({
      username: { $regex: new RegExp(`^${username}$`, "i") }
    });

    if (existe) {
      return res
        .status(409)
        .json({ error: "Ese nombre de usuario ya está en uso." });
    }

    const nuevoUsuario = new Usuario({ username, password });
    await nuevoUsuario.save();

    res.status(201).json({ username: nuevoUsuario.username });
  } catch (err) {
    console.error("Error en /api/registro:", err);
    res.status(500).json({ error: "Error en el servidor al registrar." });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const password = (req.body.password || "").trim();

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Completá usuario y contraseña." });
    }

    const user = await Usuario.findOne({
      username: { $regex: new RegExp(`^${username}$`, "i") },
      password: password
    });

    if (!user) {
      return res
        .status(401)
        .json({ error: "Usuario o contraseña incorrectos." });
    }

    res.json({ username: user.username });
  } catch (err) {
    console.error("Error en /api/login:", err);
    res.status(500).json({ error: "Error al iniciar sesión." });
  }
});

// --- Rutas de Mensajes ---
app.get("/api/mensajes", async (req, res) => {
  try {
    const mensajes = await Mensaje.find().sort({ fecha: 1 });
    res.json(mensajes);
  } catch (err) {
    console.error("Error en GET /api/mensajes:", err);
    res.status(500).json({ error: "Error al obtener los mensajes." });
  }
});

app.post("/api/mensajes", async (req, res) => {
  try {
    const autor = (req.body.autor || "Invitado").trim();
    const texto = (req.body.texto || "").trim();

    if (!texto) {
      return res.status(400).json({ error: "El mensaje no puede estar vacío." });
    }

    const nuevoMensaje = new Mensaje({ autor, texto });
    await nuevoMensaje.save();

    res.status(201).json(nuevoMensaje);
  } catch (err) {
    console.error("Error en POST /api/mensajes:", err);
    res.status(500).json({ error: "Error al guardar el mensaje." });
  }
});

// --- Conexión y arranque ---
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Conectado a MongoDB Atlas (pacforo)");
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Error conectando a MongoDB Atlas:", err);
  });