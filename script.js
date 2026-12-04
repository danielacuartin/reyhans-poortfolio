/* =========================================
   ESTADO GLOBAL
========================================= */
let isLightboxOpen = false;
let isGalleryModalOpen = false;

/* =========================================
   HERO: ÓRBITA 3D + INTERACCIÓN CON CURSOR
========================================= */
// Reemplaza estas URLs por las fotos reales de Reyhans Quiroz
const photos = [
  {
    src: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80",
    caption: "Cobertura de eventos corporativos — Maracaibo",
    w: 220, h: 150, yRatio: -0.62
  },
  {
    src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80",
    caption: "Retrato editorial y luz natural",
    w: 170, h: 220, yRatio: 0.42
  },
  {
    src: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80",
    caption: "Conferencias y auditorios",
    w: 230, h: 155, yRatio: -0.18
  },
  {
    src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=600&q=80",
    caption: "Sesiones personales en estudio",
    w: 165, h: 210, yRatio: -0.55
  },
  {
    src: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=600&q=80",
    caption: "Retratos familiares a domicilio",
    w: 215, h: 150, yRatio: 0.58
  },
  {
    src: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=600&q=80",
    caption: "Eventos nocturnos y conciertos",
    w: 205, h: 145, yRatio: 0.15
  },
  {
    src: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80",
    caption: "Sesión de marca personal",
    w: 160, h: 205, yRatio: -0.45
  },
  {
    src: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=600&q=80",
    caption: "Cobertura en vivo — Ponencias",
    w: 220, h: 150, yRatio: 0.52
  },
  {
    src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=600&q=80",
    caption: "Celebraciones y momentos espontáneos",
    w: 185, h: 140, yRatio: -0.22
  },
  {
    src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    caption: "Retrato ejecutivo",
    w: 165, h: 200, yRatio: 0.25
  }
];

const stage = document.getElementById("orbitStage");
const hero = document.getElementById("inicio");

let hoveredCard = null;
let globalAngle = 0;

// Seguimiento suavizado del cursor (solo en dispositivos con puntero fino)
const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
const pointer = {
  targetX: 0, targetY: 0,
  currentX: 0, currentY: 0,
  pxX: 0, pxY: 0,
  active: false
};

if (hasFinePointer && hero) {
  hero.addEventListener("mousemove", (e) => {
    const rect = hero.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    pointer.targetX = (e.clientX - cx) / (rect.width / 2);
    pointer.targetY = (e.clientY - cy) / (rect.height / 2);
    pointer.pxX = e.clientX - cx;
    pointer.pxY = e.clientY - cy;
    pointer.active = true;
  });

  hero.addEventListener("mouseleave", () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
    pointer.active = false;
  });
}

// Crear tarjetas de la órbita
const orbitCards = stage
  ? photos.map((photo, index) => {
      const el = document.createElement("div");
      el.className = "orbit-card";
      el.style.width = `${photo.w}px`;
      el.style.height = `${photo.h}px`;

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption;
      img.loading = "lazy";
      el.appendChild(img);

      const cardObj = {
        el,
        photo,
        baseAngle: (index / photos.length) * Math.PI * 2,
        hoverBoost: 0,
        pushX: 0,
        pushY: 0
      };

      el.addEventListener("mouseenter", () => {
        hoveredCard = cardObj;
      });
      el.addEventListener("mouseleave", () => {
        if (hoveredCard === cardObj) hoveredCard = null;
      });
      el.addEventListener("click", () => openLightbox(photo));

      stage.appendChild(el);
      return cardObj;
    })
  : [];

function getResponsiveConfig(vw, vh) {
  if (vw <= 480) {
    return {
      radiusX: vw * 0.46,
      radiusY: Math.min(vh * 0.42, 320),
      cardScale: 0.44,
      isMobile: true
    };
  }
  if (vw <= 768) {
    return {
      radiusX: vw * 0.45,
      radiusY: Math.min(vh * 0.4, 310),
      cardScale: 0.52,
      isMobile: true
    };
  }
  if (vw <= 1024) {
    return {
      radiusX: Math.min(vw * 0.42, 430),
      radiusY: Math.min(vh * 0.34, 260),
      cardScale: 0.84,
      isMobile: false
    };
  }
  return {
    radiusX: Math.min(vw * 0.42, 560),
    radiusY: Math.min(vh * 0.34, 275),
    cardScale: 1,
    isMobile: false
  };
}

function animateOrbit() {
  if (!isLightboxOpen && !isGalleryModalOpen) {
    const speed = hoveredCard ? 0.0008 : 0.004;
    globalAngle += speed;
  }

  pointer.currentX += (pointer.targetX - pointer.currentX) * 0.07;
  pointer.currentY += (pointer.targetY - pointer.currentY) * 0.07;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const { radiusX, radiusY, cardScale, isMobile } = getResponsiveConfig(vw, vh);

  orbitCards.forEach((card, index) => {
    const { el, photo, baseAngle } = card;

    // En móvil oculta 4 fotos para despejar la pantalla
    if (isMobile && index % 3 === 1) {
      el.style.display = "none";
      return;
    }
    el.style.display = "block";

    const angle = baseAngle + globalAngle;
    const orbitX = Math.cos(angle) * radiusX;
    const z = Math.sin(angle);
    const orbitY = photo.yRatio * radiusY + Math.sin(angle * 2) * 14;
    const depthNorm = (z + 1) / 2;

    // 1) Paralaje global según profundidad (solo escritorio/tablet horizontal)
    const parallaxX = hasFinePointer && !isMobile ? -pointer.currentX * (18 + depthNorm * 58) : 0;
    const parallaxY = hasFinePointer && !isMobile ? -pointer.currentY * (14 + depthNorm * 42) : 0;

    // 2) Reacción de proximidad con el cursor
    let targetPushX = 0;
    let targetPushY = 0;
    if (hasFinePointer && !isMobile && pointer.active && hoveredCard !== card) {
      const dx = orbitX + parallaxX - pointer.pxX;
      const dy = orbitY + parallaxY - pointer.pxY;
      const dist = Math.hypot(dx, dy);
      const influenceRadius = 210;

      if (dist < influenceRadius && dist > 1) {
        const force = (1 - dist / influenceRadius) * (16 + depthNorm * 18);
        targetPushX = (dx / dist) * force;
        targetPushY = (dy / dist) * force;
      }
    }

    card.pushX += (targetPushX - card.pushX) * 0.1;
    card.pushY += (targetPushY - card.pushY) * 0.1;

    // 3) Zoom y enfoque suave al pasar el cursor encima
    const isThisHovered = hoveredCard === card && !isMobile;
    card.hoverBoost += ((isThisHovered ? 1 : 0) - card.hoverBoost) * 0.14;

    const finalX = orbitX + parallaxX + card.pushX;
    const finalY = orbitY + parallaxY + card.pushY;

    const baseScale = (0.62 + depthNorm * 0.44) * cardScale;
    const scale = baseScale * (1 + card.hoverBoost * 0.1);

    const rotateY = hasFinePointer && !isMobile ? pointer.currentX * (6 + depthNorm * 8) : 0;
    const rotateX = hasFinePointer && !isMobile ? -pointer.currentY * (6 + depthNorm * 8) : 0;

    // En móvil: opacidad más sutil y siempre detrás del texto (z-index: 1–5)
    const baseOpacity = isMobile ? 0.16 + depthNorm * 0.3 : 0.3 + depthNorm * 0.7;
    const opacity = Math.min(1, baseOpacity + card.hoverBoost * 0.5);
    const baseBlur = isMobile ? 0.6 + (1 - depthNorm) * 1.4 : z < -0.1 ? Math.abs(z) * 2.4 : 0;
    const blur = baseBlur * (1 - card.hoverBoost);

    const baseZIndex = isMobile
      ? Math.round(1 + depthNorm * 4)
      : z < 0
        ? Math.round(1 + depthNorm * 8)
        : Math.round(11 + depthNorm * 9);
    const zIndex = isThisHovered ? 25 : baseZIndex;

    el.style.transform =
      `translate3d(calc(-50% + ${finalX.toFixed(1)}px), calc(-50% + ${finalY.toFixed(1)}px), 0) ` +
      `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) ` +
      `scale(${scale.toFixed(3)})`;
    el.style.opacity = opacity.toFixed(3);
    el.style.filter = blur > 0.1 ? `blur(${blur.toFixed(1)}px)` : "none";
    el.style.zIndex = zIndex;
  });

  requestAnimationFrame(animateOrbit);
}

if (orbitCards.length) {
  animateOrbit();
}

/* =========================================
   LIGHTBOX (PANTALLA COMPLETA + NAVEGACIÓN)
========================================= */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxBackdrop = document.getElementById("lightboxBackdrop");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

let lightboxList = [];
let lightboxIndex = 0;

function updateLightboxView() {
  const current = lightboxList[lightboxIndex];
  if (!current) return;

  lightboxImg.src = current.src;
  lightboxImg.alt = current.caption || "";
  lightboxCaption.textContent = current.caption || "";

  const hasMultiple = lightboxList.length > 1;
  if (lightboxCounter) {
    lightboxCounter.textContent = hasMultiple ? `${lightboxIndex + 1} / ${lightboxList.length}` : "";
  }
  lightboxPrev?.classList.toggle("is-hidden", !hasMultiple);
  lightboxNext?.classList.toggle("is-hidden", !hasMultiple);
}

function openLightbox(photoOrList, startIndex = 0) {
  if (!lightbox) return;
  lightboxList = Array.isArray(photoOrList) ? photoOrList : [photoOrList];
  lightboxIndex = startIndex;
  isLightboxOpen = true;
  updateLightboxView();
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  if (!lightbox) return;
  isLightboxOpen = false;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
}

function stepLightbox(dir) {
  if (lightboxList.length <= 1) return;
  lightboxIndex = (lightboxIndex + dir + lightboxList.length) % lightboxList.length;
  updateLightboxView();
}

lightboxClose?.addEventListener("click", closeLightbox);
lightboxBackdrop?.addEventListener("click", closeLightbox);
lightboxPrev?.addEventListener("click", (e) => {
  e.stopPropagation();
  stepLightbox(-1);
});
lightboxNext?.addEventListener("click", (e) => {
  e.stopPropagation();
  stepLightbox(1);
});

/* =========================================
   POPUP MODAL DE GALERÍA (10 FOTOS POR SERIE)
========================================= */
const galleryModal = document.getElementById("galleryModal");
const galleryModalBackdrop = document.getElementById("galleryModalBackdrop");
const galleryModalClose = document.getElementById("galleryModalClose");
const galleryModalGrid = document.getElementById("galleryModalGrid");
const modalTag = document.getElementById("modalTag");
const modalCount = document.getElementById("modalCount");
const modalTitle = document.getElementById("modalTitle");
const modalSubtitle = document.getElementById("modalSubtitle");
const modalLocation = document.getElementById("modalLocation");
const modalQuoteBtn = document.getElementById("modalQuoteBtn");

function openGalleryModal(series) {
  if (!galleryModal || !galleryModalGrid) return;

  isGalleryModalOpen = true;
  modalTag.textContent = series.tag;
  modalCount.textContent = `${series.images.length} fotos`;
  modalTitle.textContent = series.title;
  modalSubtitle.textContent = series.desc;
  modalLocation.textContent = series.location;

  galleryModalGrid.innerHTML = "";

  series.images.forEach((photo, idx) => {
    const item = document.createElement("figure");
    item.className = "modal-photo-item";
    item.innerHTML = `
      <img src="${photo.src}" alt="${photo.caption}" loading="lazy" />
      <figcaption class="modal-photo-overlay">
        <span>${String(idx + 1).padStart(2, "0")}</span>
        <span>Ampliar ↗</span>
      </figcaption>
    `;

    item.addEventListener("click", () => {
      openLightbox(series.images, idx);
    });

    galleryModalGrid.appendChild(item);
  });

  const modalBody = galleryModal.querySelector(".gallery-modal-body");
  if (modalBody) modalBody.scrollTop = 0;

  galleryModal.classList.add("is-open");
  galleryModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeGalleryModal() {
  if (!galleryModal) return;
  isGalleryModalOpen = false;
  galleryModal.classList.remove("is-open");
  galleryModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

galleryModalClose?.addEventListener("click", closeGalleryModal);
galleryModalBackdrop?.addEventListener("click", closeGalleryModal);
modalQuoteBtn?.addEventListener("click", closeGalleryModal);

/* =========================================
   SECCIÓN 01: CARRUSEL COVERFLOW GLASSMORPHISM
========================================= */
const gallerySeries = [
  {
    id: 1,
    category: "eventos",
    tag: "Cobertura de Eventos",
    title: "Celebraciones & Eventos Sociales",
    desc: "Momentos espontáneos, detalles y atmósfera de eventos sociales y corporativos.",
    location: "Maracaibo, Zulia",
    src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=85",
    images: [
      { src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85", caption: "Recepción y detalles — Celebración social" },
      { src: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=85", caption: "Brindis e invitados — Maracaibo" },
      { src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=85", caption: "Ambientación y montaje nocturno" },
      { src: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=85", caption: "Celebración privada — Detalles" },
      { src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=85", caption: "Decoración floral y mesas" },
      { src: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=85", caption: "Iluminación y pista en vivo" },
      { src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1000&q=85", caption: "Instantes espontáneos en pareja" },
      { src: "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1000&q=85", caption: "Atmósfera de fiesta y luces" },
      { src: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1000&q=85", caption: "Cierre de evento — Brindis" },
      { src: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1000&q=85", caption: "Retrato documental de invitados" }
    ]
  },
  {
    id: 2,
    category: "sesiones",
    tag: "Sesiones de Fotos",
    title: "Retratos & Sesiones Exteriores",
    desc: "Sesiones personalizadas aprovechando la luz natural y locaciones urbanas.",
    location: "Vereda del Lago / Maracaibo",
    src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=900&q=85",
    images: [
      { src: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=1000&q=85", caption: "Retrato editorial con iluminación creativa" },
      { src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85", caption: "Luz natural al atardecer" },
      { src: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=85", caption: "Sesión urbana en exteriores" },
      { src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85", caption: "Retrato masculino — Marca personal" },
      { src: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1000&q=85", caption: "Primer plano con desenfoque suave" },
      { src: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=1000&q=85", caption: "Sesión individual — Vereda del Lago" },
      { src: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=85", caption: "Retrato ejecutivo en exterior" },
      { src: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=85", caption: "Composición editorial en movimiento" },
      { src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85", caption: "Retrato natural con luz de tarde" },
      { src: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=85", caption: "Expresión espontánea en exteriores" }
    ]
  },
  {
    id: 3,
    category: "domicilio",
    tag: "Sesiones a Domicilio",
    title: "Estudio en Casa",
    desc: "Retratos profesionales realizados en la comodidad del hogar con iluminación controlada.",
    location: "A Domicilio · Maracaibo",
    src: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
    images: [
      { src: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=85", caption: "Retrato de estudio portátil en casa" },
      { src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85", caption: "Luz difusa en interiores" },
      { src: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1000&q=85", caption: "Retrato corporativo en oficina" },
      { src: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=85", caption: "Sesión de marca personal a domicilio" },
      { src: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1000&q=85", caption: "Perfil profesional con fondo neutro" },
      { src: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=1000&q=85", caption: "Iluminación suave — Retrato cercano" },
      { src: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1000&q=85", caption: "Sesión editorial en espacio de trabajo" },
      { src: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=1000&q=85", caption: "Luz de ventana y flash de relleno" },
      { src: "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1000&q=85", caption: "Retrato ejecutivo en domicilio" },
      { src: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=1000&q=85", caption: "Detalle de iluminación controlada" }
    ]
  },
  {
    id: 4,
    category: "familiares",
    tag: "Fotos Familiares",
    title: "Recuerdos en Familia",
    desc: "Retratos cálidos y naturales pensados para conservar cada etapa en familia.",
    location: "Maracaibo, Zulia",
    src: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=900&q=85",
    images: [
      { src: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=85", caption: "Sesión familiar al atardecer" },
      { src: "https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=1000&q=85", caption: "Retrato espontáneo en casa" },
      { src: "https://images.unsplash.com/photo-1542037104857-ffbb0b9155fb?auto=format&fit=crop&w=1000&q=85", caption: "Momentos en exteriores" },
      { src: "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?auto=format&fit=crop&w=1000&q=85", caption: "Luz cálida y complicidad familiar" },
      { src: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=1000&q=85", caption: "Retrato infantil con luz natural" },
      { src: "https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=1000&q=85", caption: "Juegos al aire libre" },
      { src: "https://images.unsplash.com/photo-1536640712-4d4c36ff0e4e?auto=format&fit=crop&w=1000&q=85", caption: "Retrato de maternidad y familia" },
      { src: "https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=1000&q=85", caption: "Generaciones reunidas" },
      { src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=85", caption: "Sonrisas grupales al aire libre" },
      { src: "https://images.unsplash.com/photo-1491013516836-7db643ee125a?auto=format&fit=crop&w=1000&q=85", caption: "Recuerdos cotidianos en familia" }
    ]
  },
  {
    id: 5,
    category: "eventos",
    tag: "Cobertura de Eventos",
    title: "Conferencias & Auditorios",
    desc: "Registro documental de ponencias, lanzamientos y encuentros empresariales.",
    location: "Maracaibo, Zulia",
    src: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=85",
    images: [
      { src: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1000&q=85", caption: "Auditorio principal — Vista general" },
      { src: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=85", caption: "Ponencia y asistencia completa" },
      { src: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=85", caption: "Presentación en escenario" },
      { src: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1000&q=85", caption: "Orador principal — Primer plano" },
      { src: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=85", caption: "Networking y mesas de trabajo" },
      { src: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=85", caption: "Reacción del público en vivo" },
      { src: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1000&q=85", caption: "Encuentro empresarial y equipo" },
      { src: "https://images.unsplash.com/photo-1560439514-4e9645039924?auto=format&fit=crop&w=1000&q=85", caption: "Panel de invitados especiales" },
      { src: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=85", caption: "Cierre y compartir corporativo" },
      { src: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1000&q=85", caption: "Registro documental de jornada" }
    ]
  }
];

const carouselTrack = document.getElementById("carouselTrack");
const carouselDots = document.getElementById("carouselDots");
const filterButtons = document.querySelectorAll("#galleryFilters .filter-pill");
const prevSlideBtn = document.getElementById("prevSlide");
const nextSlideBtn = document.getElementById("nextSlide");

let filteredSeries = [...gallerySeries];
let activeSlide = 0;
let autoPlayTimer = null;
let isCarouselPaused = false;

// Detecta si la zona inferior de la imagen es oscura o clara para ajustar el texto
function applyCardContrast(imgEl, cardEl, manualTone) {
  if (manualTone === "dark" || manualTone === "light") {
    cardEl.classList.add(`tone-${manualTone}`);
    return;
  }

  const analyze = () => {
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      canvas.width = 24;
      canvas.height = 24;

      const sy = imgEl.naturalHeight * 0.55;
      const sh = imgEl.naturalHeight * 0.45;
      ctx.drawImage(imgEl, 0, sy, imgEl.naturalWidth, sh, 0, 0, 24, 24);

      const { data } = ctx.getImageData(0, 0, 24, 24);
      let totalLum = 0;
      const pixels = data.length / 4;

      for (let i = 0; i < data.length; i += 4) {
        totalLum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }

      const avgLum = totalLum / pixels;
      cardEl.classList.remove("tone-dark", "tone-light");
      cardEl.classList.add(avgLum < 138 ? "tone-dark" : "tone-light");
    } catch {
      cardEl.classList.add("tone-light");
    }
  };

  if (imgEl.complete && imgEl.naturalWidth > 0) {
    analyze();
  } else {
    imgEl.addEventListener("load", analyze, { once: true });
  }
}

function renderCarousel() {
  if (!carouselTrack) return;
  carouselTrack.innerHTML = "";
  carouselDots.innerHTML = "";

  filteredSeries.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "gallery-card";
    card.dataset.index = index;

    card.innerHTML = `
      <img class="gallery-card-img" src="${item.src}" alt="${item.title}" crossorigin="anonymous" loading="lazy" />
      <div class="card-top-bar">
        <span class="card-tag">${item.tag}</span>
        <span class="card-count">${item.images.length} fotos</span>
      </div>
      <div class="card-glass-body">
        <h3 class="card-title">${item.title}</h3>
        <p class="card-desc">${item.desc}</p>
        <div class="card-footer">
          <span class="card-location">${item.location}</span>
          <span class="card-cta">Ver serie ↗</span>
        </div>
      </div>
    `;

    const imgEl = card.querySelector(".gallery-card-img");
    applyCardContrast(imgEl, card, item.tone);

    card.addEventListener("click", () => {
      if (index === activeSlide) {
        openGalleryModal(item);
      } else {
        activeSlide = index;
        updateCarouselPositions();
        resetAutoPlay();
      }
    });

    carouselTrack.appendChild(card);

    const dot = document.createElement("button");
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Ir a ${item.title}`);
    dot.addEventListener("click", () => {
      activeSlide = index;
      updateCarouselPositions();
      resetAutoPlay();
    });
    carouselDots.appendChild(dot);
  });

  updateCarouselPositions();
}

function updateCarouselPositions() {
  if (!carouselTrack) return;
  const cards = carouselTrack.querySelectorAll(".gallery-card");
  const dots = carouselDots.querySelectorAll(".carousel-dot");
  const total = cards.length;
  if (!total) return;

  const vw = window.innerWidth;
  const stepX = vw <= 480 ? 150 : vw <= 768 ? 190 : vw <= 1024 ? 260 : 325;

  cards.forEach((card, index) => {
    let offset = index - activeSlide;
    if (total > 2) {
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;
    }

    const abs = Math.abs(offset);
    card.classList.toggle("is-center", offset === 0);

    if (abs > 2) {
      card.style.opacity = "0";
      card.style.pointerEvents = "none";
      card.style.transform = `translate3d(${offset > 0 ? stepX * 2.2 : -stepX * 2.2}px, 0, -240px) scale(0.62)`;
      card.style.zIndex = 0;
      return;
    }

    const translateX = offset * stepX;
    const scale = offset === 0 ? 1 : abs === 1 ? 0.84 : 0.7;
    const opacity = offset === 0 ? 1 : abs === 1 ? 0.72 : 0.38;
    const blur = offset === 0 ? 0 : abs === 1 ? 0.8 : 2;
    const zIndex = 10 - abs * 2;

    card.style.transform = `translate3d(${translateX}px, 0, 0) scale(${scale})`;
    card.style.opacity = opacity;
    card.style.filter = blur ? `blur(${blur}px)` : "none";
    card.style.zIndex = zIndex;
    card.style.pointerEvents = "auto";
  });

  dots.forEach((dot, i) => {
    dot.classList.toggle("is-active", i === activeSlide);
  });
}

function stepSlide(dir) {
  if (filteredSeries.length <= 1) return;
  activeSlide = (activeSlide + dir + filteredSeries.length) % filteredSeries.length;
  updateCarouselPositions();
}

function startAutoPlay() {
  stopAutoPlay();
  if (filteredSeries.length <= 1) return;
  autoPlayTimer = setInterval(() => {
    if (!isCarouselPaused && !isLightboxOpen && !isGalleryModalOpen) {
      stepSlide(1);
    }
  }, 3200);
}

function stopAutoPlay() {
  if (autoPlayTimer) clearInterval(autoPlayTimer);
}

function resetAutoPlay() {
  stopAutoPlay();
  startAutoPlay();
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-selected", "true");

    const filter = btn.dataset.filter;
    filteredSeries =
      filter === "all"
        ? [...gallerySeries]
        : gallerySeries.filter((item) => item.category === filter);

    activeSlide = 0;
    renderCarousel();
    resetAutoPlay();
  });
});

prevSlideBtn?.addEventListener("click", () => {
  stepSlide(-1);
  resetAutoPlay();
});

nextSlideBtn?.addEventListener("click", () => {
  stepSlide(1);
  resetAutoPlay();
});

carouselTrack?.addEventListener("mouseenter", () => (isCarouselPaused = true));
carouselTrack?.addEventListener("mouseleave", () => (isCarouselPaused = false));

let touchStartX = 0;
carouselTrack?.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.touches[0].clientX;
    isCarouselPaused = true;
  },
  { passive: true }
);

carouselTrack?.addEventListener(
  "touchend",
  (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 45) {
      stepSlide(diff < 0 ? 1 : -1);
    }
    isCarouselPaused = false;
    resetAutoPlay();
  },
  { passive: true }
);

window.addEventListener("resize", updateCarouselPositions);

renderCarousel();
startAutoPlay();

/* =========================================
   SECCIÓN 02: ILUMINACIÓN GLASS EN TARJETAS DE SERVICIOS
========================================= */
document.querySelectorAll(".service-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    card.style.setProperty("--my", `${e.clientY - rect.top}px`);
  });
});

/* =========================================
   SECCIÓN 03: INTERACCIÓN SUTIL EN EL RETRATO DEL PERFIL
========================================= */
const profileStage = document.getElementById("profileStage");
const profilePhotoWrap = document.getElementById("profilePhotoWrap");

if (hasFinePointer && profileStage && profilePhotoWrap) {
  profileStage.addEventListener("mousemove", (e) => {
    const rect = profileStage.getBoundingClientRect();
    const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

    const baseRotate = window.innerWidth <= 768 ? 7 : 10;
    const tx = nx * 14;
    const ty = ny * 10;
    const rot = baseRotate + nx * 2.5;

    profilePhotoWrap.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
  });

  profileStage.addEventListener("mouseleave", () => {
    const baseRotate = window.innerWidth <= 768 ? 7 : 10;
    profilePhotoWrap.style.transform = `translate3d(0, 0, 0) rotate(${baseRotate}deg)`;
  });
}

/* =========================================
   SECCIÓN 04: FORMULARIO DE RESERVA -> WHATSAPP
========================================= */
const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("clientName").value.trim();
    const service = document.getElementById("clientService").value;
    const date = document.getElementById("clientDate").value.trim() || "Por definir";
    const location = document.getElementById("clientLocation").value.trim() || "Maracaibo";
    const details = document.getElementById("clientDetails").value.trim() || "Sin detalles adicionales";

    const message =
      `Hola Reyhans, quiero consultar disponibilidad:\n\n` +
      `• Nombre: ${name}\n` +
      `• Servicio: ${service}\n` +
      `• Fecha estimada: ${date}\n` +
      `• Zona / Lugar: ${location}\n` +
      `• Detalles: ${details}`;

    const whatsappUrl = `https://wa.me/584121220741?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener");
  });
}

/* =========================================
   MENÚ MÓVIL RESPONSIVE Y ATAJOS DE TECLADO
========================================= */
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

function closeMobileMenu() {
  if (!menuToggle || !mobileMenu) return;
  menuToggle.classList.remove("is-open");
  mobileMenu.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  mobileMenu.setAttribute("aria-hidden", "true");
  document.body.classList.remove("menu-open");
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("menu-open", isOpen);
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMobileMenu();
  });
}

document.addEventListener("keydown", (e) => {
  if (isLightboxOpen) {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") stepLightbox(1);
    if (e.key === "ArrowLeft") stepLightbox(-1);
    return;
  }

  if (isGalleryModalOpen && e.key === "Escape") {
    closeGalleryModal();
    return;
  }

  if (e.key === "Escape") {
    closeMobileMenu();
  }
});