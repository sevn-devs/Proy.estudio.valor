/**
 * ESTUDIO JURÍDICO ejemplo Y ASOCIADOS
 * Script principal: Inicializaciones, Formulario con selector de Provincias y Talones interactivos
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicializar Gestor de Medios (Banners & Videos)
  window.mediaManagerInstance = new MediaManager();

  // 2. Inicializar Chatbot
  window.chatbotInstance = new LegalChatbot();

  // 3. Poblar el selector de provincias de Argentina en el formulario
  initProvinciaSelect();

  // 4. Manejar envío del formulario de consulta
  initConsultationForm();

  // 5. Inicializar talones interactivos del flyer ("Arrancá tu teléfono")
  initTearTabs();

  // 6. Menú móvil
  initMobileMenu();
});

/**
 * Llena el <select> de provincias con las 24 jurisdicciones de Argentina
 */
function initProvinciaSelect() {
  const select = document.getElementById('consultaProvincia');
  if (!select) return;

  ARGENTINA_PROVINCIAS.forEach(prov => {
    const opt = document.createElement('option');
    opt.value = prov;
    opt.textContent = prov;
    select.appendChild(opt);
  });
}

/**
 * Gestión del formulario principal de consulta
 */
function initConsultationForm() {
  const form = document.getElementById('formConsultaPrincipal');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre = document.getElementById('consultaNombre').value.trim();
    const telefono = document.getElementById('consultaTelefono').value.trim();
    const provincia = document.getElementById('consultaProvincia').value;
    const area = document.getElementById('consultaArea').value;
    const mensaje = document.getElementById('consultaMensaje').value.trim();

    if (!nombre || !telefono || !provincia || !area || !mensaje) {
      alert("Por favor completá todos los campos requeridos para poder evaluar tu caso.");
      return;
    }

    // Guardar en leads locales
    try {
      const leads = JSON.parse(localStorage.getItem('ejemplo_consultas_leads') || '[]');
      leads.unshift({
        fecha: new Date().toLocaleString('es-AR'),
        nombre,
        telefono,
        provincia,
        area,
        mensaje
      });
      localStorage.setItem('ejemplo_consultas_leads', JSON.stringify(leads));
    } catch (err) {
      console.warn("Storage no disponible", err);
    }

    // Elegir teléfono para whatsapp
    let tel = "5491134614115";
    if (provincia.toLowerCase().includes("tucumán") || provincia.toLowerCase().includes("santiago") || provincia.toLowerCase().includes("noa")) {
      tel = "5493815736202";
    }

    const textoWhatsApp = encodeURIComponent(
      `Hola Estudio Jurídico ejemplo y Asociados.\nMi nombre es: ${nombre}\nTeléfono: ${telefono}\nProvincia: ${provincia}\nÁrea: ${area}\nConsulta: ${mensaje}`
    );

    const waLink = `https://wa.me/${tel}?text=${textoWhatsApp}`;

    // Feedback visual
    const container = form.parentElement;
    container.innerHTML = `
      <div style="text-align: center; padding: 25px 10px;">
        <div style="width: 70px; height: 70px; background: #eef7f0; color: #1b6330; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.2rem; margin: 0 auto 20px auto; border: 2px solid #25d366;">
          <i class="fa-solid fa-check"></i>
        </div>
        <h3 style="font-size: 1.6rem; color: var(--primary-navy); margin-bottom: 8px;">¡Consulta Recibida con Éxito!</h3>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 24px;">
          Estimado/a <strong>${nombre}</strong>, tu caso para la jurisdicción de <strong>${provincia}</strong> ha sido ingresado en nuestro sistema.
        </p>
        <p style="font-size: 0.88rem; color: var(--accent-green); font-weight: 700; margin-bottom: 24px;">
          Para atención inmediata prioritaria, comunicate directo con la guardia de tu zona:
        </p>
        <a href="${waLink}" target="_blank" class="btn btn-whatsapp" style="font-size: 1rem; padding: 14px 28px; width: 100%; margin-bottom: 12px;">
          <i class="fa-brands fa-whatsapp"></i> Continuar por WhatsApp con el Abogado
        </a>
        <button onclick="location.reload()" class="btn btn-outline" style="width: 100%; font-size: 0.85rem;">
          Cargar otra consulta
        </button>
      </div>
    `;
  });
}

function playTearSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    const duration = 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const decay = Math.exp(-i / (bufferSize * 0.3));
      data[i] = (Math.random() * 2 - 1) * decay * 0.7;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1600;
    filter.Q.value = 1.6;
    noise.connect(filter);
    filter.connect(ctx.destination);
    noise.start();
  } catch (e) { }
}

function showTearToast(phone) {
  let toast = document.getElementById('tearToastNotification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'tearToastNotification';
    toast.style.cssText = 'position:fixed;bottom:90px;left:50%;transform:translateX(-50%) translateY(20px);background:rgba(18,23,34,0.96);color:#fff;border:1px solid #8842FD;padding:12px 22px;border-radius:9999px;font-size:0.9rem;display:flex;align-items:center;gap:10px;box-shadow:0 10px 30px rgba(0,0,0,0.8),0 0 20px rgba(136,66,253,0.4);z-index:9999;opacity:0;transition:all 0.3s cubic-bezier(0.16,1,0.3,1);pointer-events:none;';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<i class="fa-solid fa-scissors" style="color:#C394FF;"></i> ¡Arrancaste el teléfono <strong>${phone}</strong>! (Copiado al portapapeles)`;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
  }, 3200);
}

/**
 * Talones interactivos que replican el flyer ("ARRANCÁ TU TELÉFONO DE CONTACTO")
 */
function initTearTabs() {
  const tabs = document.querySelectorAll('.tear-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      if (tab.classList.contains('torn')) return;

      const phone = tab.getAttribute('data-phone') || '11 3461-4115';
      const cleanPhone = phone.replace(/[^0-9]/g, '');

      // 1. Sonido acústico de papel rasgándose
      playTearSound();

      // 2. Animación de rasgado
      tab.classList.add('tearing');
      setTimeout(() => {
        tab.classList.remove('tearing');
        tab.classList.add('torn');
      }, 450);

      // 3. Vibración táctil si el dispositivo la soporta
      if (navigator.vibrate) {
        try { navigator.vibrate([30, 20, 40]); } catch (e) { }
      }

      // 4. Copiar al portapapeles (robusto para Opera, Chrome, Windows 11)
      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(phone).then(() => { copied = true; }).catch(() => { });
      }
      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = phone;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (e) { }
      }

      // 5. Toast visual
      showTearToast(phone);

      // 6. Consultar si desea abrir WhatsApp
      setTimeout(() => {
        const abrir = confirm(`¡Arrancaste el teléfono ${phone}!\n(El número fue copiado a tu portapapeles).\n\n¿Querés enviar un mensaje de WhatsApp ahora mismo al estudio?`);
        if (abrir) {
          window.open(`https://wa.me/549${cleanPhone}?text=Hola%2C%20quisiera%20hacer%20una%20consulta%20legal%20con%20ejemplo%20y%20Asociados`, '_blank');
        }
      }, 300);
    });
  });
}

/**
 * Menú móvil toggle
 */
function initMobileMenu() {
  const toggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      toggle.innerHTML = navLinks.classList.contains('open')
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    });

    // Cerrar menú al hacer clic en un link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        toggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
      });
    });
  }
}
