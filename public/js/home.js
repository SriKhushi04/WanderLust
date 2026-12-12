(() => {
    const { useState, useMemo } = React;
    const h = React.createElement;

    const CATEGORIES = [
        { id: "all", label: "All", icon: "fa-solid fa-fire", keywords: [] },
        { id: "beach", label: "Beach", icon: "fa-solid fa-umbrella-beach", keywords: ["beach", "ocean", "island", "coastal", "sea"] },
        { id: "mountain", label: "Mountains", icon: "fa-solid fa-mountain-sun", keywords: ["mountain", "ski", "alps", "lodge", "banff", "aspen"] },
        { id: "villa", label: "Villas", icon: "fa-solid fa-house-chimney", keywords: ["villa", "oasis", "castle", "historic", "bungalow"] },
        { id: "cabin", label: "Cabins", icon: "fa-solid fa-campground", keywords: ["cabin", "treehouse", "lake", "retreat", "cottage"] },
        { id: "city", label: "Cities", icon: "fa-solid fa-city", keywords: ["loft", "penthouse", "apartment", "downtown", "city", "tokyo", "miami"] },
    ];

    function HomeApp() {
        const initialData = window.__HOME_DATA__ || { listings: [], currUser: null };
        const [searchQuery, setSearchQuery] = useState("");
        const [activeCategory, setActiveCategory] = useState("all");
        const [showTax, setShowTax] = useState(false);

        const heroListing = initialData.listings[0] || null;
        const heroImage =
            (heroListing && heroListing.imageUrl) ||
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80";

        const filteredListings = useMemo(() => {
            const q = searchQuery.trim().toLowerCase();
            const cat = CATEGORIES.find((c) => c.id === activeCategory);

            return initialData.listings.filter((item) => {
                const haystack = `${item.title || ""} ${item.description || ""} ${item.location || ""} ${item.country || ""}`.toLowerCase();
                const matchesSearch = !q || haystack.includes(q);
                const matchesCategory =
                    !cat ||
                    cat.keywords.length === 0 ||
                    cat.keywords.some((kw) => haystack.includes(kw));
                return matchesSearch && matchesCategory;
            });
        }, [initialData.listings, searchQuery, activeCategory]);

        const formatPrice = (price) => {
            const finalPrice = showTax ? Math.round(price * 1.18) : price;
            return Number(finalPrice || 0).toLocaleString("en-IN");
        };

        return h(
            "div",
            { className: "wl-home" },

            // Photo-first Hero Banner
            h(
                "section",
                {
                    className: "wl-hero my-4",
                    style: { backgroundImage: `url(${heroImage})` },
                },
                h("div", { className: "wl-hero-overlay" }),
                h(
                    "div",
                    { className: "wl-hero-inner" },
                    h(
                        "h1",
                        { className: "wl-hero-title" },
                        initialData.currUser
                            ? `Where to next, ${initialData.currUser.username}?`
                            : "Stays worth the trip."
                    ),
                    h(
                        "div",
                        { className: "wl-search-pill" },
                        h("i", { className: "fa-solid fa-magnifying-glass wl-search-icon" }),
                        h("input", {
                            type: "text",
                            className: "wl-search-input",
                            placeholder: "Search destinations, cities, or stays",
                            value: searchQuery,
                            onChange: (e) => setSearchQuery(e.target.value),
                            "aria-label": "Search destinations",
                        }),
                        searchQuery &&
                            h(
                                "button",
                                {
                                    type: "button",
                                    className: "wl-search-clear",
                                    onClick: () => setSearchQuery(""),
                                    "aria-label": "Clear search",
                                },
                                h("i", { className: "fa-solid fa-xmark" })
                            ),
                        h("a", { href: "/listings", className: "wl-search-go" }, "Browse all")
                    )
                )
            ),

            // Airbnb-style icon tab strip + tax switch
            h(
                "section",
                { className: "wl-filter-bar mb-4" },
                h(
                    "div",
                    { className: "wl-cat-strip" },
                    CATEGORIES.map((cat) =>
                        h(
                            "button",
                            {
                                key: cat.id,
                                type: "button",
                                className: `wl-cat-tab ${activeCategory === cat.id ? "active" : ""}`,
                                onClick: () => setActiveCategory(cat.id),
                            },
                            h("i", { className: cat.icon }),
                            h("span", null, cat.label)
                        )
                    )
                ),
                h(
                    "div",
                    { className: "wl-tax-box form-check form-switch form-check-reverse mb-0" },
                    h("input", {
                        className: "form-check-input",
                        type: "checkbox",
                        role: "switch",
                        id: "taxSwitch",
                        checked: showTax,
                        onChange: (e) => setShowTax(e.target.checked),
                    }),
                    h(
                        "label",
                        { className: "form-check-label", htmlFor: "taxSwitch" },
                        "Display total after taxes"
                    )
                )
            ),

            // Listings Grid
            h(
                "section",
                { className: "mb-5" },
                filteredListings.length === 0
                    ? h(
                          "div",
                          { className: "wl-empty text-center py-5" },
                          h("p", { className: "mb-3 text-muted" }, "No stays match that search."),
                          h(
                              "button",
                              {
                                  type: "button",
                                  className: "btn btn-dark btn-sm rounded-pill px-3",
                                  onClick: () => {
                                      setSearchQuery("");
                                      setActiveCategory("all");
                                  },
                              },
                              "Show all stays"
                          )
                      )
                    : h(
                          "div",
                          { className: "row row-cols-lg-3 row-cols-md-2 row-cols-1 g-4" },
                          filteredListings.slice(0, 9).map((item) =>
                              h(
                                  "div",
                                  { key: item._id, className: "col" },
                                  h(
                                      "a",
                                      { href: `/listings/${item._id}`, className: "listing-link" },
                                      h(
                                          "div",
                                          { className: "card wl-stay-card h-100" },
                                          h("img", {
                                              src: item.imageUrl,
                                              alt: item.title,
                                              className: "card-img-top wl-stay-img",
                                          }),
                                          h(
                                              "div",
                                              { className: "card-body pt-2" },
                                              h(
                                                  "div",
                                                  { className: "wl-stay-loc" },
                                                  `${item.location || ""}${item.country ? `, ${item.country}` : ""}`
                                              ),
                                              h("div", { className: "wl-stay-title" }, item.title),
                                              h(
                                                  "div",
                                                  { className: "wl-stay-price" },
                                                  h("span", { className: "fw-semibold" }, `\u20B9${formatPrice(item.price)}`),
                                                  " night",
                                                  showTax && h("span", { className: "text-muted ms-1" }, "(incl. 18% GST)")
                                              )
                                          )
                                      )
                                  )
                              )
                          )
                      ),
                h(
                    "div",
                    { className: "text-center mt-4" },
                    h(
                        "a",
                        { href: "/listings", className: "btn btn-dark rounded-pill px-4 py-2" },
                        "Explore all listings"
                    )
                )
            )
        );
    }

    const rootEl = document.getElementById("home-root");
    if (rootEl) {
        ReactDOM.createRoot(rootEl).render(h(HomeApp));
    }
})();
