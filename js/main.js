document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initEstudiantesPage();
  initOrganizadoresPage();
  initAficionadosPage();
});

/* =========================================================
   NAVEGACIÓN RESPONSIVE (Todas las pantallas)
   ========================================================= */
function initMobileNav() {
  const toggleBtn = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  if (!toggleBtn || !nav) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

/* =========================================================
   PANTALLA 1: ESTUDIANTES (Blog de notas persistente)
   ========================================================= */
function initEstudiantesPage() {
  const form = document.getElementById("notes-form");
  if (!form) return;

  const STORAGE_KEY = "cultura_a_mano_notas_v1";
  const notesListEl = document.getElementById("notes-list");
  const feedbackEl = document.getElementById("note-feedback");
  const statusBadge = document.getElementById("event-status-badge");
  const toggleStatusBtn = document.getElementById("toggle-event-status");
  const helperText = document.getElementById("notes-helper-text");
  const filterBtns = document.querySelectorAll(".btn-filter");

  let isEventLive = true;
  let activeFilter = "todas";

  // Notas iniciales de ejemplo para evidenciar acceso tras finalizar un evento
  const defaultNotes = [
    {
      id: 1,
      eventName: "Taller de Ilustración y Composición Visual",
      status: "En proceso",
      title: "Uso de jerarquía visual en afiches",
      content: "Destacar un solo punto focal y equilibrar el espacio en blanco evita saturar al espectador.",
      date: "11/12/2026 · 15:18"
    },
    {
      id: 2,
      eventName: "Conversatorio de Fotografía Documental",
      status: "Finalizado",
      title: "Luz natural en retratos urbanos",
      content: "Aprovechar la última hora de sol suaviza las sombras sin necesidad de equipo adicional.",
      date: "04/12/2026 · 18:40"
    }
  ];

  function loadNotes() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultNotes));
      return [...defaultNotes];
    }
    try {
      return JSON.parse(saved);
    } catch {
      return [...defaultNotes];
    }
  }

  function saveNotes(notes) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }

  let notes = loadNotes();

  function renderNotes() {
    const filtered = notes.filter((note) =>
      activeFilter === "todas" ? true : note.status === activeFilter
    );

    if (filtered.length === 0) {
      notesListEl.innerHTML = `<p class="muted-text">No hay notas registradas en esta categoría.</p>`;
      return;
    }

    notesListEl.innerHTML = filtered
      .map(
        (note) => `
        <article class="blog-entry">
          <div class="blog-entry-top">
            <h3>${escapeHtml(note.title)}</h3>
            <button type="button" class="btn-delete" data-id="${note.id}" aria-label="Eliminar nota">Eliminar</button>
          </div>
          <p class="blog-entry-meta">
            <strong>${escapeHtml(note.eventName)}</strong> · Estado: ${escapeHtml(note.status)} · ${escapeHtml(note.date)}
          </p>
          <p>${escapeHtml(note.content)}</p>
        </article>
      `
      )
      .join("");
  }

  // Guardar nueva nota
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const titleInput = document.getElementById("note-title");
    const contentInput = document.getElementById("note-content");
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
      feedbackEl.className = "feedback-msg feedback-error";
      feedbackEl.textContent = "Completa el título y el contenido antes de guardar.";
      return;
    }

    const now = new Date();
    const formattedDate = `${now.toLocaleDateString("es-PE")} · ${now.toLocaleTimeString("es-PE", {
      hour: "2-digit",
      minute: "2-digit"
    })}`;

    notes.unshift({
      id: Date.now(),
      eventName: "Taller de Ilustración y Composición Visual",
      status: isEventLive ? "En proceso" : "Finalizado",
      title,
      content,
      date: formattedDate
    });

    saveNotes(notes);
    renderNotes();
    form.reset();

    feedbackEl.className = "feedback-msg feedback-success";
    feedbackEl.textContent = "Nota guardada correctamente. Podrás consultarla incluso al finalizar el evento.";
  });

  // Eliminar nota
  notesListEl.addEventListener("click", (e) => {
    const deleteBtn = e.target.closest(".btn-delete");
    if (!deleteBtn) return;
    const id = Number(deleteBtn.dataset.id);
    notes = notes.filter((n) => n.id !== id);
    saveNotes(notes);
    renderNotes();
  });

  // Simular cambio de estado (En proceso <-> Finalizado) para demostrar persistencia
  toggleStatusBtn.addEventListener("click", () => {
    isEventLive = !isEventLive;
    if (isEventLive) {
      statusBadge.textContent = "● Evento en proceso";
      statusBadge.className = "status-pill status-live";
      toggleStatusBtn.textContent = "Simular fin del evento";
      helperText.textContent = "Registra tus ideas clave durante la sesión. Todas tus notas quedarán guardadas incluso cuando termine el evento.";
    } else {
      statusBadge.textContent = "✓ Evento finalizado";
      statusBadge.className = "status-pill status-ended";
      toggleStatusBtn.textContent = "Volver a estado en proceso";
      helperText.textContent = "El evento ha finalizado, pero tus notas siguen disponibles para consulta y repaso en tu blog.";
    }
  });

  // Filtros
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderNotes();
    });
  });

  renderNotes();
}

/* =========================================================
   PANTALLA 2: ORGANIZADORES (Registro tipo cine con bloqueos)
   ========================================================= */
function initOrganizadoresPage() {
  const container = document.getElementById("group-booking");
  if (!container) return;

  const events = [
    {
      name: "Exposición Nocturna de Arte Urbano",
      audienceLabel: "(Jóvenes y Adultos)",
      datetime: "Sábado 19 de diciembre de 2026 · 19:00 hrs",
      allowed: { adultos: true, jovenes: true, mayores: true, ninos: false }
    },
    {
      name: "Taller de Grabado con Solventes",
      audienceLabel: "(Solo Adultos +18)",
      datetime: "Viernes 18 de diciembre de 2026 · 20:30 hrs",
      allowed: { adultos: true, jovenes: false, mayores: true, ninos: false }
    },
    {
      name: "Festival Familiar de Teatro y Música",
      audienceLabel: "(Todo Público)",
      datetime: "Domingo 20 de diciembre de 2026 · 11:00 hrs",
      allowed: { adultos: true, jovenes: true, mayores: true, ninos: true }
    }
  ];

  const categories = [
    { key: "adultos", label: "Adultos", desc: "Mayores de 18 años" },
    { key: "jovenes", label: "Jóvenes / Estudiantes", desc: "Entre 13 y 17 años o carné estudiantil" },
    { key: "mayores", label: "Adultos Mayores", desc: "Mayores de 60 años" },
    { key: "ninos", label: "Niños", desc: "Menores de 12 años" }
  ];

  const selectorEl = document.getElementById("event-selector");
  const titleEl = document.getElementById("org-event-title");
  const datetimeEl = document.getElementById("org-event-datetime");
  const rowsEl = document.getElementById("audience-rows");
  const summaryListEl = document.getElementById("summary-breakdown");
  const totalEl = document.getElementById("total-participants");
  const confirmForm = document.getElementById("group-confirm-form");
  const feedbackEl = document.getElementById("group-feedback");

  let currentEventIndex = 0;
  let counts = { adultos: 0, jovenes: 0, mayores: 0, ninos: 0 };

  function resetCounts() {
    counts = { adultos: 0, jovenes: 0, mayores: 0, ninos: 0 };
  }

  function renderBooking() {
    const ev = events[currentEventIndex];
    titleEl.innerHTML = `${escapeHtml(ev.name)} <span>${escapeHtml(ev.audienceLabel)}</span>`;
    datetimeEl.innerHTML = `<strong>Fecha y hora:</strong> ${escapeHtml(ev.datetime)}`;

    rowsEl.innerHTML = categories
      .map((cat) => {
        const isAllowed = ev.allowed[cat.key];
        const value = isAllowed ? counts[cat.key] : 0; // Si no es apto, siempre 0
        return `
          <div class="ticket-row ${isAllowed ? "" : "ticket-disabled"}">
            <div class="ticket-info">
              <h3>${cat.label}</h3>
              <p>${cat.desc}</p>
              ${!isAllowed ? '<span class="not-allowed-badge">No apto para este evento</span>' : ""}
            </div>
            <div class="counter-controls">
              <button
                type="button"
                class="counter-btn"
                data-key="${cat.key}"
                data-action="dec"
                aria-label="Restar ${cat.label}"
                ${!isAllowed || value === 0 ? "disabled" : ""}
              >−</button>
              <span class="counter-value" id="count-${cat.key}">${value}</span>
              <button
                type="button"
                class="counter-btn"
                data-key="${cat.key}"
                data-action="inc"
                aria-label="Sumar ${cat.label}"
                ${!isAllowed ? "disabled" : ""}
              >+</button>
            </div>
          </div>
        `;
      })
      .join("");

    renderSummary();
  }

  function renderSummary() {
    const ev = events[currentEventIndex];
    let total = 0;
    const lines = [];

    categories.forEach((cat) => {
      if (ev.allowed[cat.key] && counts[cat.key] > 0) {
        total += counts[cat.key];
        lines.push(`<li><strong>${cat.label}:</strong> ${counts[cat.key]} participante(s)</li>`);
      }
    });

    totalEl.textContent = String(total);
    summaryListEl.innerHTML =
      lines.length > 0 ? lines.join("") : "<li>Aún no has seleccionado participantes.</li>";
  }

  // Manejo de botones + y -
  rowsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".counter-btn");
    if (!btn || btn.disabled) return;

    const key = btn.dataset.key;
    const action = btn.dataset.action;
    const ev = events[currentEventIndex];

    // Seguridad adicional: nunca incrementar un público no apto
    if (!ev.allowed[key]) {
      counts[key] = 0;
      return;
    }

    if (action === "inc" && counts[key] < 50) {
      counts[key] += 1;
    } else if (action === "dec" && counts[key] > 0) {
      counts[key] -= 1;
    }

    feedbackEl.textContent = "";
    feedbackEl.className = "feedback-msg";
    renderBooking();
  });

  // Cambio de evento
  selectorEl.addEventListener("change", () => {
    currentEventIndex = Number(selectorEl.value);
    resetCounts();
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback-msg";
    renderBooking();
  });

  // Confirmación de visita grupal
  confirmForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const total = Object.values(counts).reduce((acc, n) => acc + n, 0);
    const orgName = document.getElementById("org-name").value.trim();

    if (total === 0) {
      feedbackEl.className = "feedback-msg feedback-error";
      feedbackEl.textContent = "Debes agregar al menos 1 participante de un público habilitado antes de confirmar.";
      return;
    }

    const ev = events[currentEventIndex];
    feedbackEl.className = "feedback-msg feedback-success";
    feedbackEl.textContent = `Registro confirmado para "${orgName}" con ${total} participante(s) en ${ev.name} ${ev.audienceLabel}.`;
    confirmForm.reset();
    resetCounts();
    renderBooking();
  });

  renderBooking();
}

/* =========================================================
   PANTALLA 3: AFICIONADOS (Prerrequisitos -> Formulario)
   ========================================================= */
function initAficionadosPage() {
  const section = document.getElementById("prereq-section");
  if (!section) return;

  const acceptCheckbox = document.getElementById("accept-prereq");
  const unlockBtn = document.getElementById("unlock-form-btn");
  const regCard = document.getElementById("registration-card");
  const fieldset = document.getElementById("aficionado-fieldset");
  const lockNotice = document.getElementById("lock-notice");
  const form = document.getElementById("aficionado-form");
  const feedbackEl = document.getElementById("aficionado-feedback");

  acceptCheckbox.addEventListener("change", () => {
    unlockBtn.disabled = !acceptCheckbox.checked;
    if (!acceptCheckbox.checked) {
      fieldset.disabled = true;
      regCard.classList.add("form-locked");
      regCard.classList.remove("form-unlocked");
      lockNotice.textContent = "Confirma los prerrequisitos en el recuadro superior para habilitar este formulario.";
    }
  });

  unlockBtn.addEventListener("click", () => {
    if (!acceptCheckbox.checked) return;
    fieldset.disabled = false;
    regCard.classList.remove("form-locked");
    regCard.classList.add("form-unlocked");
    lockNotice.textContent = "Prerrequisitos confirmados. Completa tus datos básicos para finalizar tu inscripción.";
    regCard.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("af-name").focus();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("af-name").value.trim();
    const email = document.getElementById("af-email").value.trim();
    const phone = document.getElementById("af-phone").value.trim();

    if (!name || !email || !phone) {
      feedbackEl.className = "feedback-msg feedback-error";
      feedbackEl.textContent = "Por favor completa todos los campos obligatorios.";
      return;
    }

    const code = `CM-${Math.floor(1000 + Math.random() * 9000)}`;
    feedbackEl.className = "feedback-msg feedback-success";
    feedbackEl.textContent = `¡Inscripción exitosa, ${name}! Código de reserva: ${code}. Enviamos el comprobante a ${email}.`;
    form.reset();
  });
}

/* Utilidad simple para evitar inyección HTML */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}