document.getElementById("year").textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  const showMockSlide = (index) => {
    mockSlides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
    if (mockTitle) mockTitle.textContent = mockSlides[index].dataset.mockTitle || "";
  };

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
  const emailOnly = contactModal.querySelectorAll("[data-email-only]");
  let channel = "whatsapp";

  const setChannel = (value) => {
    channel = value;
    const isEmail = value === "email";
    contactModal.classList.toggle("is-email", isEmail);
    channelBtns.forEach((btn) => btn.setAttribute("aria-selected", String(btn.dataset.channel === value)));
    emailOnly.forEach((el) => (el.hidden = !isEmail));
    F.email.required = isEmail;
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
    if (channel === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(F.email.value.trim())) {
      missing.push(F.email);
      problems.push("un correo válido para poder responderte");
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
    return { name, message, email: F.email.value.trim(), subject: `${chip.dataset.subject} — ${name}` };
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

  // ---- Envío directo del correo ----
  // EmailJS: te llega como un correo normal (remitente = nombre del visitante,
  // "Responder" le contesta a él). Llena estos 3 datos de tu cuenta de EmailJS.
  // Mientras estén vacíos se usa FormSubmit, que también envía directo.
  const EMAILJS = {
    publicKey: "",
    serviceId: "",
    templateId: "",
  };
  const emailJsReady = Boolean(EMAILJS.publicKey && EMAILJS.serviceId && EMAILJS.templateId);

  const sendWithEmailJs = async (data) => {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: EMAILJS.serviceId,
        template_id: EMAILJS.templateId,
        user_id: EMAILJS.publicKey,
        template_params: { name: data.name, email: data.email, message: data.message, subject: data.subject },
      }),
    });
    if (!response.ok) throw new Error(await response.text());
  };

  const sendWithFormSubmit = async (data) => {
    const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        Nombre: data.name,
        Correo: data.email,
        Mensaje: data.message,
        _subject: data.subject,
        _replyto: data.email,
        _template: "basic",
        _captcha: "false",
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || String(result.success) !== "true") throw new Error(result.message || "error");
  };

  // Si el envío falla, se ofrece abrir el correo con el mensaje ya escrito
  const emailFallback = ({ name, message, subject }) => {
    const su = encodeURIComponent(subject);
    const body = encodeURIComponent(`Hola Alberto:\n\n${message}\n\n${name}`);
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}&su=${su}&body=${body}`;
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${su}&body=${body}`;
    return `No se pudo enviar en este momento. Puedes enviarlo <a href="${gmail}" target="_blank" rel="noopener">desde Gmail</a>, <a href="${mailto}">con tu app de correo</a> o escribirme por WhatsApp.`;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (F._honey.value) return; // bot
    const data = validate();
    if (!data) return;

    if (channel === "whatsapp") {
      const text = `Hola Alberto, soy ${data.name}. ${data.message}`;
      window.open(`https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      showDone("¡Listo! Se abrió WhatsApp", "Tu mensaje ya está escrito en el chat. Solo presiona enviar en WhatsApp.");
      resetForm();
      return;
    }

    submitBtn.disabled = true;
    submitLabel.textContent = "Enviando…";
    try {
      if (emailJsReady) await sendWithEmailJs(data);
      else await sendWithFormSubmit(data);
      showDone("¡Correo enviado!", "Gracias por escribirme. Te responderé a tu correo lo antes posible.");
      resetForm();
    } catch (error) {
      showError(emailFallback(data));
    } finally {
      submitBtn.disabled = false;
      submitLabel.textContent = "Enviar correo";
    }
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
    },
    precio: {
      label: "Precios",
      q: "¿Cuánto cuesta un sitio web?",
      a: "Depende del alcance del proyecto (páginas, funcionalidades, integraciones). Cuéntame qué necesitas por WhatsApp y te paso una cotización sin compromiso.",
      keywords: ["precio", "cuesta", "costo", "coste", "presupuesto", "cotiza", "cobra", "tarifa", "pagar", "pago"],
      phrases: ["cuanto sale", "cuanto vale"],
      related: ["plazos", "servicios", "contacto"],
      weight: 2,
    },
    plazos: {
      label: "Plazos",
      q: "¿Cuánto tarda un proyecto?",
      a: "El tiempo de entrega varía según la complejidad, pero un sitio web simple suele tomar entre 1 y 3 semanas. Escríbeme por WhatsApp con tu idea y te doy un plazo estimado.",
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

  const answerWith = (answerHtml, relatedKeys = []) => {
    typingRow = renderMessage("<span></span><span></span><span></span>", "bot", "chatbot-msg-typing");

    replyTimer = setTimeout(() => {
      typingRow.remove();
      typingRow = null;
      replyTimer = null;
      addMessage(relatedKeys.length ? answerHtml + followUpHtml(relatedKeys) : answerHtml, "bot");
    }, 650);
  };

  const askFaq = (key) => {
    const item = FAQ[key];
    if (!item || isReplying()) return;
    addMessage(escapeHtml(item.q), "user");
    answerWith(item.a, item.related);
  };

  const resetConversation = () => {
    clearTimeout(replyTimer);
    replyTimer = null;
    typingRow = null;
    history = [];
    lastUserRow = null;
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

      addMessage(escapeHtml(text), "user");
      chatbotInput.value = "";
      if (chatbotSend) chatbotSend.disabled = true;

      const matchedKey = matchFaq(text);
      if (matchedKey) {
        answerWith(FAQ[matchedKey].a, FAQ[matchedKey].related);
        return;
      }

      const smallTalk = matchSmallTalk(text);
      if (smallTalk) {
        answerWith(smallTalk.a, smallTalk.related);
        return;
      }

      answerWith(
        `No estoy seguro de haber entendido, pero puedo ayudarte con servicios, precios, plazos, tecnologías o contacto. También puedes enviarle tu pregunta directo a Alberto por ${whatsappLink(`Hola Alberto, tengo una consulta: ${text}`)}.`,
        ["servicios", "precio", "contacto"]
      );
    });
  }
}
