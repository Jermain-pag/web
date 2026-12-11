document.addEventListener("DOMContentLoaded", () => {
  // Año automático en el footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Protección básica en enlaces externos
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    const rel = (link.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
    if (!rel.includes("noopener")) rel.push("noopener");
    if (!rel.includes("noreferrer")) rel.push("noreferrer");
    link.setAttribute("rel", rel.join(" "));
  });

  // Elementos de la burbuja y chat IA
  const aiPanel = document.getElementById("aiChatPanel");
  const aiBubbleBtn = document.getElementById("aiBubbleBtn");
  const openBubbleTopBtn = document.getElementById("openBubbleTopBtn");
  const openBubbleHeroBtn = document.getElementById("openBubbleHeroBtn");
  const closeAiChatBtn = document.getElementById("closeAiChatBtn");
  const clearAiChatBtn = document.getElementById("clearAiChatBtn");
  const aiMessages = document.getElementById("aiMessages");
  const aiSuggestions = document.getElementById("aiSuggestions");
  const aiForm = document.getElementById("aiForm");
  const aiInput = document.getElementById("aiInput");

  // Base de conocimiento de Jermain González y dominios temáticos
  const knowledgeBase = [
    {
      id: "quien_es_jermain",
      keywords: [
        "jermain",
        "quien eres",
        "quién eres",
        "sobre ti",
        "sobre el",
        "sobre él",
        "perfil",
        "biografia",
        "biografía",
        "de donde eres",
        "donde vives",
        "caracas",
        "venezuela",
        "presentate",
        "preséntate"
      ],
      answer:
        "Soy el asistente IA de Jermain González. Jermain vive en Caracas, Venezuela, estudia TSU en Análisis y Diseño de Sistemas, desarrolla páginas web en HTML, CSS y JavaScript, y compite en Free Fire en el rol de Soporte."
    },
    {
      id: "soporte_ff",
      keywords: [
        "soporte",
        "support",
        "rol soporte",
        "jugador soporte",
        "que hace un soporte",
        "qué hace un soporte",
        "cobertura",
        "apoyo"
      ],
      answer:
        "En Free Fire competitivo, el rol de Soporte protege la retaguardia y los flancos de la escuadra, da fuego de cobertura cuando los rushers avanzan, gestiona curaciones/paredes/utilidad, lee las rotaciones y ayuda a mantener la calma y comunicación del equipo."
    },
    {
      id: "rusher_ff",
      keywords: [
        "rusher",
        "rushear",
        "rush",
        "entrada",
        "entry",
        "asalto",
        "corta distancia",
        "que es un rusher",
        "qué es un rusher"
      ],
      answer:
        "En Free Fire, el Rusher es el jugador de vanguardia o asalto especializado en combate cercano y presión directa. Su función es abrir espacio, tomar ángulos agresivos y generar knockdowns apoyado por la cobertura, la información y el respaldo del Soporte."
    },
    {
      id: "comparacion_roles",
      keywords: [
        "diferencia entre soporte y rusher",
        "soporte y rusher",
        "rusher y soporte",
        "comparar roles",
        "roles en free fire"
      ],
      answer:
        "La diferencia clave en Free Fire está en el tempo y la posición:\n• Rusher: va al frente, presiona en corta distancia y busca abrir la jugada.\n• Soporte: cubre flancos, respalda el avance, administra recursos/utilidad y ordena la rotación de la escuadra."
    },
    {
      id: "free_fire",
      keywords: [
        "free fire",
        "ff",
        "competitivo",
        "escuadra",
        "torneo",
        "rotacion",
        "rotación",
        "sensibilidad",
        "franco",
        "francotirador",
        "sniper",
        "juego"
      ],
      answer:
        "Free Fire es un battle royale donde el juego competitivo depende mucho más que de pegar tiros: exige lectura de zona, rotaciones limpias, comunicación constante y roles bien definidos (como Rusher y Soporte). Jermain juega como Soporte y practica precisión y estrategia de equipo."
    },
    {
      id: "analisis_sistemas",
      keywords: [
        "analisis",
        "análisis",
        "sistemas",
        "tsu",
        "carrera",
        "estudia",
        "estudiando",
        "universidad",
        "programacion",
        "programación",
        "base de datos",
        "sql",
        "redes",
        "osi"
      ],
      answer:
        "La carrera de TSU en Análisis y Diseño de Sistemas forma profesionales capaces de analizar necesidades, diseñar soluciones de software, modelar bases de datos, comprender redes y construir sistemas organizados. Jermain combina esta formación con desarrollo web (HTML, CSS y JS) y Python."
    },
    {
      id: "desarrollo_web",
      keywords: [
        "pagina",
        "página",
        "web",
        "html",
        "css",
        "javascript",
        "js",
        "codigo",
        "código",
        "portafolio",
        "github"
      ],
      answer:
        "Esta página está construida con HTML5, CSS3 y JavaScript bajo una estética oscura con acentos morado neón. La estructura separa el marcado, los estilos y la lógica interactiva del asistente."
    },
    {
      id: "redes_sociales",
      keywords: [
        "redes",
        "instagram",
        "tiktok",
        "tik tok",
        "contacto",
        "seguir",
        "social"
      ],
      answer:
        "Puedes encontrar a Jermain en Instagram como @jermaxn.dg y en TikTok como @jermain.gonzalez (también tienes los accesos directos en la sección Redes Sociales de la página)."
    },
    {
      id: "saludo",
      keywords: [
        "hola",
        "buenas",
        "hey",
        "que tal",
        "qué tal",
        "saludos",
        "inicio",
        "empezar"
      ],
      answer:
        "¡Hola! Soy la IA de Jermain González. Puedo contarte sobre él, qué es el rol de Soporte o Rusher en Free Fire, cómo funciona el juego competitivo o en qué consiste la carrera de TSU en Análisis y Diseño de Sistemas."
    },
    {
      id: "ayuda",
      keywords: [
        "ayuda",
        "que sabes",
        "qué sabes",
        "temas",
        "preguntas",
        "comandos"
      ],
      answer:
        "Puedes preguntarme de forma natural sobre:\n• Quién es Jermain y su perfil\n• Qué es el rol de Soporte y qué es un Rusher en Free Fire\n• Estrategia y competitivo en Free Fire\n• Qué es la carrera de TSU en Análisis y Diseño de Sistemas\n• Redes sociales (Instagram y TikTok)"
    }
  ];

  function normalizeText(text) {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function generateAiReply(rawInput) {
    const clean = normalizeText(rawInput);
    if (!clean) {
      return "Escribe una pregunta sobre Jermain, Free Fire, Soporte, Rusher o Análisis y Diseño de Sistemas.";
    }

    // Caso especial combinado
    if (clean.includes("soporte") && clean.includes("rusher")) {
      return knowledgeBase.find((item) => item.id === "comparacion_roles").answer;
    }

    let bestMatch = null;
    let bestScore = 0;

    for (const topic of knowledgeBase) {
      let score = 0;
      for (const kw of topic.keywords) {
        const normKw = normalizeText(kw);
        if (!normKw) continue;
        if (clean === normKw) {
          score += 10;
        } else if (clean.includes(normKw)) {
          score += normKw.includes(" ") ? 6 : 3;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = topic;
      }
    }

    if (bestMatch && bestScore > 0) {
      return bestMatch.answer;
    }

    return "Puedo responderte con precisión sobre Jermain González, qué es un Soporte o un Rusher en Free Fire, el entorno competitivo del juego o qué abarca la carrera de TSU en Análisis y Diseño de Sistemas. ¿Sobre cuál de esos temas quieres saber?";
  }

  function appendMessage(text, sender = "bot") {
    const bubble = document.createElement("div");
    bubble.className = `ai-msg ${sender === "user" ? "ai-msg-user" : "ai-msg-bot"}`;
    bubble.textContent = text;
    aiMessages.appendChild(bubble);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  function renderSuggestions() {
    const chips = [
      "¿Quién es Jermain?",
      "¿Qué es Soporte?",
      "¿Qué es Rusher?",
      "Free Fire competitivo",
      "Análisis y Diseño de Sistemas"
    ];
    aiSuggestions.innerHTML = "";
    chips.forEach((label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "suggestion-chip";
      btn.textContent = label;
      btn.addEventListener("click", () => {
        submitQuestion(label);
      });
      aiSuggestions.appendChild(btn);
    });
  }

  function setPanelOpen(open) {
    if (!aiPanel || !aiBubbleBtn) return;
    aiPanel.hidden = !open;
    aiBubbleBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      setTimeout(() => aiInput?.focus(), 60);
    }
  }

  function submitQuestion(questionText) {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    setPanelOpen(true);
    appendMessage(trimmed, "user");
    const reply = generateAiReply(trimmed);
    setTimeout(() => {
      appendMessage(reply, "bot");
    }, 140);
  }

  function seedWelcome() {
    aiMessages.innerHTML = "";
    appendMessage(
      "¡Hola! Soy el asistente IA de Jermain González. Pregúntame sobre su perfil, qué es Soporte o Rusher en Free Fire, o qué es TSU en Análisis y Diseño de Sistemas."
    );
    renderSuggestions();
  }

  aiBubbleBtn?.addEventListener("click", () => {
    setPanelOpen(aiPanel.hidden);
  });

  openBubbleTopBtn?.addEventListener("click", () => {
    setPanelOpen(true);
  });

  openBubbleHeroBtn?.addEventListener("click", () => {
    setPanelOpen(true);
  });

  closeAiChatBtn?.addEventListener("click", () => {
    setPanelOpen(false);
  });

  clearAiChatBtn?.addEventListener("click", () => {
    seedWelcome();
  });

  aiForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = aiInput.value;
    aiInput.value = "";
    submitQuestion(value);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && aiPanel && !aiPanel.hidden) {
      setPanelOpen(false);
    }
  });

  seedWelcome();
});  
