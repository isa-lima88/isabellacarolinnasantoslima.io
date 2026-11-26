/* =====================================================================
   PORTFÓLIO ISABELLA — interações (menu, filtro de bimestre, janelas)

   ONDE EDITAR O CONTEÚDO:
   - Matérias (por bimestre) → data/materias.json
   - Projetos                → data/projetos.json
   - Reflexões anuais        → data/reflexoes.json
   Depois de editar, rode "npm run seed" e reinicie o servidor.
   - Link do vídeo           → atributo data-video-url (index.html)
   - Código exibido          → bloco <code> (index.html)

   O que este arquivo faz: busca matérias, projetos e reflexões na API
   (fetch), monta os cards na página e cuida de mostrar/esconder as janelas.
   ===================================================================== */

// Troca caracteres especiais por texto seguro antes de colocar no HTML
const esc = (texto) => String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Pede os dados para a API; se der erro, devolve null
async function buscarApi(caminho) {
    try {
        const resposta = await fetch(caminho);
        if (!resposta.ok) throw new Error("Erro " + resposta.status);
        return await resposta.json();
    } catch (erro) {
        console.error("Não foi possível carregar " + caminho, erro);
        return null;
    }
}

// Transforma um texto com linhas em branco em vários <p>
const paragrafos = (texto) => String(texto ?? "")
    .split(/\n\s*\n/)
    .map(p => `<p>${esc(p)}</p>`)
    .join("");

// ---------- Cards das matérias (GET /api/materias) ----------
function montarMaterias(materias) {
    const grid = document.querySelector("#lista-materias");
    if (!grid) return;

    if (!materias) {
        grid.innerHTML = '<p class="code-tab__placeholder">Não foi possível carregar as matérias. Abra o site pelo servidor (npm start).</p>';
        return;
    }

    grid.innerHTML = materias.map((materia, i) => {
        const blocos = [1, 2, 3, 4].map(n => {
            const bim = (materia.bimestres || {})[n] || {};
            const lista = (bim.itens || []).length
                ? `<ul>${bim.itens.map(item => `<li>${esc(item)}</li>`).join("")}</ul>`
                : "";
            return `
                        <div class="bim-conteudo${n === 1 ? " is-active" : ""}" data-bimestre="${n}">
                            <p class="bim-resumo">${esc(bim.resumo)}</p>
                            <div class="bim-detalhes">
                                ${(bim.paragrafos || []).map(p => `<p>${esc(p)}</p>`).join("")}
                                ${lista}
                            </div>
                        </div>`;
        }).join("");

        return `
                <article class="subject-card reveal${i % 2 === 1 ? " reveal-delay" : ""}">
                    <div class="subject-image">
                        <img src="${esc(materia.icone)}" alt="Representação visual de ${esc(materia.nome)}" loading="lazy">
                        <span class="subject-index">${String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <div class="subject-body">
                        <p class="subject-type">${esc(materia.classe)}</p>
                        <h3>${esc(materia.nome)}</h3>
                        ${blocos}
                        <button class="text-button subject-button" type="button">Ver detalhes <span>↗</span></button>
                    </div>
                </article>`;
    }).join("");
}

// ---------- Lista de projetos (GET /api/projetos) e textos das janelas ----------
function montarProjetos(projetos) {
    const lista = document.querySelector("#lista-projetos");
    const janelas = document.querySelector("#conteudos-janelas");
    if (!lista) return;

    if (!projetos) {
        lista.innerHTML = '<p class="code-tab__placeholder">Não foi possível carregar os projetos.</p>';
        return;
    }

    lista.innerHTML = projetos.map((projeto, i) => `
                <button class="project-item reveal${i % 2 === 1 ? " reveal-delay" : ""}" type="button" data-project="${esc(projeto.nome)}">
                    <span class="project-meta">${esc(projeto.classe)}</span>
                    <span class="project-main">
                        <strong>${esc(projeto.nome)}</strong>
                        <small>${esc(projeto.descricao)}</small>
                    </span>
                    <span class="project-arrow">${esc(projeto.icone)}</span>
                </button>`).join("");

    janelas.insertAdjacentHTML("beforeend", projetos.map(projeto => `
        <div class="conteudo-oculto" data-conteudo="${esc(projeto.nome)}">
            ${paragrafos(projeto.atuacao)}
        </div>`).join(""));
}

// ---------- Lista de reflexões anuais (GET /api/reflexoes) e textos das janelas ----------
function montarReflexoes(reflexoes) {
    const lista = document.querySelector("#lista-reflexoes");
    const janelas = document.querySelector("#conteudos-janelas");
    if (!lista) return;

    if (!reflexoes) {
        lista.innerHTML = '<p class="code-tab__placeholder">Não foi possível carregar as reflexões.</p>';
        return;
    }

    lista.innerHTML = reflexoes.map((reflexao, i) => `
                        <button type="button" class="reflection-item" data-reflection="${esc(reflexao.titulo)}">
                            <span>${String(i + 1).padStart(2, "0")}</span>
                            <strong>${esc(reflexao.titulo)}</strong>
                            <i>↗</i>
                        </button>`).join("");

    janelas.insertAdjacentHTML("beforeend", reflexoes.map(reflexao => `
        <div class="conteudo-oculto" data-conteudo="${esc(reflexao.titulo)}">
            ${(reflexao.itens || []).map(item => paragrafos(item.texto)).join("")}
        </div>`).join(""));
}

document.addEventListener("DOMContentLoaded", async () => {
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

    /* ---------- Conteúdo vindo da API ---------- */
    // Busca as 3 listas ao mesmo tempo e monta a página ANTES de ligar os
    // botões, a revelação ao rolar e as janelas (que dependem dos elementos).
    const [materias, projetos, reflexoes] = await Promise.all([
        buscarApi("/api/materias"),
        buscarApi("/api/projetos"),
        buscarApi("/api/reflexoes")
    ]);
    montarMaterias(materias);
    montarProjetos(projetos);
    montarReflexoes(reflexoes);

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
