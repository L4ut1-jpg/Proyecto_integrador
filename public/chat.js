const input = document.getElementById("input-mensaje");
const btn = document.getElementById("btn-enviar");
const lista = document.getElementById("mensajes");

async function obtenerMensajes() {
  const res = await fetch("/api/mensajes");
  if (!res.ok) {
    throw new Error("No se pudieron cargar los mensajes");
  }
  return await res.json();
}

async function renderizarMensajes() {
  try {
    const mensajes = await obtenerMensajes();
    lista.innerHTML = "";

    mensajes.forEach((msg) => {
      const div = document.createElement("div");
      div.className = "mensaje";
      div.innerHTML = `<span class="mensaje-autor">${msg.autor}:</span>${msg.texto}`;
      lista.appendChild(div);
    });

    lista.scrollTop = lista.scrollHeight;
  } catch (err) {
    console.error("Error renderizando mensajes:", err);
  }
}

async function enviarMensaje() {
  const texto = input.value.trim();
  if (!texto) return;

  const autor = localStorage.getItem("usuarioActivo") || "Invitado";

  try {
    const res = await fetch("/api/mensajes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ autor, texto })
    });

    if (!res.ok) {
      alert("No se pudo enviar el mensaje.");
      return;
    }

    input.value = "";
    await renderizarMensajes();
  } catch (err) {
    console.error("Error enviando mensaje:", err);
    alert("Error de conexión con el servidor.");
  }
}

btn.addEventListener("click", enviarMensaje);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") enviarMensaje();
});

renderizarMensajes();