document.addEventListener("DOMContentLoaded", async function () {
    const wrapper = document.querySelector("[data-testimonials-carousel]");
    const supabaseApi = window.TwoDesignSupabase;

    if (!wrapper || !supabaseApi || !supabaseApi.isReady) return;

    try {
        const reviews = await supabaseApi.getVisibleReviews();
        if (!reviews.length) return;

        wrapper.innerHTML = `${reviews.map((review, index) => renderReview(review, index === 0)).join("")}
            <div class="testimonial-dots" aria-label="Navegacion de testimonios">
                ${reviews.map((_, index) => `<button class="testimonial-dot${index === 0 ? " active" : ""}" type="button" aria-label="Testimonio ${index + 1}"></button>`).join("")}
            </div>`;

        if (typeof window.initTestimonialsCarousel === "function") {
            window.initTestimonialsCarousel(wrapper);
        }

        if (window.AOS && typeof window.AOS.refresh === "function") {
            window.AOS.refresh();
        }
    } catch (error) {
        console.error("No se pudieron cargar los reviews desde Supabase.", error);
    }
});

function renderReview(review, isActive) {
    const safeName = escapeHtml(review.name || "Cliente");
    const safeInitial = escapeHtml((review.initial || safeName.charAt(0) || "C").slice(0, 1));
    const safeText = escapeHtml(review.review_text || "");
    const safeUrl = escapeAttribute(review.source_url || "#");
    const stars = renderStars(review.rating || 5);

    return `<div class="testimonial testimonial-google${isActive ? " active" : ""}" data-aos="zoom-in">
                <div class="testimonial-google-header">
                    <div class="testimonial-google-avatar">${safeInitial}</div>
                    <div class="testimonial-google-meta">
                        <h4>${safeName}</h4>
                        <div class="testimonial-google-brand">
                            <span>Resena de Google</span>
                        </div>
                    </div>
                    <div class="testimonial-google-icon" aria-hidden="true">
                        <span class="g-blue">G</span><span class="g-red">o</span><span class="g-yellow">o</span><span class="g-blue">g</span><span class="g-green">l</span><span class="g-red">e</span>
                    </div>
                </div>
                <div class="stars">${stars}</div>
                <p>"${safeText}"</p>
                <a href="${safeUrl}" class="testimonial-google-link" target="_blank" rel="noopener noreferrer">Ver resena original</a>
            </div>`;
}

function renderStars(rating) {
    const normalizedRating = Math.max(1, Math.min(5, Number(rating) || 5));
    return Array.from({ length: normalizedRating }, () => '<i class="fas fa-star"></i>').join("");
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function escapeAttribute(value) {
    return escapeHtml(value);
}
