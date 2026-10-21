document.addEventListener("DOMContentLoaded", async function () {
    const featuredRoot = document.querySelector("[data-featured-models-root]");
    const supabaseApi = window.TwoDesignSupabase;

    if (!featuredRoot || !supabaseApi || !supabaseApi.isReady) return;

    try {
        const models = await supabaseApi.getFeaturedModels();
        if (!models.length) return;

        const groups = {
            wedding: models.filter((item) => item.event_type === "wedding"),
            quinceanera: models.filter((item) => item.event_type === "quinceanera"),
            celebraciones: models.filter((item) => item.event_type === "celebraciones")
        };

        if (!groups.wedding.length && !groups.quinceanera.length && !groups.celebraciones.length) return;

        featuredRoot.innerHTML = `
            <h3 data-aos="fade-up">Modelos destacados</h3>
            ${renderFeaturedSection("Boda", "wedding", groups.wedding, false)}
            ${renderFeaturedSection("XV", "quinceanera", groups.quinceanera, true)}
            ${renderFeaturedSection("Celebracion", "celebraciones", groups.celebraciones, false)}
        `;

        if (typeof window.initFeaturedCarousels === "function") {
            window.initFeaturedCarousels(featuredRoot);
        }

        if (window.AOS && typeof window.AOS.refresh === "function") {
            window.AOS.refresh();
        }
    } catch (error) {
        console.error("No se pudieron cargar los modelos destacados desde Supabase.", error);
    }
});

function renderFeaturedSection(title, eventType, items, isXV) {
    if (!items.length) return "";

    const slides = chunk(items, 2);
    const sectionClass = isXV ? "featured-section featured-section-xv" : "featured-section";
    const label = title.toLowerCase();

    return `<div class="${sectionClass}" data-aos="zoom-in">
            <h4>${title}</h4>
            <div class="featured-carousel" data-featured-carousel>
                ${slides.map((slide, index) => `<div class="featured-slide${index === 0 ? " active" : ""}">${slide.map((item) => renderFeaturedCard(item, title, isXV)).join("")}</div>`).join("")}
                ${slides.length > 1 ? `<div class="featured-dots" aria-label="Navegacion de modelos destacados ${label}">${slides.map((_, index) => `<button class="featured-dot${index === 0 ? " active" : ""}" type="button" aria-label="Ver modelos de ${label} ${index + 1}"></button>`).join("")}</div>` : ""}
            </div>
        </div>`;
}

function renderFeaturedCard(item, sectionTitle, isXV) {
    const cardClass = isXV ? "featured-card featured-card-xv" : "featured-card";
    const safeName = escapeHtml(item.name || "Modelo");
    const safeImage = escapeHtml(item.cover_image_url || "");
    const safeDemoUrl = escapeHtml(item.demo_url || "#");
    const altText = `${safeName} para ${sectionTitle.toLowerCase()}`;

    return `<article class="${cardClass}">
            <img src="${safeImage}" alt="${altText}" loading="lazy">
            <h4>${safeName}</h4>
            <div class="featured-actions">
                <a href="${safeDemoUrl}" class="btn" target="_blank" rel="noopener noreferrer">Ver Invitacion</a>
            </div>
        </article>`;
}

function chunk(items, size) {
    const result = [];
    for (let index = 0; index < items.length; index += size) {
        result.push(items.slice(index, index + size));
    }
    return result;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
