// Menu Mobile
const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("menu-principal");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const aberto = mainNav.classList.toggle("aberto");
    menuToggle.classList.toggle("aberto", aberto);
    menuToggle.setAttribute("aria-expanded", String(aberto));
  });
}

// Notificação Toast
let toastTimer;
function mostrarToast(mensagem) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = mensagem;
  toast.classList.add("visivel");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("visivel");
  }, 2400);
}

// Copiar para a área de transferência (com fallback para ficheiros locais file://)
async function copiarTexto(texto) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch (_) {
      // Continua para fallback
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = texto;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let sucesso = false;
  try {
    sucesso = document.execCommand("copy");
  } catch (_) {
    sucesso = false;
  }
  document.body.removeChild(textarea);
  return sucesso;
}

document.querySelectorAll(".btn-copiar").forEach((botao) => {
  botao.addEventListener("click", async () => {
    const valor = botao.getAttribute("data-copy");
    if (!valor) return;

    const ok = await copiarTexto(valor);
    if (ok) {
      const span = botao.querySelector("span");
      const textoOriginal = span ? span.textContent : "Copiar";
      botao.classList.add("copiado");
      if (span) span.textContent = "Copiado!";
      mostrarToast("Copiado para a área de transferência!");

      setTimeout(() => {
        botao.classList.remove("copiado");
        if (span) span.textContent = textoOriginal;
      }, 1800);
    }
  });
});

// Lightbox da Galeria (só ativa se existir na página)
const lightbox = document.getElementById("lightbox");
if (lightbox) {
  const cartoes = Array.from(document.querySelectorAll(".cartao-foto"));
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxLegenda = document.getElementById("lightbox-legenda");
  const btnFechar = document.getElementById("lightbox-fechar");
  const btnAnterior = document.getElementById("lightbox-anterior");
  const btnProximo = document.getElementById("lightbox-proximo");
  let indiceAtual = 0;

  function abrirLightbox(indice) {
    const cartao = cartoes[indice];
    const img = cartao ? cartao.querySelector("img") : null;
    if (!img || img.style.display === "none") return;

    indiceAtual = indice;
    const titulo = cartao.querySelector("h3")?.textContent || "";
    const desc = cartao.querySelector("p")?.textContent || "";

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxLegenda.textContent = titulo && desc ? `${titulo} — ${desc}` : (titulo || img.alt);
    lightbox.classList.add("aberto");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function fecharLightbox() {
    lightbox.classList.remove("aberto");
    lightbox.setAttribute("aria-hidden", "true");
  }

  function mudarFoto(direcao) {
    if (!cartoes.length) return;
    indiceAtual = (indiceAtual + direcao + cartoes.length) % cartoes.length;
    abrirLightbox(indiceAtual);
  }

  cartoes.forEach((cartao, idx) => {
    cartao.addEventListener("click", () => abrirLightbox(idx));
  });

  if (btnFechar) btnFechar.addEventListener("click", fecharLightbox);
  if (btnAnterior) btnAnterior.addEventListener("click", () => mudarFoto(-1));
  if (btnProximo) btnProximo.addEventListener("click", () => mudarFoto(1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) fecharLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("aberto")) return;
    if (e.key === "Escape") fecharLightbox();
    if (e.key === "ArrowLeft") mudarFoto(-1);
    if (e.key === "ArrowRight") mudarFoto(1);
  });
}

// ============================================================================
// SELETOR DE ESTILOS (TEMPORÁRIO PARA APRESENTAÇÃO AOS MEMBROS DA ASSOCIAÇÃO)
// Quando escolherem o estilo final, basta copiar o CSS vencedor para style.css
// e remover este bloco.
// ============================================================================
(function iniciarSeletorEstilos() {
  const linkCss = document.querySelector('link[rel="stylesheet"][href*="style"]');
  if (!linkCss) return;

  const temas = [
    { id: "atual", label: "Pastel", href: "css/style.css" },
    { id: "album", label: "Álbum", href: "css/style_1_album.css" },
    { id: "mural", label: "Mural", href: "css/style_5_mural.css" },
    { id: "lareira", label: "Lareira (Dark)", href: "css/style_lareira.css" },
    { id: "plantas", label: "Plantas (Terracota)", href: "css/style_plantas.css" },
    { id: "cartaz", label: "Cartaz (Split)", href: "css/style_cartaz.css" },
  ];

  let temaGuardado = "atual";
  try {
    const salvo = localStorage.getItem("sos_tema_preview");
    if (salvo && temas.some((t) => t.id === salvo)) temaGuardado = salvo;
  } catch (_) {}

  const barra = document.createElement("div");
  barra.setAttribute("role", "region");
  barra.setAttribute("aria-label", "Pré-visualização de estilos");
  Object.assign(barra.style, {
    position: "fixed",
    bottom: "14px",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: "9999",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    flexWrap: "wrap",
    justifyContent: "center",
    maxWidth: "calc(100vw - 24px)",
    background: "rgba(11, 37, 69, 0.95)",
    color: "#ffffff",
    padding: "8px 12px",
    borderRadius: "999px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.28)",
    border: "2px solid #ffcc00",
    fontFamily: "system-ui, -apple-system, sans-serif",
    fontSize: "13px",
  });

  const botoes = [];

  function aplicarTema(id) {
    const tema = temas.find((t) => t.id === id) || temas[0];
    linkCss.setAttribute("href", tema.href);
    try {
      localStorage.setItem("sos_tema_preview", tema.id);
    } catch (_) {}

    botoes.forEach(({ btn, temaId }) => {
      const ativo = temaId === tema.id;
      btn.style.background = ativo ? "#ffcc00" : "rgba(255,255,255,0.12)";
      btn.style.color = ativo ? "#0b2545" : "#ffffff";
      btn.style.fontWeight = ativo ? "700" : "500";
    });
  }

  temas.forEach((tema) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = tema.label;
    Object.assign(btn.style, {
      border: "none",
      borderRadius: "999px",
      padding: "6px 12px",
      cursor: "pointer",
      fontSize: "12.5px",
      fontFamily: "inherit",
      transition: "all 0.18s ease",
      whiteSpace: "nowrap",
    });
    btn.addEventListener("click", () => aplicarTema(tema.id));
    barra.appendChild(btn);
    botoes.push({ btn, temaId: tema.id });
  });

  // Botão discreto para minimizar a barra ao tirar screenshots
  const btnOcultar = document.createElement("button");
  btnOcultar.type = "button";
  btnOcultar.textContent = "✕";
  btnOcultar.title = "Ocultar barra de estilos";
  Object.assign(btnOcultar.style, {
    border: "none",
    background: "transparent",
    color: "#ffcc00",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "700",
    padding: "4px 6px",
  });

  const btnReabrir = document.createElement("button");
  btnReabrir.type = "button";
  btnReabrir.textContent = "Estilos";
  Object.assign(btnReabrir.style, {
    position: "fixed",
    bottom: "14px",
    right: "14px",
    zIndex: "9999",
    display: "none",
    background: "#0b2545",
    color: "#ffcc00",
    border: "2px solid #ffcc00",
    borderRadius: "999px",
    padding: "8px 14px",
    cursor: "pointer",
    fontFamily: "system-ui, -apple-system, sans-serif",
    fontSize: "13px",
    fontWeight: "700",
    boxShadow: "0 6px 18px rgba(0,0,0,0.22)",
  });

  btnOcultar.addEventListener("click", () => {
    barra.style.display = "none";
    btnReabrir.style.display = "block";
  });
  btnReabrir.addEventListener("click", () => {
    barra.style.display = "flex";
    btnReabrir.style.display = "none";
  });

  barra.appendChild(btnOcultar);
  document.body.appendChild(barra);
  document.body.appendChild(btnReabrir);

  aplicarTema(temaGuardado);
})();
