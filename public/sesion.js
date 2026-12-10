const inputUser = document.getElementById("input-usuario");
const inputPass = document.getElementById("input-pass");
const btnLogin = document.getElementById("btn-login");
const btnRegistro = document.getElementById("btn-registro");

btnRegistro.addEventListener("click", async () => {
  const username = inputUser.value.trim();
  const password = inputPass.value.trim();

  if (!username || !password) {
    alert("Completá usuario y contraseña para crear la cuenta.");
    return;
  }

  try {
    const res = await fetch("/api/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "No se pudo crear la cuenta.");
      return;
    }

    localStorage.setItem("usuarioActivo", data.username);
    alert("¡Cuenta creada! Entrando al PAC-FORO...");
    window.location.href = "index.html";
  } catch (err) {
    console.error(err);
    alert("Error de conexión con el servidor.");
  }
});

btnLogin.addEventListener("click", async () => {
  const username = inputUser.value.trim();
  const password = inputPass.value.trim();

  if (!username || !password) {
    alert("Completá usuario y contraseña.");
    return;
  }

  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Usuario o contraseña incorrectos.");
      return;
    }

    localStorage.setItem("usuarioActivo", data.username);
    window.location.href = "index.html";
  } catch (err) {
    console.error(err);
    alert("Error de conexión con el servidor.");
  }
});