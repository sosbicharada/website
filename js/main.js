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