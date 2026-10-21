window.TwoDesignSupabase = (function () {
    const config = window.TWO_DESIGN_SUPABASE_CONFIG;
    const sdk = window.supabase;

    if (!config || !config.url || !config.publishableKey || !sdk || !sdk.createClient) {
        return {
            client: null,
            isReady: false,
            async signIn() {
                throw new Error("Supabase no esta disponible.");
            },
            async signOut() {
                return null;
            },
            async getSession() {
                return null;
            },
            async getVisibleReviews() {
                return [];
            },
            async getActiveBanner() {
                return null;
            },
            async getAllReviews() {
                return [];
            },
            async getAllBanners() {
                return [];
            },
            async getVisibleModels() {
                return [];
            },
            async getVisibleModelsByGroup() {
                return [];
            },
            async getFeaturedModels() {
                return [];
            },
            async getAllModels() {
                return [];
            },
            async createReview() {
                throw new Error("Supabase no esta disponible.");
            },
            async updateReview() {
                throw new Error("Supabase no esta disponible.");
            },
            async deleteReview() {
                throw new Error("Supabase no esta disponible.");
            },
            async createBanner() {
                throw new Error("Supabase no esta disponible.");
            },
            async updateBanner() {
                throw new Error("Supabase no esta disponible.");
            },
            async deleteBanner() {
                throw new Error("Supabase no esta disponible.");
            },
            async createModel() {
                throw new Error("Supabase no esta disponible.");
            },
            async createModelsBulk() {
                throw new Error("Supabase no esta disponible.");
            },
            async updateModel() {
                throw new Error("Supabase no esta disponible.");
            },
            async deleteModel() {
                throw new Error("Supabase no esta disponible.");
            },
            async uploadSiteAsset() {
                throw new Error("Supabase no esta disponible.");
            }
        };
    }

    const client = sdk.createClient(config.url, config.publishableKey);

    return {
        client,
        isReady: true,
        async signIn(email, password) {
            const { data, error } = await client.auth.signInWithPassword({ email, password });

            if (error) throw error;
            return data;
        },
        async signOut() {
            const { error } = await client.auth.signOut();
            if (error) throw error;
        },
        async getSession() {
            const { data, error } = await client.auth.getSession();
            if (error) throw error;
            return data.session || null;
        },
        async getVisibleReviews() {
            const { data, error } = await client
                .from("reviews")
                .select("id, name, initial, review_text, rating, source_url, visible, sort_order")
                .eq("visible", true)
                .order("sort_order", { ascending: true })
                .order("created_at", { ascending: true });

            if (error) {
                throw error;
            }

            return Array.isArray(data) ? data : [];
        },
        async getActiveBanner() {
            const { data, error } = await client
                .from("banners")
                .select("id, title, message, button_text, button_url, visible, start_at, end_at, sort_order, created_at")
                .eq("visible", true)
                .order("sort_order", { ascending: true })
                .order("created_at", { ascending: true });

            if (error) throw error;
            const now = Date.now();
            const activeBanner = (Array.isArray(data) ? data : []).find((banner) => {
                const startAt = banner.start_at ? new Date(banner.start_at).getTime() : null;
                const endAt = banner.end_at ? new Date(banner.end_at).getTime() : null;
                const startsOnTime = startAt === null || startAt <= now;
                const endsOnTime = endAt === null || endAt >= now;
                return startsOnTime && endsOnTime;
            });

            return activeBanner || null;
        },
        async getAllReviews() {
            const { data, error } = await client
                .from("reviews")
                .select("id, name, initial, review_text, rating, source_url, visible, sort_order, created_at")
                .order("sort_order", { ascending: true })
                .order("created_at", { ascending: true });

            if (error) throw error;
            return Array.isArray(data) ? data : [];
        },
        async getAllBanners() {
            const { data, error } = await client
                .from("banners")
                .select("id, title, message, button_text, button_url, visible, start_at, end_at, sort_order, created_at")
                .order("sort_order", { ascending: true })
                .order("created_at", { ascending: true });

            if (error) throw error;
            return Array.isArray(data) ? data : [];
        },
        async getVisibleModels() {
            const { data, error } = await client
                .from("models")
                .select("id, name, event_type, format_type, price, cover_image_url, gallery, demo_url, buy_url, visible, featured_home, sort_order, created_at")
                .eq("visible", true)
                .order("sort_order", { ascending: true })
                .order("created_at", { ascending: true });

            if (error) throw error;
            return Array.isArray(data) ? data : [];
        },
        async getVisibleModelsByGroup(groupKey) {
            const mapping = mapGroupKey(groupKey);
            if (!mapping) return [];

            const { data, error } = await client
                .from("models")
                .select("id, name, event_type, format_type, price, cover_image_url, gallery, demo_url, buy_url, visible, featured_home, sort_order, created_at")
                .eq("visible", true)
                .eq("event_type", mapping.eventType)
                .eq("format_type", mapping.formatType)
                .order("sort_order", { ascending: true })
                .order("created_at", { ascending: true });

            if (error) throw error;
            return Array.isArray(data) ? data : [];
        },
        async getFeaturedModels() {
            const { data, error } = await client
                .from("models")
                .select("id, name, event_type, format_type, price, cover_image_url, gallery, demo_url, buy_url, visible, featured_home, sort_order, created_at")
                .eq("visible", true)
                .eq("featured_home", true)
                .order("sort_order", { ascending: true })
                .order("created_at", { ascending: true });

            if (error) throw error;
            return Array.isArray(data) ? data : [];
        },
        async getAllModels() {
            const { data, error } = await client
                .from("models")
                .select("id, name, event_type, format_type, price, cover_image_url, gallery, demo_url, buy_url, visible, featured_home, sort_order, created_at")
                .order("event_type", { ascending: true })
                .order("format_type", { ascending: true })
                .order("sort_order", { ascending: true })
                .order("created_at", { ascending: true });

            if (error) throw error;
            return Array.isArray(data) ? data : [];
        },
        async createReview(payload) {
            const { data, error } = await client
                .from("reviews")
                .insert(payload)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        async updateReview(id, payload) {
            const { data, error } = await client
                .from("reviews")
                .update(payload)
                .eq("id", id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        async deleteReview(id) {
            const { error } = await client
                .from("reviews")
                .delete()
                .eq("id", id);

            if (error) throw error;
        },
        async createBanner(payload) {
            const { data, error } = await client
                .from("banners")
                .insert(payload)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        async updateBanner(id, payload) {
            const { data, error } = await client
                .from("banners")
                .update(payload)
                .eq("id", id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        async deleteBanner(id) {
            const { error } = await client
                .from("banners")
                .delete()
                .eq("id", id);

            if (error) throw error;
        },
        async createModel(payload) {
            const { data, error } = await client
                .from("models")
                .insert(payload)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        async createModelsBulk(payload) {
            const { data, error } = await client
                .from("models")
                .insert(payload)
                .select();

            if (error) throw error;
            return Array.isArray(data) ? data : [];
        },
        async updateModel(id, payload) {
            const { data, error } = await client
                .from("models")
                .update(payload)
                .eq("id", id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        async deleteModel(id) {
            const { error } = await client
                .from("models")
                .delete()
                .eq("id", id);

            if (error) throw error;
        },
        async uploadSiteAsset(file, folder) {
            const safeFolder = String(folder || "models").replace(/[^a-z0-9/_-]/gi, "-").toLowerCase();
            const fileExtension = getFileExtension(file?.name || "asset");
            const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${fileExtension}`;
            const filePath = `${safeFolder}/${fileName}`;
            const { error } = await client.storage
                .from("site-assets")
                .upload(filePath, file, {
                    cacheControl: "3600",
                    upsert: false
                });

            if (error) throw error;

            const { data } = client.storage.from("site-assets").getPublicUrl(filePath);
            return data?.publicUrl || null;
        }
    };

    function mapGroupKey(groupKey) {
        const [eventType, formatType] = String(groupKey || "").split("-");
        const validEvents = ["wedding", "quinceanera", "celebraciones"];
        const validFormats = ["web", "video", "pdf", "imagen", "essential"];

        if (!validEvents.includes(eventType) || !validFormats.includes(formatType)) {
            return null;
        }

        return { eventType, formatType };
    }

    function getFileExtension(fileName) {
        const parts = String(fileName || "asset").split(".");
        return parts.length > 1 ? parts.pop().toLowerCase() : "png";
    }
})();
