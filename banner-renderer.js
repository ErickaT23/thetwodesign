document.addEventListener("DOMContentLoaded", async function () {
    const promoPopup = document.getElementById("promo-popup");
    const supabaseApi = window.TwoDesignSupabase;

    if (!promoPopup || !supabaseApi || !supabaseApi.isReady) return;

    try {
        const banner = await supabaseApi.getActiveBanner();
        if (!banner) return;

        promoPopup.innerHTML = renderBannerPopup(banner);

        if (typeof window.initPromoPopup === "function") {
            window.initPromoPopup(promoPopup);
        }
    } catch (error) {
        console.error("No se pudo cargar el banner desde Supabase.", error);
    }
});

function renderBannerPopup(banner) {
    const safeTitle = escapeHtml(banner.title || "Aviso");
    const safeMessage = escapeHtml(banner.message || "");
    const safeButtonText = escapeHtml(banner.button_text || "Ver mas");
    const safeButtonUrl = escapeHtml(banner.button_url || "#");

    return `<div class="promo-popup" role="dialog" aria-modal="true" aria-labelledby="promo-popup-title">
            <button id="promo-popup-close" class="promo-popup-close" type="button" aria-label="Cerrar aviso">&times;</button>
            <h3 id="promo-popup-title">${safeTitle}</h3>
            <p>${safeMessage}</p>
            <a href="${safeButtonUrl}" class="promo-popup-btn" target="_blank" rel="noopener noreferrer">${safeButtonText}</a>
        </div>`;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
