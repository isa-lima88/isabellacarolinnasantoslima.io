/* =====================================================================
   PORTFÓLIO ISABELLA — interações (menu, filtro de bimestre, janelas)

   ESTE ARQUIVO NÃO PRECISA SER EDITADO PARA PREENCHER O CONTEÚDO.

   ONDE EDITAR O CONTEÚDO (tudo no index.html):
   - Cards das matérias por bimestre → seção "Matérias" (procure por
                                        "ONDE PREENCHER OS CARDS").
   - Textos de projetos e reflexões  → área "TEXTOS DAS JANELAS", perto
                                        do fim do index.html.
   - Link do vídeo                   → atributo data-video-url.
   - Código exibido                  → bloco <code>.

   O que este arquivo faz: só mostra/esconde o que já está escrito no HTML.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const loader = document.querySelector(".page-loader");
    const menuToggle = document.querySelector(".menu-toggle");
    const mobileNav = document.querySelector(".mobile-nav");
    const modal = document.querySelector("#info-modal");
    const modalEyebrow = document.querySelector("#modal-eyebrow");
    const modalTitle = document.querySelector("#modal-title");
    const modalText = document.querySelector("#modal-text");
    const modalClose = document.querySelector(".modal-close");

    /* ---------- Entrada suave da página ---------- */
    const hideLoader = () => loader?.classList.add("hidden");
    window.addEventListener("load", () => setTimeout(hideLoader, 450));
    setTimeout(hideLoader, 2500); // garante que o loader some mesmo se algo demorar

    /* ---------- Menu mobile ---------- */
    function setMenu(open) {
        if (!menuToggle || !mobileNav) return;
        mobileNav.classList.toggle("open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        mobileNav.setAttribute("aria-hidden", String(!open));
    }

    menuToggle?.addEventListener("click", () => setMenu(!mobileNav.classList.contains("open")));
    document.querySelectorAll(".mobile-nav a").forEach(link => link.addEventListener("click", () => setMenu(false)));

    document.addEventListener("click", event => {
        if (!mobileNav?.classList.contains("open")) return;
        if (!mobileNav.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 800) setMenu(false);
    });

    /* ---------- Revelação dos elementos ao rolar ---------- */
    const revealItems = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealItems.forEach(item => observer.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add("visible"));
    }

    /* ---------- Filtro de bimestres (Matérias) ---------- */
    // Os botões 1º/2º/3º/4º mostram, em cada card, o bloco
    // <div class="bim-conteudo" data-bimestre="N"> correspondente (escrito no HTML).
    const bimButtons = document.querySelectorAll(".bimestre-btn");
    const subjectGrid = document.querySelector(".subject-grid");
    const LS_BIM = "bella_bimestre_ativo"; // guarda o bimestre escolhido neste navegador
    let bimestreAtual = 1;

    function aplicarBimestre(n, animar) {
        bimestreAtual = n;

        // marca o botão ativo
        bimButtons.forEach(btn => {
            const ativo = Number(btn.dataset.bimestre) === n;
            btn.classList.toggle("is-active", ativo);
            btn.setAttribute("aria-pressed", String(ativo));
        });

        // em todos os cards: mostra só o bloco do bimestre escolhido
        document.querySelectorAll(".bim-conteudo").forEach(bloco => {
            bloco.classList.toggle("is-active", Number(bloco.dataset.bimestre) === n);
        });

        // pequena animação ao trocar
        if (animar && subjectGrid) {
            subjectGrid.classList.remove("is-switching");
            void subjectGrid.offsetWidth; // reinicia a animação
            subjectGrid.classList.add("is-switching");
        }
    }

    bimButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const n = Number(btn.dataset.bimestre);
            aplicarBimestre(n, true);
            try { localStorage.setItem(LS_BIM, String(n)); } catch (e) { /* sem armazenamento: tudo bem */ }
        });
    });

    let salvo = 1;
    try { salvo = Number(localStorage.getItem(LS_BIM)) || 1; } catch (e) { /* ignora */ }
    if (![1, 2, 3, 4].includes(salvo)) salvo = 1;
    aplicarBimestre(salvo, false);

    /* ---------- Janela de detalhes (modal) ---------- */
    // "origem" = elemento do HTML cujo conteúdo será copiado para dentro da janela.
    function abrirModal(eyebrow, titulo, origem) {
        modalEyebrow.textContent = eyebrow;
        modalTitle.textContent = titulo;
        modalText.innerHTML = origem
            ? origem.innerHTML
            : "<p>Conteúdo será adicionado aqui.</p>";

        if (typeof modal.showModal === "function") {
            modal.showModal();
        } else {
            modal.setAttribute("open", "");
        }
        document.body.classList.add("modal-open");
    }

    function fecharModal() {
        if (typeof modal.close === "function") {
            modal.close();
        } else {
            modal.removeAttribute("open");
        }
        document.body.classList.remove("modal-open");
    }

    // Procura, na área "TEXTOS DAS JANELAS", o bloco com data-conteudo igual ao nome
    function buscarConteudo(nome) {
        return Array.from(document.querySelectorAll("[data-conteudo]"))
            .find(el => el.dataset.conteudo === nome);
    }

    // Matérias: usa o <div class="bim-detalhes"> do bimestre ativo daquele card
    document.querySelectorAll(".subject-button").forEach(btn =>
        btn.addEventListener("click", () => {
            const card = btn.closest(".subject-card");
            const nome = card.querySelector("h3").textContent.trim();
            const origem = card.querySelector(".bim-conteudo.is-active .bim-detalhes");
            abrirModal("MATÉRIA • " + bimestreAtual + "º BIMESTRE", nome, origem);
        }));

    // Projetos e reflexões: usam os blocos da área "TEXTOS DAS JANELAS"
    document.querySelectorAll("[data-project]").forEach(item =>
        item.addEventListener("click", () =>
            abrirModal("PROJETO", item.dataset.project, buscarConteudo(item.dataset.project))));
    document.querySelectorAll("[data-reflection]").forEach(item =>
        item.addEventListener("click", () =>
            abrirModal("REFLEXÃO ANUAL", item.dataset.reflection, buscarConteudo(item.dataset.reflection))));

    modalClose?.addEventListener("click", fecharModal);
    modal?.addEventListener("click", event => { if (event.target === modal) fecharModal(); });
    modal?.addEventListener("close", () => document.body.classList.remove("modal-open"));

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && modal?.open) fecharModal();
    });

    /* ---------- Aba "Códigos": vídeo fixo + código fixo (iguais para todos) ---------- */
    const videoFrame = document.querySelector("#codeTabVideoFrame");
    const codeBlock = document.querySelector("#codeTabEditor");
    const copyBtn = document.querySelector("#codeTabCopy");

    function toEmbedUrl(rawUrl) {
        try {
            const url = new URL(rawUrl.trim());
            const host = url.hostname.replace("www.", "");

            if (host.includes("youtube.com") || host === "youtu.be") {
                let videoId = "";
                if (host === "youtu.be") {
                    videoId = url.pathname.slice(1);
                } else if (url.pathname.startsWith("/shorts/")) {
                    videoId = url.pathname.split("/shorts/")[1];
                } else {
                    videoId = url.searchParams.get("v");
                }
                if (videoId) return "https://www.youtube.com/embed/" + encodeURIComponent(videoId);
            }

            if (host.includes("vimeo.com")) {
                const parts = url.pathname.split("/").filter(Boolean);
                const videoId = parts[parts.length - 1];
                if (videoId) return "https://player.vimeo.com/video/" + encodeURIComponent(videoId);
            }

            return null;
        } catch (e) {
            return null;
        }
    }

    const videoUrl = (videoFrame?.dataset.videoUrl || "").trim();
    if (videoFrame && videoUrl) {
        const embed = toEmbedUrl(videoUrl);
        if (embed) {
            const iframe = document.createElement("iframe");
            iframe.src = embed;
            iframe.title = "Vídeo em destaque do portfólio";
            iframe.loading = "lazy";
            iframe.allow = "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
            iframe.referrerPolicy = "strict-origin-when-cross-origin";
            iframe.allowFullscreen = true;
            videoFrame.replaceChildren(iframe);
        } else {
            const p = document.createElement("p");
            p.className = "code-tab__placeholder";
            const a = document.createElement("a");
            a.href = videoUrl;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.textContent = "Abrir vídeo em nova aba";
            p.append("Não foi possível incorporar o vídeo. ", a);
            videoFrame.replaceChildren(p);
        }
    }

    if (copyBtn && codeBlock) {
        copyBtn.addEventListener("click", async () => {
            const original = copyBtn.textContent;
            try {
                await navigator.clipboard.writeText(codeBlock.innerText);
                copyBtn.textContent = "Copiado!";
                setTimeout(() => { copyBtn.textContent = original; }, 1500);
            } catch (e) {
                const sel = window.getSelection();
                const range = document.createRange();
                range.selectNodeContents(codeBlock);
                sel.removeAllRanges();
                sel.addRange(range);
            }
        });
    }
});
