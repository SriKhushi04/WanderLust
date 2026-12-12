(() => {
    const CATEGORY_KEYWORDS = {
        all: [],
        rooms: ["room", "loft", "apartment", "suite", "penthouse", "brownstone"],
        cities: ["city", "downtown", "tokyo", "miami", "new york", "boston", "amsterdam", "canal"],
        mountains: ["mountain", "ski", "alps", "chalet", "banff", "aspen", "montana", "lake tahoe"],
        castles: ["castle", "villa", "historic", "tuscany", "oasis"],
        pools: ["pool", "villa", "resort", "bali", "maldives", "phuket", "greece"],
        camping: ["cabin", "treehouse", "lodge", "retreat", "safari", "camp"],
        beach: ["beach", "ocean", "island", "coastal", "cancun", "malibu", "costa rica"],
        farms: ["farm", "cottage", "countryside", "cotswolds"],
        arctic: ["ski", "snow", "alps", "verbier", "aspen", "arctic"],
    };

    const filterButtons = document.querySelectorAll("#filters .wl-cat-tab");
    const items = document.querySelectorAll(".listing-item");
    const emptyState = document.getElementById("noFilterResults");
    const resetBtn = document.getElementById("resetListingFilters");
    const taxSwitch = document.getElementById("flexSwitchCheckDefault");

    function applyCategory(category) {
        const keywords = CATEGORY_KEYWORDS[category] || [];
        let visibleCount = 0;

        items.forEach((item) => {
            const text = item.dataset.search || "";
            const match = keywords.length === 0 || keywords.some((kw) => text.includes(kw));
            item.classList.toggle("d-none", !match);
            if (match) visibleCount++;
        });

        filterButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.category === category);
        });

        if (emptyState) {
            emptyState.classList.toggle("d-none", visibleCount > 0);
        }
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            applyCategory(btn.dataset.category);
        });
    });

    if (resetBtn) {
        resetBtn.addEventListener("click", () => applyCategory("all"));
    }

    if (taxSwitch) {
        taxSwitch.addEventListener("change", () => {
            const showTax = taxSwitch.checked;
            items.forEach((item) => {
                const basePrice = Number(item.dataset.price || 0);
                const displayPrice = showTax ? Math.round(basePrice * 1.18) : basePrice;
                const priceEl = item.querySelector(".listing-price");
                const taxInfo = item.querySelector(".tax-info");
                if (priceEl) {
                    priceEl.textContent = `\u20B9${displayPrice.toLocaleString("en-IN")}`;
                }
                if (taxInfo) {
                    taxInfo.classList.toggle("d-none", !showTax);
                }
            });
        });
    }
})();
