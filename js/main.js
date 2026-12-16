document.getElementById("year").textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- Fondo animado del hero: se pausa fuera de pantalla para ahorrar CPU/batería ----
const heroBg = document.querySelector(".hero-bg");

if (heroBg && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    heroBg.classList.toggle("is-paused", !entry.isIntersecting);
  }).observe(heroBg);
}

// ---- Aparición al hacer scroll ----
const revealEls = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && revealEls.length) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// ---- Navegación ----
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

const setMenu = (open) => {
  navLinks.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
};

navToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("click", (event) => {
  if (navLinks.classList.contains("open") && !event.target.closest(".nav")) setMenu(false);
});

const siteHeader = document.getElementById("siteHeader");
const updateHeader = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const navAnchors = document.querySelectorAll("[data-nav-link]");
const spySections = [...new Set([...navAnchors].map((link) => link.getAttribute("href")))]
  .map((href) => document.querySelector(href))
  .filter(Boolean);

if ("IntersectionObserver" in window && spySections.length) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navAnchors.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -45% 0px" }
  );

  spySections.forEach((section) => spyObserver.observe(section));
}

// ---- Brillo que sigue al mouse en las tarjetas ----
document.querySelectorAll(".card.spot").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  });
});

// ---- Contadores animados ----
const counters = document.querySelectorAll("[data-count]");

if ("IntersectionObserver" in window && counters.length && !prefersReducedMotion) {
  const animateCounter = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => counterObserver.observe(el));
}

// ---- Ventana animada de Servicios ----
const servicesMock = document.getElementById("servicesMock");

if (servicesMock) {
  const mockSlides = servicesMock.querySelectorAll("[data-mock-slide]");
  const mockTitle = servicesMock.querySelector("[data-mock-title]");
  const rotateInterval = Number(servicesMock.dataset.rotateInterval) || 4000;
  let activeMockIndex = 0;

  const mockTabs = servicesMock.querySelectorAll("[data-mock-tab]");
  const mockCard = servicesMock.closest(".bento-service-visual");
  const mockProgress = servicesMock.querySelector(".mock-progress");

  if (mockProgress) mockProgress.style.setProperty("--mock-interval", `${rotateInterval}ms`);

  const showMockSlide = (index) => {
    mockSlides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
    mockTabs.forEach((tab, i) => tab.classList.toggle("is-active", i === index));
    if (mockTitle) mockTitle.textContent = mockSlides[index].dataset.mockTitle || "";
    if (mockCard) mockCard.dataset.active = String(index);
    // Reinicia la barra de progreso para que acompañe a cada diapositiva
    if (mockProgress) {
      mockProgress.classList.remove("is-running");
      void mockProgress.offsetWidth;
      mockProgress.classList.add("is-running");
    }
  };

  showMockSlide(0);

  if (mockSlides.length > 1 && !prefersReducedMotion) {
    setInterval(() => {
      activeMockIndex = (activeMockIndex + 1) % mockSlides.length;
      showMockSlide(activeMockIndex);
    }, rotateInterval);
  }
}

// ---- Ventana de contacto (WhatsApp con mensaje listo / correo sin app) ----
const contactModal = document.getElementById("contactModal");

if (contactModal && typeof contactModal.showModal === "function") {
  const CONTACT_WHATSAPP = "527774524946";
  const CONTACT_EMAIL = "albertprztrrs@gmail.com";

  const form = document.getElementById("contactForm");
  const F = form.elements;
  const formView = document.getElementById("contactModalForm");
  const doneView = document.getElementById("contactModalDone");
  const doneTitle = document.getElementById("contactDoneTitle");
  const doneText = document.getElementById("contactDoneText");
  const doneAlt = document.getElementById("contactDoneAlt");
  const doneMailto = document.getElementById("contactDoneMailto");
  const errorBox = document.getElementById("contactFormError");
  const submitBtn = document.getElementById("contactSubmit");
  const submitLabel = submitBtn.querySelector(".contact-submit-label");
  const channelBtns = contactModal.querySelectorAll("[data-channel]");
  const topicChips = contactModal.querySelectorAll("[data-topic]");
  let channel = "whatsapp";

  const setChannel = (value) => {
    channel = value;
    const isEmail = value === "email";
    contactModal.classList.toggle("is-email", isEmail);
    channelBtns.forEach((btn) => btn.setAttribute("aria-selected", String(btn.dataset.channel === value)));
    submitLabel.textContent = isEmail ? "Enviar correo" : "Abrir WhatsApp con mi mensaje";
    hideError();
  };

  const showError = (html) => {
    errorBox.innerHTML = html;
    errorBox.hidden = false;
  };

  const hideError = () => {
    errorBox.hidden = true;
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
  };

  const openContact = (value) => {
    setChannel(value);
    formView.hidden = false;
    doneView.hidden = true;
    contactModal.showModal();
    setTimeout(() => F.name.focus(), 50);
  };

  const closeContact = () => contactModal.close();

  // Los enlaces de WhatsApp y correo de la página abren la ventana
  // (si el JS no carga, siguen funcionando como enlaces normales).
  document.querySelectorAll("[data-contact]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openContact(link.dataset.contact);
    });
  });

  channelBtns.forEach((btn) => btn.addEventListener("click", () => setChannel(btn.dataset.channel)));

  contactModal.querySelectorAll("[data-modal-close]").forEach((btn) => btn.addEventListener("click", closeContact));

  // Clic fuera de la caja cierra la ventana
  contactModal.addEventListener("click", (event) => {
    if (event.target === contactModal) closeContact();
  });

  const topicGroup = contactModal.querySelector(".topic-chips");

  topicChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      topicGroup.classList.remove("is-invalid");
      const selected = !chip.classList.contains("is-selected");
      topicChips.forEach((c) => c.classList.remove("is-selected"));
      chip.classList.toggle("is-selected", selected);
      const msg = F.message;
      const topics = [...topicChips].map((c) => c.dataset.topic);
      // Reemplaza el tema anterior si el mensaje todavía empieza con uno
      const current = topics.find((t) => msg.value.startsWith(t));
      const rest = current ? msg.value.slice(current.length).trimStart() : msg.value;
      msg.value = selected ? `${chip.dataset.topic}${rest ? ` ${rest}` : " "}` : rest;
      msg.focus();
      msg.setSelectionRange(msg.value.length, msg.value.length);
    });
  });

  const validate = () => {
    hideError();
    const missing = [];
    const name = F.name.value.trim();
    const message = F.message.value.trim();
    const chip = contactModal.querySelector(".topic-chip.is-selected");
    // Lo que escribió además de la frase del tema (debe explicar qué necesita)
    const detail = chip && message.startsWith(chip.dataset.topic) ? message.slice(chip.dataset.topic.length).trim() : message;
    const problems = [];
    if (!name) {
      missing.push(F.name);
      problems.push("tu nombre");
    }
    if (!chip) {
      missing.push(topicGroup);
      problems.push("qué necesitas (elige una opción)");
    }
    if (detail.length < 15) {
      missing.push(F.message);
      problems.push("en el mensaje, cuéntame con más detalle lo que necesitas");
    }
    if (missing.length) {
      missing.forEach((el) => el.classList.add("is-invalid"));
      (missing[0] === topicGroup ? topicChips[0] : missing[0]).focus();
      showError(`Falta: ${problems.join("; ")}.`);
      return null;
    }
    return { name, message, subject: chip.dataset.subject };
  };

  const showDone = (title, text, mailto) => {
    doneTitle.textContent = title;
    doneText.textContent = text;
    doneAlt.hidden = !mailto;
    if (mailto) doneMailto.href = mailto;
    formView.hidden = true;
    doneView.hidden = false;
  };

  const resetForm = () => {
    form.reset();
    topicChips.forEach((c) => c.classList.remove("is-selected"));
  };

  // El correo lo envía el visitante desde su propia cuenta:
  // te llega como cualquier otro correo, con su nombre y su dirección.
  const emailLinks = ({ name, message, subject: topic }) => {
    const subject = encodeURIComponent(`${topic} — ${name}`);
    const body = encodeURIComponent(`Hola Alberto:\n\n${message}\n\n${name}`);
    return {
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}&su=${subject}&body=${body}`,
      mailto: `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`,
    };
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (F._honey.value) return; // bot
    const data = validate();
    if (!data) return;

    if (channel === "whatsapp") {
      const text = `Hola Alberto, soy ${data.name}. ${data.message}`;
      window.open(`https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      showDone("¡Listo! Se abrió WhatsApp", "Tu mensaje ya está escrito en el chat. Solo presiona enviar en WhatsApp.");
    } else {
      const links = emailLinks(data);
      window.open(links.gmail, "_blank", "noopener");
      showDone("¡Listo! Se abrió tu correo", "Tu mensaje ya está escrito. Solo presiona «Enviar» en Gmail.", links.mailto);
    }
    resetForm();
  });
}

const chatbot = document.getElementById("chatbot");

if (chatbot) {
  const chatbotToggle = document.getElementById("chatbotToggle");
  const chatbotClose = document.getElementById("chatbotClose");
  const chatbotMessages = document.getElementById("chatbotMessages");
  const chatbotScroll = document.getElementById("chatbotScroll");
  const chatbotBadge = document.getElementById("chatbotBadge");
  const chatbotForm = document.getElementById("chatbotForm");
  const chatbotInput = document.getElementById("chatbotInput");
  const chatbotSend = document.getElementById("chatbotSend");
  const chatbotReset = document.getElementById("chatbotReset");
  const chatbotTeaser = document.getElementById("chatbotTeaser");
  const chatbotTeaserOpen = document.getElementById("chatbotTeaserOpen");
  const chatbotTeaserClose = document.getElementById("chatbotTeaserClose");

  const WHATSAPP_NUMBER = "527774524946";
  const HISTORY_KEY = "chatbot-history";
  const SEEN_KEY = "chatbot-seen";
  const LEAD_KEY = "chatbot-lead";

  // ---- Datos editables para respuestas concretas ----
  // Precio de referencia: escribe por ejemplo "$4,000 MXN" para que el bot lo mencione; null lo omite.
  const PRICE_FROM = null;
  const LEAD_STEPS = [
    {
      key: "tipo",
      label: "Proyecto",
      q: "<strong>1/3</strong> · ¿Qué tipo de proyecto necesitas?",
      options: ["Sitio web", "Tienda en línea", "Sistema administrativo", "Mantenimiento", "Otro"],
    },
    {
      key: "presupuesto",
      label: "Presupuesto",
      q: "<strong>2/3</strong> · ¿Tienes un presupuesto aproximado?",
      options: ["Menos de $5,000 MXN", "Más de $5,000 MXN", "Aún no lo sé"],
      // Opción para que el usuario escriba su propia cantidad en el campo de texto.
      custom: { label: "Escribir otra cantidad", placeholder: "Ej. $8,000 MXN" },
    },
    {
      key: "fecha",
      label: "Para cuándo",
      q: "<strong>3/3</strong> · ¿Para cuándo lo necesitas?",
      options: ["Lo antes posible", "En 1 mes", "En 2–3 meses", "Solo estoy explorando"],
    },
  ];

  // Envía eventos a Google Analytics / Tag Manager si están instalados en la página.
  const track = (name, params = {}) => {
    try {
      if (typeof window.gtag === "function") window.gtag("event", name, params);
      if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: name, ...params });
    } catch (e) { /* analítica no disponible */ }
  };

  const storage = {
    get(key) {
      try { return sessionStorage.getItem(key); } catch (e) { return null; }
    },
    set(key, value) {
      try { sessionStorage.setItem(key, value); } catch (e) { /* almacenamiento no disponible */ }
    },
  };

  const whatsappLink = (text, label = "WhatsApp") => {
    const query = text ? `?text=${encodeURIComponent(text)}` : "";
    return `<a href="https://wa.me/${WHATSAPP_NUMBER}${query}" target="_blank" rel="noopener">${label}</a>`;
  };

  // keywords: raíces que deben coincidir con el inicio de alguna palabra del mensaje (1 punto).
  // phrases: frases completas (2 puntos). weight multiplica los puntos de temas que indican intención
  // (precio, plazos), para que "¿cuánto cuesta una página?" gane sobre "servicios". Gana la FAQ con más puntos.
  const FAQ = {
    servicios: {
      label: "Servicios",
      q: "¿Qué servicios ofreces?",
      a: 'Ofrezco desarrollo de sitios web responsivos, sistemas administrativos (ABM/CRUD) y mantenimiento continuo. Mira el detalle en <a href="#servicios">Servicios</a>.',
      keywords: ["servicio", "ofrec", "desarroll", "sistema", "pagina", "sitio", "web", "mantenimiento", "tienda"],
      phrases: ["que haces", "a que te dedicas", "que ofreces"],
      related: ["precio", "plazos", "portafolio"],
      cta: true,
    },
    precio: {
      label: "Precios",
      q: "¿Cuánto cuesta un sitio web?",
      a: `${PRICE_FROM ? `Los sitios web parten desde <strong>${PRICE_FROM}</strong>; el` : "El"} precio final depende del alcance (número de páginas, funcionalidades e integraciones). Responde 3 preguntas rápidas y Alberto te envía una cotización sin compromiso.`,
      cta: true,
      keywords: ["precio", "cuesta", "costo", "coste", "presupuesto", "cotiza", "cobra", "tarifa", "pagar", "pago"],
      phrases: ["cuanto sale", "cuanto vale"],
      related: ["plazos", "servicios", "contacto"],
      weight: 2,
    },
    plazos: {
      label: "Plazos",
      q: "¿Cuánto tarda un proyecto?",
      a: "Un sitio web simple suele tomar entre <strong>1 y 3 semanas</strong>; una tienda o un sistema administrativo, más, según sus funciones. Cuéntame tu proyecto y te doy un plazo estimado.",
      cta: true,
      keywords: ["tarda", "plazo", "demora", "entrega", "duracion", "dura", "semana", "rapido", "urgente"],
      phrases: ["cuanto tiempo", "para cuando"],
      related: ["precio", "servicios", "contacto"],
      weight: 2,
    },
    tecnologias: {
      label: "Tecnología",
      q: "¿Qué tecnologías usas?",
      a: 'Trabajo con Java, PHP, Python, JavaScript, HTML, CSS y Bootstrap, entre otras. Puedes ver el detalle completo en <a href="#habilidades">Habilidades</a>.',
      keywords: ["tecnologi", "lenguaje", "stack", "framework", "java", "php", "python", "javascript", "html", "css", "bootstrap", "herramienta"],
      phrases: ["con que trabajas", "que usas"],
      related: ["portafolio", "servicios"],
    },
    contacto: {
      label: "Contacto",
      q: "¿Cómo te contacto?",
      a: 'Por WhatsApp al (+52) 777 452 4946, por correo a albertprztrrs@gmail.com, o desde la sección <a href="#contacto">Contacto</a>.',
      keywords: ["contact", "email", "correo", "mail", "telefono", "numero", "whatsapp", "llamar", "llamo"],
      phrases: ["como te encuentro", "donde te escribo"],
      related: ["precio", "portafolio"],
    },
    portafolio: {
      label: "Portafolio",
      q: "Ver portafolio",
      a: 'Tengo varios proyectos documentados, como un sistema de emergencias en tiempo real y más. Mira el <a href="#portafolio">Portafolio</a> completo.',
      keywords: ["portafolio", "portfolio", "proyecto", "ejemplo", "muestra", "experiencia", "cliente"],
      phrases: ["trabajos anteriores", "que has hecho"],
      related: ["servicios", "tecnologias"],
    },
  };

  const SMALL_TALK = [
    {
      keywords: ["hola", "buenas", "buenos dias", "buenas tardes", "buenas noches", "hey", "saludos", "que tal"],
      a: "¡Hola! 😊 ¿En qué te puedo ayudar? Puedo contarte sobre servicios, precios, plazos o cómo contactar a Alberto.",
      related: ["servicios", "precio", "contacto"],
    },
    {
      keywords: ["gracias", "genial", "perfecto", "excelente", "ok", "listo", "entendido"],
      a: `¡Con gusto! Si quieres avanzar con tu proyecto, escríbele a Alberto por ${whatsappLink("Hola Alberto, me interesa cotizar un proyecto.")}.`,
      related: ["precio", "portafolio"],
    },
    {
      keywords: ["adios", "chao", "bye", "hasta luego", "nos vemos"],
      a: "¡Hasta pronto! 👋 Aquí estaré si tienes otra pregunta.",
    },
  ];

  const normalize = (str) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(new RegExp("[\\u0300-\\u036f]", "g"), "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const escapeHtml = (str) =>
    str.replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));

  const hasPhrase = (normalized, phrase) => ` ${normalized} `.includes(` ${phrase} `);

  const matchFaq = (text) => {
    const normalized = normalize(text);
    const tokens = normalized.split(" ").filter(Boolean);
    let bestKey = null;
    let bestScore = 0;

    Object.entries(FAQ).forEach(([key, item]) => {
      let score = 0;
      item.keywords.forEach((kw) => {
        if (tokens.some((t) => t.startsWith(kw))) score += item.weight || 1;
      });
      item.phrases.forEach((ph) => {
        if (hasPhrase(normalized, ph)) score += 2 * (item.weight || 1);
      });
      if (score > bestScore) {
        bestKey = key;
        bestScore = score;
      }
    });

    return bestKey;
  };

  const matchSmallTalk = (text) => {
    const normalized = normalize(text);
    // Solo mensajes cortos, para no tapar preguntas reales.
    if (normalized.split(" ").length > 5) return null;
    return SMALL_TALK.find((st) => st.keywords.some((kw) => hasPhrase(normalized, kw)));
  };

  // Intención clara de contratar: arranca el cuestionario de cotización.
  const QUOTE_PHRASES = [
    "quiero una pagina", "quiero un sitio", "quiero una tienda", "quiero un sistema",
    "necesito una pagina", "necesito un sitio", "necesito una tienda", "necesito un sistema",
  ];
  const wantsQuote = (text) => {
    const normalized = normalize(text);
    const tokens = normalized.split(" ");
    return (
      tokens.some((t) => t.startsWith("cotiz") || t.startsWith("contrat")) ||
      QUOTE_PHRASES.some((ph) => hasPhrase(normalized, ph))
    );
  };

  // ---- Mensajes e historial ----
  const BOT_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>';

  let history = [];
  let lastUserRow = null;

  // Deja la última pregunta del usuario arriba y la respuesta justo debajo
  // (si el contenido es corto, el navegador limita el scroll al final).
  const scrollToLatest = () => {
    if (!chatbotScroll) return;
    if (!lastUserRow) {
      chatbotScroll.scrollTop = 0;
      return;
    }
    const offset =
      lastUserRow.getBoundingClientRect().top - chatbotScroll.getBoundingClientRect().top;
    chatbotScroll.scrollTo({ top: chatbotScroll.scrollTop + offset - 14, behavior: "smooth" });
  };

  const renderMessage = (html, sender, extraClass = "") => {
    const row = document.createElement("div");
    row.className = `chatbot-row chatbot-row-${sender}`;
    if (sender === "bot") {
      row.innerHTML = `<span class="chatbot-row-avatar" aria-hidden="true">${BOT_ICON}</span>`;
    }
    const bubble = document.createElement("div");
    bubble.className = `chatbot-msg chatbot-msg-${sender} ${extraClass}`.trim();
    bubble.innerHTML = html;
    row.appendChild(bubble);
    chatbotMessages.appendChild(row);
    if (sender === "user") lastUserRow = row;
    scrollToLatest();
    return row;
  };

  const setConversationState = () => {
    chatbot.classList.toggle("has-conversation", history.length > 0);
  };

  const addMessage = (html, sender) => {
    history.push({ html, sender });
    storage.set(HISTORY_KEY, JSON.stringify(history.slice(-40)));
    setConversationState();
    renderMessage(html, sender);
  };

  try {
    const saved = JSON.parse(storage.get(HISTORY_KEY));
    if (Array.isArray(saved)) {
      history = saved;
      history.forEach((m) => renderMessage(m.html, m.sender));
    }
  } catch (e) {
    history = [];
  }
  setConversationState();

  const followUpHtml = (keys) =>
    `<div class="chatbot-followup"><span class="chatbot-followup-title">¿Algo más?</span>${keys
      .map((k) => `<button type="button" class="chatbot-followup-chip" data-faq="${k}">${FAQ[k].label}</button>`)
      .join("")}</div>`;

  let replyTimer = null;
  let typingRow = null;
  const isReplying = () => replyTimer !== null;

  const QUOTE_CTA_HTML =
    '<button type="button" class="chatbot-cta" data-action="cotizar">Cotizar mi proyecto</button>';

  const answerWith = (answerHtml, relatedKeys = [], { cta = false } = {}) => {
    typingRow = renderMessage("<span></span><span></span><span></span>", "bot", "chatbot-msg-typing");

    replyTimer = setTimeout(() => {
      typingRow.remove();
      typingRow = null;
      replyTimer = null;
      let html = answerHtml;
      if (cta) html += QUOTE_CTA_HTML;
      if (relatedKeys.length) html += followUpHtml(relatedKeys);
      addMessage(html, "bot");
    }, 650);
  };

  const answerFaq = (key) => {
    const item = FAQ[key];
    // Durante el cuestionario no se repite el botón de cotizar.
    answerWith(item.a, item.related, { cta: item.cta && !lead });
  };

  const askFaq = (key) => {
    const item = FAQ[key];
    if (!item || isReplying()) return;
    addMessage(escapeHtml(item.q), "user");
    answerFaq(key);
  };

  // ---- Cuestionario de cotización (3 preguntas -> mensaje de WhatsApp) ----
  let lead = null; // { step: número de pregunta, data: { tipo, presupuesto, fecha } }
  try {
    const savedLead = JSON.parse(storage.get(LEAD_KEY));
    if (savedLead && Number.isInteger(savedLead.step) && LEAD_STEPS[savedLead.step]) lead = savedLead;
  } catch (e) {
    lead = null;
  }

  const saveLead = () => storage.set(LEAD_KEY, JSON.stringify(lead));

  const leadQuestionHtml = (stepIndex) => {
    const step = LEAD_STEPS[stepIndex];
    const chips = step.options
      .map((opt) => {
        const safe = escapeHtml(opt);
        return `<button type="button" class="chatbot-followup-chip" data-lead-step="${stepIndex}" data-lead-value="${safe}">${safe}</button>`;
      })
      .join("");
    const customChip = step.custom
      ? `<button type="button" class="chatbot-followup-chip" data-action="lead-escribir" data-lead-step="${stepIndex}">${escapeHtml(step.custom.label)}</button>`
      : "";
    return `${step.q}<div class="chatbot-followup">${chips}${customChip}<button type="button" class="chatbot-followup-chip chatbot-chip-muted" data-action="cancelar-cotizacion">Cancelar</button></div>`;
  };

  const startQuote = (userText = "Quiero cotizar mi proyecto") => {
    if (isReplying()) return;
    addMessage(escapeHtml(userText), "user");
    lead = { step: 0, data: {} };
    saveLead();
    track("chatbot_lead_start");
    answerWith(
      `¡Genial! Te hago 3 preguntas rápidas para que Alberto te envíe una cotización.<br><br>${leadQuestionHtml(0)}`
    );
  };

  const cancelQuote = () => {
    if (!lead || isReplying()) return;
    restoreInputPlaceholder();
    lead = null;
    storage.set(LEAD_KEY, "null");
    addMessage("Cancelar", "user");
    answerWith("Sin problema, cancelé la cotización. ¿Te ayudo con algo más?", ["servicios", "precio", "portafolio"]);
  };

  const finishQuote = () => {
    const rows = LEAD_STEPS.map((s) => ({ label: s.label, value: lead.data[s.key] || "—" }));
    const message = [
      "Hola Alberto, me interesa cotizar un proyecto.",
      ...rows.map((r) => `• ${r.label}: ${r.value}`),
    ].join("\n");
    const summary = rows
      .map((r) => `<li><span>${escapeHtml(r.label)}</span>${escapeHtml(r.value)}</li>`)
      .join("");

    track("chatbot_lead_complete", { ...lead.data });
    lead = null;
    storage.set(LEAD_KEY, "null");

    answerWith(
      `¡Listo! Este es el resumen de tu proyecto:<ul class="chatbot-summary">${summary}</ul>` +
        "Envíalo por WhatsApp (puedes agregar detalles antes de enviarlo) y Alberto te responde con tu cotización." +
        `<a class="chatbot-cta" data-track="chatbot_lead_whatsapp" href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>`
    );
  };

  const answerLead = (value) => {
    if (!lead || isReplying()) return;
    restoreInputPlaceholder();
    const value300 = value.slice(0, 300);
    addMessage(escapeHtml(value300), "user");
    lead.data[LEAD_STEPS[lead.step].key] = value300;
    lead.step += 1;

    if (lead.step >= LEAD_STEPS.length) {
      finishQuote();
      return;
    }
    saveLead();
    answerWith(leadQuestionHtml(lead.step));
  };

  // "Escribir otra cantidad": enfoca el campo de texto con un ejemplo; lo escrito se toma como respuesta.
  const defaultPlaceholder = chatbotInput ? chatbotInput.placeholder : "";
  function restoreInputPlaceholder() {
    if (chatbotInput) chatbotInput.placeholder = defaultPlaceholder;
  }
  const writeCustomLead = (stepIndex) => {
    if (!lead || stepIndex !== lead.step || !chatbotInput) return;
    const custom = LEAD_STEPS[stepIndex].custom;
    chatbotInput.placeholder = (custom && custom.placeholder) || "Escribe tu respuesta...";
    chatbotInput.focus({ preventScroll: true });
  };

  const resetConversation = () => {
    restoreInputPlaceholder();
    clearTimeout(replyTimer);
    replyTimer = null;
    typingRow = null;
    history = [];
    lastUserRow = null;
    lead = null;
    storage.set(LEAD_KEY, "null");
    storage.set(HISTORY_KEY, "[]");
    chatbotMessages.innerHTML = "";
    setConversationState();
    scrollToLatest();
    if (chatbotInput) chatbotInput.focus({ preventScroll: true });
  };

  if (chatbotReset) chatbotReset.addEventListener("click", resetConversation);

  // ---- Abrir / cerrar ----
  let badgeTimer = null;

  const hideNudges = () => {
    clearTimeout(badgeTimer);
    if (chatbotBadge) chatbotBadge.hidden = true;
    if (chatbotTeaser) chatbotTeaser.hidden = true;
    chatbot.classList.remove("has-teaser");
    storage.set(SEEN_KEY, "1");
  };

  const isOpen = () => chatbot.classList.contains("is-open");

  const openChatbot = () => {
    chatbot.classList.add("is-open");
    chatbotToggle.setAttribute("aria-expanded", "true");
    chatbotToggle.setAttribute("aria-label", "Cerrar chat");
    hideNudges();
    // Esperar a que el panel sea visible para medir posiciones.
    requestAnimationFrame(scrollToLatest);
    if (chatbotInput) setTimeout(() => chatbotInput.focus({ preventScroll: true }), 150);
  };

  const closeChatbot = (restoreFocus = true) => {
    if (!isOpen()) return;
    chatbot.classList.remove("is-open");
    chatbotToggle.setAttribute("aria-expanded", "false");
    chatbotToggle.setAttribute("aria-label", "Abrir chat");
    if (restoreFocus) chatbotToggle.focus();
  };

  chatbotToggle.addEventListener("click", () => (isOpen() ? closeChatbot() : openChatbot()));
  chatbotClose.addEventListener("click", () => closeChatbot());
  if (chatbotTeaserOpen) chatbotTeaserOpen.addEventListener("click", openChatbot);
  if (chatbotTeaserClose) chatbotTeaserClose.addEventListener("click", hideNudges);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeChatbot();
  });

  // Aviso proactivo (globo + contador): a los 8 s o al recorrer el 35 % de la página.
  if (storage.get(SEEN_KEY) !== "1") {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.35) showNudges();
    };
    const showNudges = () => {
      clearTimeout(badgeTimer);
      window.removeEventListener("scroll", onScroll);
      if (isOpen()) return;
      if (chatbotBadge) chatbotBadge.hidden = false;
      if (chatbotTeaser) chatbotTeaser.hidden = false;
      chatbot.classList.add("has-teaser");
    };
    badgeTimer = setTimeout(showNudges, 8000);
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---- Clics: chips de preguntas (fijos y de seguimiento) y enlaces internos ----
  chatbot.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]");
    if (action) {
      if (action.dataset.action === "cotizar" && !lead) startQuote();
      if (action.dataset.action === "cancelar-cotizacion") cancelQuote();
      if (action.dataset.action === "lead-escribir") writeCustomLead(Number(action.dataset.leadStep));
      return;
    }

    // Solo cuentan las opciones de la pregunta actual (las anteriores del historial se ignoran).
    const leadChip = event.target.closest("[data-lead-value]");
    if (leadChip) {
      if (lead && Number(leadChip.dataset.leadStep) === lead.step) answerLead(leadChip.dataset.leadValue);
      return;
    }

    const tracked = event.target.closest("[data-track]");
    if (tracked) track(tracked.dataset.track);

    const chip = event.target.closest("[data-faq]");
    if (chip) {
      askFaq(chip.dataset.faq);
      return;
    }

    const link = event.target.closest(".chatbot-msg a");
    if (link && (link.getAttribute("href") || "").startsWith("#")) closeChatbot(false);
  });

  // ---- Texto libre ----
  if (chatbotForm && chatbotInput) {
    chatbotInput.addEventListener("input", () => {
      if (chatbotSend) chatbotSend.disabled = !chatbotInput.value.trim();
    });

    chatbotForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = chatbotInput.value.trim();
      if (!text || isReplying()) return;

      chatbotInput.value = "";
      if (chatbotSend) chatbotSend.disabled = true;

      // Durante el cuestionario, el texto libre es la respuesta a la pregunta actual.
      if (lead) {
        if (["cancelar", "salir", "cancela"].includes(normalize(text))) cancelQuote();
        else answerLead(text);
        return;
      }

      if (wantsQuote(text)) {
        startQuote(text);
        return;
      }

      addMessage(escapeHtml(text), "user");

      const matchedKey = matchFaq(text);
      if (matchedKey) {
        answerFaq(matchedKey);
        return;
      }

      const smallTalk = matchSmallTalk(text);
      if (smallTalk) {
        answerWith(smallTalk.a, smallTalk.related);
        return;
      }

      // Registra lo que el bot no entendió para saber qué temas agregar.
      track("chatbot_unmatched", { question: text.slice(0, 100) });

      answerWith(
        `No estoy seguro de haber entendido, pero puedo ayudarte con servicios, precios, plazos, tecnologías o contacto. También puedes enviarle tu pregunta directo a Alberto por ${whatsappLink(`Hola Alberto, tengo una consulta: ${text}`)}.`,
        ["servicios", "precio", "contacto"],
        { cta: true }
      );
    });
  }
}
