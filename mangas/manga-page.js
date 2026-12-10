(() => {
    const synopsis = document.querySelector("[data-synopsis]");
    const synopsisToggle = document.querySelector("[data-synopsis-toggle]");

    if (synopsis && synopsisToggle) {
        const isTruncated = synopsis.scrollHeight > synopsis.clientHeight + 1;
        synopsisToggle.hidden = !isTruncated;

        if (isTruncated) {
            synopsis.classList.add("is-truncated");
        }

        synopsisToggle.addEventListener("click", () => {
            const isExpanded = synopsisToggle.getAttribute("aria-expanded") === "true";
            synopsisToggle.setAttribute("aria-expanded", String(!isExpanded));
            synopsis.classList.toggle("is-expanded", !isExpanded);
            synopsisToggle.querySelector("[data-toggle-label]").textContent = isExpanded
                ? "Ler sinopse completa"
                : "Mostrar menos";
        });
    }

    const chapterList = document.querySelector("[data-chapter-list]");

    if (chapterList) {
        const entries = [...chapterList.querySelectorAll("[data-chapter-number]")];

        if (entries.length === 0) {
            throw new Error("Adicione pelo menos um capítulo à lista desta página.");
        }

        const chapterTotal = chapterList.closest(".chapter-card")?.querySelector(".chapter-total");
        if (!chapterTotal) {
            throw new Error("O total de capítulos não foi encontrado nesta página.");
        }

        chapterTotal.textContent = `Total: ${entries.length}`;

        for (const entry of entries) {
            const number = entry.dataset.chapterNumber.trim();
            const titleText = entry.dataset.chapterTitle?.trim() || `Capítulo ${number}`;
            const chapterUrl = entry.dataset.chapterUrl.trim();

            if (!/^\d{1,3}$/.test(number)) {
                throw new Error(`Número de capítulo inválido: ${number}`);
            }

            const row = document.createElement(chapterUrl ? "a" : "div");
            row.className = chapterUrl ? "chapter-row" : "chapter-row chapter-row-pending";

            if (chapterUrl) {
                const url = new URL(chapterUrl, window.location.href);
                if (url.protocol !== "https:" && url.protocol !== "http:") {
                    throw new Error(`URL de capítulo inválida: ${chapterUrl}`);
                }

                row.href = url.href;
                row.target = "_blank";
                row.rel = "noopener noreferrer";
            }

            const badge = document.createElement("span");
            badge.className = "chapter-number";
            badge.textContent = number;

            const copy = document.createElement("span");
            copy.className = "chapter-copy";

            const title = document.createElement("span");
            title.className = "chapter-name";
            title.textContent = titleText;

            const subtitle = document.createElement("span");
            subtitle.className = "chapter-subtitle";
            subtitle.textContent = "Kokoro Scans · Português (BR)";
            copy.append(title, subtitle);

            const action = document.createElement("span");
            action.className = "chapter-action";
            action.textContent = chapterUrl ? "Ler ↗" : "Link do capítulo não informado";

            row.append(badge, copy, action);
            entry.replaceWith(row);
        }
    }

    const shareButton = document.querySelector("[data-share]");
    const toast = document.querySelector("[data-toast]");
    let toastTimeout;

    function showToast(message) {
        if (!toast) {
            return;
        }

        toast.textContent = message;
        toast.classList.add("is-visible");
        window.clearTimeout(toastTimeout);
        toastTimeout = window.setTimeout(() => {
            toast.classList.remove("is-visible");
        }, 2800);
    }

    if (shareButton) {
        shareButton.addEventListener("click", async () => {
            const canonicalUrl = document.querySelector('link[rel="canonical"]')?.href;
            const shareData = {
                title: document.querySelector("h1").textContent.trim(),
                url: canonicalUrl || window.location.href,
            };

            if (navigator.share) {
                try {
                    await navigator.share(shareData);
                    return;
                } catch (error) {
                    if (error.name === "AbortError") {
                        return;
                    }

                    console.error("Não foi possível abrir o compartilhamento nativo.", error);
                }
            }

            try {
                if (!navigator.clipboard) {
                    throw new Error("A área de transferência não está disponível neste navegador.");
                }

                await navigator.clipboard.writeText(shareData.url);
                showToast("Link copiado para compartilhar.");
            } catch (error) {
                console.error("Não foi possível copiar o link para compartilhar.", error);
                showToast("Não foi possível copiar. Copie o endereço pela barra do navegador.");
            }
        });
    }
})();
