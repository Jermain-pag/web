document.addEventListener("DOMContentLoaded", () => {
  // Año automático en el footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Asegurar rel="noopener noreferrer" en enlaces externos
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    const rel = (link.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
    if (!rel.includes("noopener")) rel.push("noopener");
    if (!rel.includes("noreferrer")) rel.push("noreferrer");
    link.setAttribute("rel", rel.join(" "));
  });

  // Elementos del asistente virtual
  const chatMessages = document.getElementById("chatMessages");
  const quickReplies = document.getElementById("quickReplies");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const resetChatBtn = document.getElementById("resetChatBtn");
  const botStatusText = document.getElementById("botStatusText");
  const statusDot = document.querySelector(".status-dot");

  const STORAGE_KEY = "jerpgbot_web_users";
  const STATE_KEY = "jerpgbot_web_state";

  let state = loadState();

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STATE_KEY) || "{}");
      return {
        maintenance: Boolean(saved.maintenance),
        step: null, // null | 'reg_name' | 'reg_email' | 'reg_age' | 'reg_phone' | 'reg_reason' | 'edit_value'
        editField: null,
        tempUser: {},
        currentUser: saved.currentUser || null
      };
    } catch {
      return {
        maintenance: false,
        step: null,
        editField: null,
        tempUser: {},
        currentUser: null
      };
    }
  }

  function saveState() {
    localStorage.setItem(
      STATE_KEY,
      JSON.stringify({
        maintenance: state.maintenance,
        currentUser: state.currentUser
      })
    );
  }

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveUser(userObj) {
    const users = getUsers();
    const index = users.findIndex((u) => u.email.toLowerCase() === userObj.email.toLowerCase());
    if (index >= 0) {
      users[index] = userObj;
    } else {
      users.push(userObj);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    state.currentUser = userObj;
    saveState();
  }

  function updateStatusUI() {
    if (!botStatusText || !statusDot) return;
    if (state.maintenance) {
      botStatusText.textContent = "Modo mantenimiento activo";
      statusDot.classList.add("maintenance");
    } else {
      botStatusText.textContent = "En línea • Listo para responder";
      statusDot.classList.remove("maintenance");
    }
  }

  function addMessage(text, sender = "bot") {
    const div = document.createElement("div");
    div.className = `msg ${sender === "user" ? "msg-user" : "msg-bot"}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function setQuickButtons(options) {
    quickReplies.innerHTML = "";
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        handleUserMessage(opt.value || opt.label);
      });
      quickReplies.appendChild(btn);
    });
  }

  function showMainMenu() {
    state.step = null;
    state.editField = null;
    addMessage(
      "Menú Principal de Jermain González:\nSelecciona una opción o escribe un comando (/misdatos, /editar, /admin, /ayuda)."
    );
    setQuickButtons([
      { label: "Sobre Mí", value: "Sobre Mí" },
      { label: "Free Fire Competitivo", value: "Free Fire Competitivo" },
      { label: "Metas", value: "Metas" },
      { label: "Mis Datos (/misdatos)", value: "/misdatos" },
      { label: "Editar Datos (/editar)", value: "/editar" },
      { label: "Redes Sociales", value: "Redes Sociales" }
    ]);
  }

  function startRegistration() {
    state.step = "reg_name";
    state.tempUser = {};
    addMessage(
      "¡Hola! Bienvenido al asistente oficial de Jermain González.\nPara continuar, completemos tu registro rápido (5 pasos).\n\nPaso 1/5: Escribe tu nombre completo:"
    );
    setQuickButtons([{ label: "Cancelar", value: "/cancelar" }]);
  }

  function handleRegistrationStep(text) {
    if (text.toLowerCase() === "/cancelar") {
      state.step = null;
      addMessage("Proceso cancelado.");
      setQuickButtons([{ label: "Iniciar (/start)", value: "/start" }]);
      return;
    }

    if (state.step === "reg_name") {
      if (text.length < 3) {
        addMessage("Por favor ingresa un nombre válido (mínimo 3 caracteres).");
        return;
      }
      state.tempUser.name = text;
      state.step = "reg_email";
      addMessage("Paso 2/5: Escribe tu correo electrónico:");
      return;
    }

    if (state.step === "reg_email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(text)) {
        addMessage("Correo no válido. Ejemplo: usuario@correo.com");
        return;
      }
      state.tempUser.email = text;
      state.step = "reg_age";
      addMessage("Paso 3/5: Escribe tu edad (en números):");
      return;
    }

    if (state.step === "reg_age") {
      const age = Number(text);
      if (!Number.isInteger(age) || age < 10 || age > 100) {
        addMessage("Ingresa una edad válida entre 10 y 100.");
        return;
      }
      state.tempUser.age = age;
      state.step = "reg_phone";
      addMessage("Paso 4/5: Escribe tu número de teléfono:");
      return;
    }

    if (state.step === "reg_phone") {
      if (text.length < 7) {
        addMessage("Ingresa un número de teléfono válido.");
        return;
      }
      state.tempUser.phone = text;
      state.step = "reg_reason";
      addMessage("Paso 5/5: ¿Cuál es tu motivo de contacto? (Ej. Proyecto web, Free Fire, Consulta académica)");
      return;
    }

    if (state.step === "reg_reason") {
      state.tempUser.reason = text;
      state.tempUser.date = new Date().toLocaleString("es-VE");
      saveUser(state.tempUser);
      state.step = null;

      addMessage(
        `Registro completado con éxito:\n• Nombre: ${state.currentUser.name}\n• Correo: ${state.currentUser.email}\n• Edad: ${state.currentUser.age}\n• Teléfono: ${state.currentUser.phone}\n• Motivo: ${state.currentUser.reason}`
      );
      showMainMenu();
    }
  }

  function handleEditStep(text) {
    if (text.toLowerCase() === "/cancelar") {
      state.step = null;
      state.editField = null;
      addMessage("Edición cancelada.");
      showMainMenu();
      return;
    }

    if (!state.currentUser) {
      state.step = null;
      startRegistration();
      return;
    }

    if (state.editField === "age") {
      const age = Number(text);
      if (!Number.isInteger(age) || age < 10 || age > 100) {
        addMessage("Edad inválida. Ingresa un número entre 10 y 100:");
        return;
      }
      state.currentUser.age = age;
    } else if (state.editField === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        addMessage("Correo inválido. Ingresa un correo válido:");
        return;
      }
      state.currentUser.email = text;
    } else {
      state.currentUser[state.editField] = text;
    }

    saveUser(state.currentUser);
    state.step = null;
    state.editField = null;
    addMessage("Dato actualizado correctamente.");
    showMainMenu();
  }

  function handleUserMessage(rawText) {
    const text = rawText.trim();
    if (!text) return;

    addMessage(text, "user");
    const lower = text.toLowerCase();

    // Comandos de administración disponibles siempre
    if (lower === "/admin") {
      const users = getUsers();
      addMessage(
        `Panel de Administración:\n• Usuarios registrados en este navegador: ${users.length}\n• Modo mantenimiento: ${state.maintenance ? "ACTIVADO" : "DESACTIVADO"}`
      );
      setQuickButtons([
        { label: "Ver lista de usuarios", value: "admin_list" },
        {
          label: state.maintenance ? "Desactivar Mantenimiento" : "Activar Mantenimiento",
          value: "admin_toggle_maint"
        },
        { label: "Volver al menú", value: "menu" }
      ]);
      return;
    }

    if (lower === "admin_list") {
      const users = getUsers();
      if (users.length === 0) {
        addMessage("Aún no hay usuarios registrados.");
      } else {
        const summary = users
          .map((u, idx) => `${idx + 1}. ${u.name} (${u.email}) — ${u.reason}`)
          .join("\n");
        addMessage(`Usuarios registrados:\n${summary}`);
      }
      return;
    }

    if (lower === "admin_toggle_maint") {
      state.maintenance = !state.maintenance;
      saveState();
      updateStatusUI();
      addMessage(
        `Modo mantenimiento ${state.maintenance ? "ACTIVADO" : "DESACTIVADO"}.`
      );
      return;
    }

    // Bloqueo si el modo mantenimiento está activo
    if (state.maintenance) {
      addMessage(
        "El asistente se encuentra temporalmente en mantenimiento. Intenta más tarde o usa /admin para desactivarlo."
      );
      setQuickButtons([{ label: "Panel /admin", value: "/admin" }]);
      return;
    }

    // Flujos activos de registro o edición
    if (state.step && state.step.startsWith("reg_")) {
      handleRegistrationStep(text);
      return;
    }

    if (state.step === "edit_value") {
      handleEditStep(text);
      return;
    }

    // Comandos generales
    if (lower === "/start" || lower === "hola" || lower === "iniciar") {
      if (state.currentUser) {
        addMessage(`¡Hola de nuevo, ${state.currentUser.name}! Ya estás registrado.`);
        showMainMenu();
      } else {
        startRegistration();
      }
      return;
    }

    if (lower === "/ayuda" || lower === "ayuda") {
      addMessage(
        "Comandos disponibles:\n• /start — Iniciar o ver menú principal\n• /misdatos — Ver tu registro actual\n• /editar — Modificar tus datos\n• /admin — Panel de administración y mantenimiento\n• /cancelar — Cancelar acción actual"
      );
      return;
    }

    if (lower === "/misdatos") {
      if (!state.currentUser) {
        addMessage("Aún no tienes datos registrados. Vamos a registrarte:");
        startRegistration();
      } else {
        addMessage(
          `Tus datos registrados:\n• Nombre: ${state.currentUser.name}\n• Correo: ${state.currentUser.email}\n• Edad: ${state.currentUser.age}\n• Teléfono: ${state.currentUser.phone}\n• Motivo: ${state.currentUser.reason}`
        );
        setQuickButtons([
          { label: "Editar datos", value: "/editar" },
          { label: "Menú principal", value: "menu" }
        ]);
      }
      return;
    }

    if (lower === "/editar") {
      if (!state.currentUser) {
        addMessage("Primero debes registrarte con /start.");
        startRegistration();
        return;
      }
      addMessage("¿Qué dato deseas editar?");
      setQuickButtons([
        { label: "Nombre", value: "edit_name" },
        { label: "Correo", value: "edit_email" },
        { label: "Edad", value: "edit_age" },
        { label: "Teléfono", value: "edit_phone" },
        { label: "Motivo", value: "edit_reason" }
      ]);
      return;
    }

    if (lower.startsWith("edit_")) {
      const field = lower.replace("edit_", "");
      const labels = {
        name: "nuevo nombre completo",
        email: "nuevo correo electrónico",
        age: "nueva edad",
        phone: "nuevo teléfono",
        reason: "nuevo motivo de contacto"
      };
      if (labels[field]) {
        state.step = "edit_value";
        state.editField = field;
        addMessage(`Escribe tu ${labels[field]}:`);
        setQuickButtons([{ label: "Cancelar", value: "/cancelar" }]);
      }
      return;
    }

    // Opciones del menú
    if (lower === "menu" || lower === "menú") {
      showMainMenu();
      return;
    }

    if (lower === "sobre mí" || lower === "sobre mi") {
      addMessage(
        "Soy Jermain González, estudiante de TSU en Análisis y Diseño de Sistemas en Caracas, Venezuela. Desarrollo páginas web en HTML, CSS y JavaScript, y trabajo con bases de datos y Python."
      );
      return;
    }

    if (lower === "free fire competitivo" || lower === "free fire") {
      addMessage(
        "Compito en Free Fire en el rol de Soporte junto a mi escuadra, enfocado en precisión, comunicación y estrategia de torneo."
      );
      return;
    }

    if (lower === "metas") {
      addMessage(
        "Mis metas principales son graduarme como TSU en Análisis y Diseño de Sistemas, seguir creando soluciones de software y competir al máximo nivel en Free Fire."
      );
      return;
    }

    if (lower === "redes sociales" || lower === "redes") {
      addMessage(
        "Mis redes oficiales están en la sección de abajo:\n• Instagram: @jermaxn.dg\n• TikTok: @jermain.gonzalez"
      );
      return;
    }

    // Respuesta por defecto si no coincide con un comando
    addMessage(
      "No reconocí ese comando. Escribe /start para comenzar, /ayuda para ver los comandos o selecciona una opción:"
    );
    setQuickButtons([
      { label: "/start", value: "/start" },
      { label: "/ayuda", value: "/ayuda" },
      { label: "Menú", value: "menu" }
    ]);
  }

  chatForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = chatInput.value;
    chatInput.value = "";
    handleUserMessage(value);
  });

  resetChatBtn?.addEventListener("click", () => {
    chatMessages.innerHTML = "";
    state.step = null;
    state.editField = null;
    initChat();
  });

  function initChat() {
    updateStatusUI();
    addMessage(
      "¡Hola! Soy el asistente virtual de Jermain González en la web.\nPresiona /start o escribe un comando para comenzar."
    );
    setQuickButtons([
      { label: "Iniciar (/start)", value: "/start" },
      { label: "Ayuda (/ayuda)", value: "/ayuda" },
      { label: "Sobre Mí", value: "Sobre Mí" }
    ]);
  }

  initChat();
});
      
