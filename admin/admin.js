const FEATURED_HOME_BUY_URLS = new Set([
    "/wedding/web/Modelo-8/modelo-elegance.html",
    "/wedding/web/Modelo-7/modelo-olivo.html",
    "/wedding/web/Modelo-6/modelo-romero.html",
    "/wedding/web/Modelo-9/modelo-nude.html",
    "/quinceanera/web/Modelo-13/modelo-champagne.html",
    "/quinceanera/web/Modelo-9/modelo-princesa-y-el-sapo.html",
    "/quinceanera/web/Modelo-10/modelo-rose.html",
    "/quinceanera/web/Modelo-12/modelo-coquette.html",
    "/celebraciones/web/Modelo-4/modelo-gatsby.html",
    "/celebraciones/web/Modelo-2/modelo-fabulous.html",
    "/celebraciones/web/Modelo-3/modelo-black.html",
    "/celebraciones/web/Modelo-1/modelo-sun.html"
]);

document.addEventListener("DOMContentLoaded", function () {
    const api = window.TwoDesignSupabase;
    if (!api || !api.isReady) return;

    const loginView = document.getElementById("login-view");
    const appView = document.getElementById("app-view");
    const loginForm = document.getElementById("login-form");
    const bannerForm = document.getElementById("banner-form");
    const modelForm = document.getElementById("model-form");
    const reviewForm = document.getElementById("review-form");
    const bannersList = document.getElementById("banners-list");
    const modelsList = document.getElementById("models-list");
    const reviewsList = document.getElementById("reviews-list");
    const loginStatus = document.getElementById("login-status");
    const bannerFormStatus = document.getElementById("banner-form-status");
    const modelFormStatus = document.getElementById("model-form-status");
    const reviewFormStatus = document.getElementById("review-form-status");
    const sessionEmail = document.getElementById("session-email");
    const logoutButton = document.getElementById("logout-button");
    const resetBannerFormButton = document.getElementById("reset-banner-form-button");
    const resetModelFormButton = document.getElementById("reset-model-form-button");
    const resetReviewFormButton = document.getElementById("reset-form-button");
    const refreshBannersButton = document.getElementById("refresh-banners-button");
    const refreshModelsButton = document.getElementById("refresh-models-button");
    const importModelsButton = document.getElementById("import-models-button");
    const refreshReviewsButton = document.getElementById("refresh-button");

    loginForm.addEventListener("submit", onLoginSubmit);
    bannerForm.addEventListener("submit", onBannerSubmit);
    modelForm.addEventListener("submit", onModelSubmit);
    reviewForm.addEventListener("submit", onReviewSubmit);
    logoutButton.addEventListener("click", onLogout);
    resetBannerFormButton.addEventListener("click", resetBannerForm);
    resetModelFormButton.addEventListener("click", resetModelForm);
    resetReviewFormButton.addEventListener("click", resetReviewForm);
    refreshBannersButton.addEventListener("click", loadBanners);
    refreshModelsButton.addEventListener("click", loadModels);
    importModelsButton.addEventListener("click", importExistingModels);
    refreshReviewsButton.addEventListener("click", loadReviews);
    bannersList.addEventListener("click", onBannerAction);
    modelsList.addEventListener("click", onModelAction);
    reviewsList.addEventListener("click", onReviewAction);

    initialize();

    async function initialize() {
        try {
            const session = await api.getSession();
            if (session?.user) {
                showApp(session.user.email || "");
                await loadBanners();
                await loadModels();
                await loadReviews();
                return;
            }
        } catch (error) {
            setStatus(loginStatus, getErrorMessage(error), true);
        }

        showLogin();
    }

    async function onLoginSubmit(event) {
        event.preventDefault();
        setStatus(loginStatus, "Ingresando...");

        const formData = new FormData(loginForm);

        try {
            const result = await api.signIn(
                String(formData.get("email") || "").trim(),
                String(formData.get("password") || "")
            );

            showApp(result.user?.email || "");
            loginForm.reset();
            await loadBanners();
            await loadModels();
            await loadReviews();
            setStatus(loginStatus, "");
        } catch (error) {
            setStatus(loginStatus, getErrorMessage(error), true);
        }
    }

    async function onLogout() {
        try {
            await api.signOut();
            resetBannerForm();
            resetModelForm();
            resetReviewForm();
            bannersList.innerHTML = "";
            modelsList.innerHTML = "";
            reviewsList.innerHTML = "";
            setStatus(bannerFormStatus, "");
            setStatus(modelFormStatus, "");
            setStatus(reviewFormStatus, "");
            showLogin();
        } catch (error) {
            setStatus(reviewFormStatus, getErrorMessage(error), true);
        }
    }

    async function loadBanners() {
        bannersList.innerHTML = '<p class="admin-empty">Cargando banners...</p>';

        try {
            const banners = await api.getAllBanners();
            if (!banners.length) {
                bannersList.innerHTML = '<p class="admin-empty">Todavia no hay banners.</p>';
                return;
            }

            bannersList.innerHTML = banners.map(renderBannerCard).join("");
        } catch (error) {
            bannersList.innerHTML = '<p class="admin-empty">No se pudieron cargar los banners.</p>';
            setStatus(bannerFormStatus, getErrorMessage(error), true);
        }
    }

    async function loadModels() {
        modelsList.innerHTML = '<p class="admin-empty">Cargando modelos...</p>';

        try {
            const models = await api.getAllModels();
            if (!models.length) {
                modelsList.innerHTML = '<p class="admin-empty">Todavia no hay modelos.</p>';
                return;
            }

            modelsList.innerHTML = models.map(renderModelCard).join("");
        } catch (error) {
            modelsList.innerHTML = '<p class="admin-empty">No se pudieron cargar los modelos.</p>';
            setStatus(modelFormStatus, getErrorMessage(error), true);
        }
    }

    async function loadReviews() {
        reviewsList.innerHTML = '<p class="admin-empty">Cargando reviews...</p>';

        try {
            const reviews = await api.getAllReviews();
            if (!reviews.length) {
                reviewsList.innerHTML = '<p class="admin-empty">Todavia no hay reviews.</p>';
                return;
            }

            reviewsList.innerHTML = reviews.map(renderReviewCard).join("");
        } catch (error) {
            reviewsList.innerHTML = '<p class="admin-empty">No se pudieron cargar los reviews.</p>';
            setStatus(reviewFormStatus, getErrorMessage(error), true);
        }
    }

    async function onBannerSubmit(event) {
        event.preventDefault();
        setStatus(bannerFormStatus, "Guardando...");

        const payload = getBannerPayload();
        const id = String(new FormData(bannerForm).get("id") || "").trim();

        try {
            if (id) {
                await api.updateBanner(id, payload);
                setStatus(bannerFormStatus, "Banner actualizado.");
            } else {
                await api.createBanner(payload);
                setStatus(bannerFormStatus, "Banner creado.");
            }

            resetBannerForm();
            await loadBanners();
        } catch (error) {
            setStatus(bannerFormStatus, getErrorMessage(error), true);
        }
    }

    async function onModelSubmit(event) {
        event.preventDefault();
        setStatus(modelFormStatus, "Guardando modelo e imagenes...");

        const id = String(new FormData(modelForm).get("id") || "").trim();
        const existingModel = id ? await getExistingModel(id) : null;

        try {
            const payload = await getModelPayload(existingModel);

            if (id) {
                await api.updateModel(id, payload);
                setStatus(modelFormStatus, "Modelo actualizado.");
            } else {
                await api.createModel(payload);
                setStatus(modelFormStatus, "Modelo creado.");
            }

            resetModelForm();
            await loadModels();
        } catch (error) {
            setStatus(modelFormStatus, getErrorMessage(error), true);
        }
    }

    async function onReviewSubmit(event) {
        event.preventDefault();
        setStatus(reviewFormStatus, "Guardando...");

        const payload = getReviewPayload();
        const id = String(new FormData(reviewForm).get("id") || "").trim();

        try {
            if (id) {
                await api.updateReview(id, payload);
                setStatus(reviewFormStatus, "Review actualizado.");
            } else {
                await api.createReview(payload);
                setStatus(reviewFormStatus, "Review creado.");
            }

            resetReviewForm();
            await loadReviews();
        } catch (error) {
            setStatus(reviewFormStatus, getErrorMessage(error), true);
        }
    }

    async function onBannerAction(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const { action, id } = button.dataset;
        if (!action || !id) return;

        if (action === "edit") {
            fillBannerForm(JSON.parse(decodeURIComponent(button.dataset.banner || "%7B%7D")));
            setStatus(bannerFormStatus, "Editando banner.");
            return;
        }

        try {
            if (action === "toggle") {
                const visible = button.dataset.visible === "true";
                await api.updateBanner(id, { visible: !visible });
                setStatus(bannerFormStatus, visible ? "Banner ocultado." : "Banner visible de nuevo.");
            }

            if (action === "delete") {
                const confirmed = window.confirm("Se borrara este banner. Deseas continuar?");
                if (!confirmed) return;

                await api.deleteBanner(id);
                setStatus(bannerFormStatus, "Banner borrado.");
            }

            await loadBanners();
        } catch (error) {
            setStatus(bannerFormStatus, getErrorMessage(error), true);
        }
    }

    async function onModelAction(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const { action, id } = button.dataset;
        if (!action || !id) return;

        if (action === "edit") {
            fillModelForm(JSON.parse(decodeURIComponent(button.dataset.model || "%7B%7D")));
            setStatus(modelFormStatus, "Editando modelo.");
            return;
        }

        try {
            if (action === "toggle") {
                const visible = button.dataset.visible === "true";
                await api.updateModel(id, { visible: !visible });
                setStatus(modelFormStatus, visible ? "Modelo ocultado." : "Modelo visible de nuevo.");
            }

            if (action === "delete") {
                const confirmed = window.confirm("Se borrara este modelo. Deseas continuar?");
                if (!confirmed) return;

                await api.deleteModel(id);
                setStatus(modelFormStatus, "Modelo borrado.");
            }

            await loadModels();
        } catch (error) {
            setStatus(modelFormStatus, getErrorMessage(error), true);
        }
    }

    async function onReviewAction(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const { action, id } = button.dataset;
        if (!action || !id) return;

        if (action === "edit") {
            fillReviewForm(JSON.parse(decodeURIComponent(button.dataset.review || "%7B%7D")));
            setStatus(reviewFormStatus, "Editando review.");
            return;
        }

        try {
            if (action === "toggle") {
                const visible = button.dataset.visible === "true";
                await api.updateReview(id, { visible: !visible });
                setStatus(reviewFormStatus, visible ? "Review ocultado." : "Review visible de nuevo.");
            }

            if (action === "delete") {
                const confirmed = window.confirm("Se borrara este review. Deseas continuar?");
                if (!confirmed) return;

                await api.deleteReview(id);
                setStatus(reviewFormStatus, "Review borrado.");
            }

            await loadReviews();
        } catch (error) {
            setStatus(reviewFormStatus, getErrorMessage(error), true);
        }
    }

    async function importExistingModels() {
        setStatus(modelFormStatus, "Importando modelos actuales...");

        try {
            const catalog = window.MODEL_CATALOG || {};
            const existingModels = await api.getAllModels();
            const existingBuyUrls = new Set(existingModels.map((item) => item.buy_url).filter(Boolean));
            const modelsToCreate = [];

            Object.entries(catalog).forEach(([groupKey, items]) => {
                const mapping = mapGroupKey(groupKey);
                if (!mapping || !Array.isArray(items)) return;

                items.forEach((item, index) => {
                    if (!item.buy || existingBuyUrls.has(item.buy) || mapping.formatType !== "web") return;

                    modelsToCreate.push({
                        name: item.name,
                        event_type: mapping.eventType,
                        format_type: mapping.formatType,
                        price: item.price || null,
                        cover_image_url: item.image || null,
                        gallery: Array.isArray(item.gallery) ? item.gallery : [],
                        demo_url: item.demo || null,
                        buy_url: item.buy,
                        visible: true,
                        featured_home: FEATURED_HOME_BUY_URLS.has(item.buy),
                        sort_order: index + 1
                    });
                });
            });

            if (!modelsToCreate.length) {
                setStatus(modelFormStatus, "No hay modelos nuevos por importar.");
                return;
            }

            await api.createModelsBulk(modelsToCreate);
            setStatus(modelFormStatus, `${modelsToCreate.length} modelos importados.`);
            await loadModels();
        } catch (error) {
            setStatus(modelFormStatus, getErrorMessage(error), true);
        }
    }

    function getBannerPayload() {
        const formData = new FormData(bannerForm);
        return {
            title: String(formData.get("title") || "").trim(),
            message: String(formData.get("message") || "").trim(),
            button_text: String(formData.get("button_text") || "").trim(),
            button_url: String(formData.get("button_url") || "").trim(),
            visible: formData.get("visible") === "on",
            start_at: normalizeDateField(formData.get("start_at")),
            end_at: normalizeDateField(formData.get("end_at")),
            sort_order: Number(formData.get("sort_order") || 0)
        };
    }

    function getModelPayload(existingModel) {
        const formData = new FormData(modelForm);

        return uploadModelAssets().then((uploads) => ({
            name: String(formData.get("name") || "").trim(),
            event_type: String(formData.get("event_type") || "wedding").trim(),
            format_type: String(formData.get("format_type") || "web").trim(),
            price: normalizeNumberField(formData.get("price")),
            cover_image_url: uploads.coverImageUrl || existingModel?.cover_image_url || null,
            gallery: uploads.galleryUrls.length ? uploads.galleryUrls : (Array.isArray(existingModel?.gallery) ? existingModel.gallery : []),
            demo_url: String(formData.get("demo_url") || "").trim() || null,
            buy_url: String(formData.get("buy_url") || "").trim(),
            visible: formData.get("visible") === "on",
            featured_home: formData.get("featured_home") === "on",
            sort_order: Number(formData.get("sort_order") || 0)
        }));
    }

    async function getExistingModel(id) {
        const models = await api.getAllModels();
        return models.find((item) => item.id === id) || null;
    }

    async function uploadModelAssets() {
        const formData = new FormData(modelForm);
        const eventType = String(formData.get("event_type") || "wedding").trim();
        const formatType = String(formData.get("format_type") || "web").trim();
        const baseFolder = `models/${eventType}/${formatType}`;
        const coverFile = modelForm.elements.cover_image_file.files[0];
        const galleryFiles = Array.from(modelForm.elements.gallery_files.files || []);
        let coverImageUrl = null;
        let galleryUrls = [];

        if (coverFile) {
            coverImageUrl = await api.uploadSiteAsset(coverFile, `${baseFolder}/cover`);
        }

        if (galleryFiles.length) {
            galleryUrls = await Promise.all(
                galleryFiles.map((file) => api.uploadSiteAsset(file, `${baseFolder}/gallery`))
            );
        }

        return { coverImageUrl, galleryUrls };
    }

    function getReviewPayload() {
        const formData = new FormData(reviewForm);
        return {
            name: String(formData.get("name") || "").trim(),
            initial: String(formData.get("initial") || "").trim().slice(0, 1).toUpperCase(),
            review_text: String(formData.get("review_text") || "").trim(),
            rating: Number(formData.get("rating") || 5),
            source_url: String(formData.get("source_url") || "").trim() || null,
            visible: formData.get("visible") === "on",
            sort_order: Number(formData.get("sort_order") || 0)
        };
    }

    function fillBannerForm(banner) {
        bannerForm.elements.id.value = banner.id || "";
        bannerForm.elements.title.value = banner.title || "";
        bannerForm.elements.message.value = banner.message || "";
        bannerForm.elements.button_text.value = banner.button_text || "";
        bannerForm.elements.button_url.value = banner.button_url || "";
        bannerForm.elements.sort_order.value = Number(banner.sort_order || 0);
        bannerForm.elements.visible.checked = Boolean(banner.visible);
        bannerForm.elements.start_at.value = toDateTimeLocalValue(banner.start_at);
        bannerForm.elements.end_at.value = toDateTimeLocalValue(banner.end_at);
    }

    function fillModelForm(model) {
        modelForm.elements.id.value = model.id || "";
        modelForm.elements.name.value = model.name || "";
        modelForm.elements.event_type.value = model.event_type || "wedding";
        modelForm.elements.format_type.value = model.format_type || "web";
        modelForm.elements.price.value = model.price ?? "";
        modelForm.elements.demo_url.value = model.demo_url || "";
        modelForm.elements.buy_url.value = model.buy_url || "";
        modelForm.elements.visible.checked = Boolean(model.visible);
        modelForm.elements.featured_home.checked = Boolean(model.featured_home);
        modelForm.elements.sort_order.value = Number(model.sort_order || 0);
    }

    function fillReviewForm(review) {
        reviewForm.elements.id.value = review.id || "";
        reviewForm.elements.name.value = review.name || "";
        reviewForm.elements.initial.value = review.initial || "";
        reviewForm.elements.sort_order.value = Number(review.sort_order || 0);
        reviewForm.elements.rating.value = Number(review.rating || 5);
        reviewForm.elements.source_url.value = review.source_url || "";
        reviewForm.elements.review_text.value = review.review_text || "";
        reviewForm.elements.visible.checked = Boolean(review.visible);
    }

    function resetBannerForm() {
        bannerForm.reset();
        bannerForm.elements.id.value = "";
        bannerForm.elements.visible.checked = true;
        bannerForm.elements.sort_order.value = 0;
        bannerForm.elements.start_at.value = "";
        bannerForm.elements.end_at.value = "";
    }

    function resetModelForm() {
        modelForm.reset();
        modelForm.elements.id.value = "";
        modelForm.elements.event_type.value = "wedding";
        modelForm.elements.format_type.value = "web";
        modelForm.elements.price.value = "";
        modelForm.elements.demo_url.value = "";
        modelForm.elements.buy_url.value = "";
        modelForm.elements.visible.checked = true;
        modelForm.elements.featured_home.checked = false;
        modelForm.elements.sort_order.value = 0;
    }

    function resetReviewForm() {
        reviewForm.reset();
        reviewForm.elements.id.value = "";
        reviewForm.elements.visible.checked = true;
        reviewForm.elements.rating.value = 5;
        reviewForm.elements.sort_order.value = 0;
    }

    function showApp(email) {
        loginView.classList.add("hidden");
        appView.classList.remove("hidden");
        sessionEmail.textContent = email;
    }

    function showLogin() {
        appView.classList.add("hidden");
        loginView.classList.remove("hidden");
        setStatus(loginStatus, "");
    }

    function renderBannerCard(banner) {
        const safeBanner = encodeURIComponent(JSON.stringify(banner));
        const visibilityLabel = banner.visible ? "Ocultar" : "Mostrar";
        const schedule = [
            banner.start_at ? `Desde: ${formatDateTime(banner.start_at)}` : "Sin fecha de inicio",
            banner.end_at ? `Hasta: ${formatDateTime(banner.end_at)}` : "Sin fecha de fin"
        ].join(" | ");

        return `<article class="admin-entry-card">
            <div class="admin-review-top">
                <div>
                    <h3>${escapeHtml(banner.title || "Banner")}</h3>
                    <p class="admin-review-meta">Estado: ${banner.visible ? "Visible" : "Oculto"} | Orden: ${Number(banner.sort_order || 0)}</p>
                    <p class="admin-review-meta">${escapeHtml(schedule)}</p>
                </div>
            </div>
            <p class="admin-review-text">${escapeHtml(banner.message || "")}</p>
            <p class="admin-review-meta">Boton: ${escapeHtml(banner.button_text || "-")}</p>
            <div class="admin-entry-actions">
                <button type="button" class="admin-btn" data-action="edit" data-id="${banner.id}" data-banner="${safeBanner}">Editar</button>
                <button type="button" class="admin-btn admin-btn-secondary" data-action="toggle" data-id="${banner.id}" data-visible="${banner.visible}">${visibilityLabel}</button>
                <a class="admin-btn admin-btn-secondary" href="${escapeHtml(banner.button_url || "#")}" target="_blank" rel="noopener noreferrer">Abrir link</a>
                <button type="button" class="admin-btn admin-btn-danger" data-action="delete" data-id="${banner.id}">Borrar</button>
            </div>
        </article>`;
    }

    function renderModelCard(model) {
        const safeModel = encodeURIComponent(JSON.stringify(model));
        const visibilityLabel = model.visible ? "Ocultar" : "Mostrar";
        const galleryCount = Array.isArray(model.gallery) ? model.gallery.length : 0;

        return `<article class="admin-entry-card">
            <div class="admin-review-top">
                <div>
                    <h3>${escapeHtml(model.name || "Modelo")}</h3>
                    <p class="admin-review-meta">${escapeHtml(formatEventType(model.event_type))} | ${escapeHtml(formatType(model.format_type))} | Orden: ${Number(model.sort_order || 0)}</p>
                    <p class="admin-review-meta">Estado: ${model.visible ? "Visible" : "Oculto"} | Home: ${model.featured_home ? "Destacado" : "Normal"}</p>
                </div>
            </div>
            <p class="admin-review-text">Portada: ${escapeHtml(model.cover_image_url || "Sin portada")}</p>
            <p class="admin-review-meta">Galeria: ${galleryCount} imagenes | Precio: ${model.price ?? "-"}</p>
            <div class="admin-entry-actions">
                <button type="button" class="admin-btn" data-action="edit" data-id="${model.id}" data-model="${safeModel}">Editar</button>
                <button type="button" class="admin-btn admin-btn-secondary" data-action="toggle" data-id="${model.id}" data-visible="${model.visible}">${visibilityLabel}</button>
                <a class="admin-btn admin-btn-secondary" href="${escapeHtml(model.demo_url || model.buy_url || "#")}" target="_blank" rel="noopener noreferrer">Abrir demo</a>
                <button type="button" class="admin-btn admin-btn-danger" data-action="delete" data-id="${model.id}">Borrar</button>
            </div>
        </article>`;
    }

    function renderReviewCard(review) {
        const safeReview = encodeURIComponent(JSON.stringify(review));
        const visibilityLabel = review.visible ? "Ocultar" : "Mostrar";
        const sourceLink = review.source_url
            ? `<a class="admin-btn admin-btn-secondary" href="${escapeHtml(review.source_url)}" target="_blank" rel="noopener noreferrer">Abrir resena</a>`
            : "";

        return `<article class="admin-review-card">
            <div class="admin-review-top">
                <div>
                    <h3>${escapeHtml(review.name || "Cliente")}</h3>
                    <p class="admin-review-meta">Inicial: ${escapeHtml(review.initial || "-")} | ${Number(review.rating || 5)}/5 estrellas | Orden: ${Number(review.sort_order || 0)}</p>
                    <p class="admin-review-meta">Estado: ${review.visible ? "Visible" : "Oculto"}</p>
                </div>
            </div>
            <p class="admin-review-text">${escapeHtml(review.review_text || "")}</p>
            <div class="admin-review-actions">
                <button type="button" class="admin-btn" data-action="edit" data-id="${review.id}" data-review="${safeReview}">Editar</button>
                <button type="button" class="admin-btn admin-btn-secondary" data-action="toggle" data-id="${review.id}" data-visible="${review.visible}">${visibilityLabel}</button>
                ${sourceLink}
                <button type="button" class="admin-btn admin-btn-danger" data-action="delete" data-id="${review.id}">Borrar</button>
            </div>
        </article>`;
    }

    function normalizeDateField(value) {
        const normalized = String(value || "").trim();
        return normalized ? new Date(normalized).toISOString() : null;
    }

    function normalizeNumberField(value) {
        const normalized = String(value || "").trim();
        return normalized ? Number(normalized) : null;
    }

    function toDateTimeLocalValue(value) {
        if (!value) return "";

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";

        const offset = date.getTimezoneOffset();
        const localDate = new Date(date.getTime() - offset * 60000);
        return localDate.toISOString().slice(0, 16);
    }

    function formatDateTime(value) {
        if (!value) return "";

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";

        return date.toLocaleString("es-GT", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function formatEventType(value) {
        const labels = {
            wedding: "Boda",
            quinceanera: "XV",
            celebraciones: "Celebracion"
        };

        return labels[value] || value || "-";
    }

    function formatType(value) {
        const labels = {
            web: "Web",
        };

        return labels[value] || value || "-";
    }

    function mapGroupKey(groupKey) {
        const [eventType, formatType] = String(groupKey || "").split("-");
        const validEvents = new Set(["wedding", "quinceanera", "celebraciones"]);
        const validFormats = new Set(["web"]);

        if (!validEvents.has(eventType) || !validFormats.has(formatType)) {
            return null;
        }

        return { eventType, formatType };
    }

    function setStatus(element, message, isError) {
        element.textContent = message || "";
        element.classList.toggle("error", Boolean(isError));
    }

    function getErrorMessage(error) {
        return error?.message || "Ocurrio un error.";
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }
});
