const CURRENCY = "EGP";
const STORAGE_KEY = "pinkastudio_bag_v1";

const PRODUCTS = {
  coat: {
    id: "coat",
    href: "coat.html",
    homeTitle: "Tailored Studio Coat",
    homeDescription:
      "Long structured coats in beige, crimson, and deep brown with button and cuff details.",
    coverImage: "images/photo_4_2026-11-29_19-45-14.jpg",
    coverAlt: "Beige high-collar buttoned coat",
    items: [
      {
        id: "coat-beige",
        name: "Beige High-Collar Coat",
        price: 2950,
        description: "Structured long coat with a high buttoned collar.",
        sizes: ["S", "M", "L"],
        gallery: [
          {
            src: "images/photo_4_2026-11-29_19-45-14.jpg",
            alt: "Beige high-collar buttoned coat",
          },
          {
            src: "images/photo_10_2026-11-29_19-45-14.jpg",
            alt: "Beige coat styled outdoors",
          },
        ],
      },
      {
        id: "coat-red",
        name: "Crimson Long Coat",
        price: 2950,
        description: "Bold statement coat with buttoned front and tailored sleeves.",
        sizes: ["S", "M", "L"],
        gallery: [
          {
            src: "images/photo_1_2026-11-29_19-45-14.jpg",
            alt: "Crimson coat styled outdoors",
          },
        ],
      },
      {
        id: "coat-brown",
        name: "Espresso Cuffed Coat",
        price: 2850,
        description: "Deep brown coat finished with wide lapels and striped cuffs.",
        sizes: ["S", "M", "L"],
        gallery: [
          {
            src: "images/photo_5_2026-11-29_19-45-14.jpg",
            alt: "Brown coat with striped cuffs",
          },
          {
            src: "images/photo_8_2026-11-29_19-45-14.jpg",
            alt: "Brown coat styled outdoors",
          },
        ],
      },
    ],
  },

  jacket: {
    id: "jacket",
    href: "jacket.html",
    homeTitle: "Floral Studio Jacket",
    homeDescription:
      "Three distinct floral styles: classic collar jacket, crimson fringe jacket, and belted piece.",
    coverImage: "images/photo_6_2026-11-29_19-45-14.jpg",
    coverAlt: "Floral jacket with classic collar",
    items: [
      {
        id: "floral-classic",
        name: "Classic Collar Floral Jacket",
        price: 1850,
        description: "Structured floral jacket with a clean collar.",
        sizes: ["S", "M", "L"],
        gallery: [
          {
            src: "images/photo_6_2026-11-29_19-45-14.jpg",
            alt: "Floral jacket with classic collar",
          },
          {
            src: "images/photo_11_2026-11-29_19-45-14.jpg",
            alt: "Floral jacket styled front view",
          },
          {
            src: "images/photo_9_2026-11-29_19-45-14.jpg",
            alt: "Floral jacket styled side view",
          },
        ],
      },
      {
        id: "floral-fringe",
        name: "Fringe Floral Jacket",
        price: 2050,
        description: "Textured floral jacket paired with crimson fringe trim.",
        sizes: ["S", "M", "L"],
        gallery: [
          {
            src: "images/photo_7_2026-11-29_19-45-14.jpg",
            alt: "Floral jacket with crimson fringe",
          },
        ],
      },
      {
        id: "floral-belted",
        name: "Belted Floral Piece",
        price: 1750,
        description: "Relaxed floral cut with a waist tie for a soft silhouette.",
        sizes: ["S", "M", "L"],
        gallery: [
          {
            src: "images/photo_3_2026-11-29_19-45-14.jpg",
            alt: "Belted floral piece",
          },
        ],
      },
    ],
  },
};

let headerBound = false;

function formatPrice(amount) {
  return `${CURRENCY} ${amount.toLocaleString()}`;
}

function loadBag() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveBag(bag) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
}

function getAllItems() {
  return Object.values(PRODUCTS).flatMap((group) =>
    group.items.map((item) => ({
      ...item,
      groupId: group.id,
      groupTitle: group.homeTitle,
      href: group.href,
    }))
  );
}

function getItemImage(row) {
  if (row && row.image) return row.image;
  const match = getAllItems().find((entry) => entry.id === row.id);
  return match?.gallery?.[0]?.src || "";
}

function renderProductCardHtml(item, state) {
  const activePhoto = item.gallery[state.photoIndex] || item.gallery[0];

  const thumbsHtml =
    item.gallery.length > 1
      ? `<div class="thumbs-row" role="group" aria-label="Photos for ${item.name}">
          ${item.gallery
            .map(
              (photo, idx) => `
                <button
                  type="button"
                  class="thumb-btn ${idx === state.photoIndex ? "is-active" : ""}"
                  data-item-id="${item.id}"
                  data-photo-index="${idx}"
                  aria-label="View photo ${idx + 1} of ${item.name}"
                >
                  <img src="${photo.src}" alt="${photo.alt}" class="thumb-btn__img" />
                </button>
              `
            )
            .join("")}
        </div>`
      : "";

  const sizeButtons = item.sizes
    .map(
      (size) => `
        <button
          type="button"
          class="size-btn ${size === state.size ? "is-selected" : ""}"
          data-item-id="${item.id}"
          data-size="${size}"
        >
          ${size}
        </button>
      `
    )
    .join("");

  return `
    <article class="product-card">
      <div class="gallery-col">
        <img src="${activePhoto.src}" alt="${activePhoto.alt}" class="piece-photo" />
        ${thumbsHtml}
      </div>
      <div class="piece-details">
        <div class="piece-top">
          <h3 class="piece-title">${item.name}</h3>
          <span class="piece-price">${formatPrice(item.price)}</span>
        </div>
        <p class="piece-desc">${item.description}</p>
        <div class="sizes-row">${sizeButtons}</div>
        <button type="button" class="btn-add" data-add-item="${item.id}">
          Add to Bag
        </button>
      </div>
    </article>
  `;
}

function initHeaderControls() {
  let bag = loadBag();

  function drawBag() {
    const itemsEl = document.getElementById("bagItems");
    const labelEl = document.getElementById("bagLabel");
    const totalEl = document.getElementById("bagTotal");
    const checkoutLink = document.getElementById("bagCheckoutLink");
    if (!itemsEl || !totalEl) return;

    const totalSum = bag.reduce((acc, r) => acc + r.price * r.qty, 0);

    if (labelEl) {
      labelEl.textContent = totalSum.toLocaleString();
    }
    totalEl.textContent = formatPrice(totalSum);

    if (checkoutLink) {
      checkoutLink.style.opacity = bag.length === 0 ? "0.45" : "1";
      checkoutLink.setAttribute("aria-disabled", String(bag.length === 0));
    }

    if (bag.length === 0) {
      itemsEl.innerHTML = `<p class="bag-note">Your bag is currently empty. Explore a jacket or coat to begin.</p>`;
      return;
    }

    itemsEl.innerHTML = bag
      .map((row, idx) => {
        const imgSrc = getItemImage(row);
        return `
          <div class="bag-row">
            <div class="bag-row__left">
              ${
                imgSrc
                  ? `<img src="${imgSrc}" alt="${row.name}" class="bag-row__img" />`
                  : ""
              }
              <div>
                <div class="bag-row__title">${row.name}</div>
                <div class="bag-row__meta">Size: ${row.size} · ${formatPrice(row.price * row.qty)}</div>
                <div class="bag-row__actions">
                  <div class="qty-ctrl" role="group" aria-label="Quantity for ${row.name}">
                    <button type="button" class="qty-btn" data-qty-dec="${idx}" aria-label="Decrease quantity">−</button>
                    <span class="qty-val">${row.qty}</span>
                    <button type="button" class="qty-btn" data-qty-inc="${idx}" aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" class="remove-btn" data-remove="${idx}">Remove</button>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    itemsEl.querySelectorAll("[data-qty-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bag = loadBag();
        const i = Number(btn.dataset.qtyDec);
        if (bag[i].qty > 1) {
          bag[i].qty -= 1;
        } else {
          bag.splice(i, 1);
        }
        saveBag(bag);
        drawBag();
      });
    });

    itemsEl.querySelectorAll("[data-qty-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bag = loadBag();
        const i = Number(btn.dataset.qtyInc);
        bag[i].qty += 1;
        saveBag(bag);
        drawBag();
      });
    });

    itemsEl.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => {
        bag = loadBag();
        bag.splice(Number(btn.dataset.remove), 1);
        saveBag(bag);
        drawBag();
      });
    });
  }

  function toggleBag(open) {
    const drawer = document.getElementById("bagDrawer");
    if (!drawer) return;
    bag = loadBag();
    drawBag();
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
  }

  if (!headerBound) {
    headerBound = true;

    document.getElementById("openBagBtn")?.addEventListener("click", () => toggleBag(true));
    document.getElementById("closeBagBtn")?.addEventListener("click", () => toggleBag(false));
    document.getElementById("bagDrawer")?.addEventListener("click", (e) => {
      if (e.target.id === "bagDrawer") toggleBag(false);
    });

    const searchToggleBtn = document.getElementById("searchToggleBtn");
    const searchForm = document.getElementById("navSearchForm");
    const searchInput = document.getElementById("navSearchInput");
    const searchResults = document.getElementById("navSearchResults");

    if (searchToggleBtn && searchForm && searchInput) {
      searchToggleBtn.addEventListener("click", () => {
        const willOpen = !searchForm.classList.contains("is-open");
        searchForm.classList.toggle("is-open", willOpen);
        if (willOpen) {
          searchInput.focus();
        } else {
          searchResults?.classList.remove("is-visible");
        }
      });
    }

    if (searchForm && searchInput && searchResults) {
      function runSearch(query) {
        const q = query.trim().toLowerCase();
        if (!q) {
          searchResults.innerHTML = "";
          searchResults.classList.remove("is-visible");
          return;
        }

        const matches = getAllItems().filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.groupTitle.toLowerCase().includes(q)
        );

        if (matches.length === 0) {
          searchResults.innerHTML = `<p class="search-empty">No pieces found for "${query}".</p>`;
        } else {
          searchResults.innerHTML = matches
            .map(
              (m) => `
                <a href="${m.href}" class="search-hit">
                  <img src="${m.gallery[0].src}" alt="${m.gallery[0].alt}" class="search-hit__img" />
                  <div>
                    <div class="search-hit__title">${m.name}</div>
                    <div class="search-hit__meta">${m.groupTitle} · ${formatPrice(m.price)}</div>
                  </div>
                </a>
              `
            )
            .join("");
        }

        searchResults.classList.add("is-visible");
      }

      searchInput.addEventListener("input", () => runSearch(searchInput.value));
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        runSearch(searchInput.value);
      });

      document.addEventListener("click", (e) => {
        if (
          !searchForm.contains(e.target) &&
          !searchToggleBtn?.contains(e.target) &&
          !searchResults.contains(e.target)
        ) {
          searchResults.classList.remove("is-visible");
        }
      });
    }
  }

  drawBag();

  return {
    refreshBag: () => {
      bag = loadBag();
      drawBag();
    },
    openBag: () => toggleBag(true),
  };
}

function bindCardInteractions(container, items, stateMap, onAfterChange, bagApi) {
  container.querySelectorAll("[data-photo-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const { itemId, photoIndex } = btn.dataset;
      stateMap[itemId].photoIndex = Number(photoIndex);
      onAfterChange();
    });
  });

  container.querySelectorAll("[data-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const { itemId, size } = btn.dataset;
      stateMap[itemId].size = size;
      onAfterChange();
    });
  });

  container.querySelectorAll("[data-add-item]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = items.find((i) => i.id === btn.dataset.addItem);
      if (!item) return;
      const size = stateMap[item.id].size;
      const bag = loadBag();

      const found = bag.find((row) => row.id === item.id && row.size === size);
      if (found) {
        found.qty += 1;
        if (!found.image) {
          found.image = item.gallery?.[0]?.src || "";
        }
      } else {
        bag.push({
          id: item.id,
          name: item.name,
          price: item.price,
          size,
          qty: 1,
          image: item.gallery?.[0]?.src || "",
        });
      }
      saveBag(bag);
      bagApi.refreshBag();
      bagApi.openBag();
    });
  });
}

function renderBestSellers(targetId, itemIds) {
  const mount = document.getElementById(targetId);
  if (!mount) return;

  const bagApi = initHeaderControls();
  const allEntries = getAllItems();
  const selected = itemIds
    .map((id) => allEntries.find((entry) => entry.id === id))
    .filter(Boolean);

  const cardState = {};
  selected.forEach((item) => {
    cardState[item.id] = {
      photoIndex: 0,
      size: item.sizes[1] || item.sizes[0],
    };
  });

  function drawBestSellers() {
    mount.innerHTML = selected
      .map((item) => renderProductCardHtml(item, cardState[item.id]))
      .join("");

    bindCardInteractions(mount, selected, cardState, drawBestSellers, bagApi);
  }

  drawBestSellers();
}

function initEditorialHero(heroId) {
  const heroEl = document.getElementById(heroId);
  if (!heroEl) return;

  const slides = [
    {
      eyebrow: "First Drop · Floral & Tailored",
      title: "Soft power in every silhouette.",
      ctaText: "Explore Jacket",
      href: "jacket.html",
      photo: PRODUCTS.jacket.items[0].gallery[0],
    },
    {
      eyebrow: "Winter Edit · Structured Coats",
      title: "Sculpted warmth for evening grace.",
      ctaText: "Explore Coat",
      href: "coat.html",
      photo: PRODUCTS.coat.items[0].gallery[0],
    },
  ];

  let current = 0;

  function drawHero() {
    const active = slides[current];
    const dots = slides
      .map(
        (s, idx) => `
          <button
            type="button"
            class="hero-dot ${idx === current ? "is-active" : ""}"
            data-slide-idx="${idx}"
            aria-label="Show ${s.ctaText}"
          ></button>
        `
      )
      .join("");

    heroEl.innerHTML = `
      <div class="container dark-hero__inner is-animating">
        <div class="dark-hero__text">
          <p class="dark-hero__eyebrow">${active.eyebrow}</p>
          <h1 class="dark-hero__title">${active.title}</h1>
          <a href="${active.href}" class="pill-cta">${active.ctaText}</a>
          <div class="hero-dots" role="group" aria-label="Slide indicator">
            ${dots}
          </div>
        </div>
        <a href="${active.href}" class="dark-hero__visual" aria-label="${active.ctaText}">
          <img src="${active.photo.src}" alt="${active.photo.alt}" class="dark-hero__img" />
        </a>
      </div>
    `;

    heroEl.querySelectorAll("[data-slide-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        current = Number(btn.dataset.slideIdx);
        drawHero();
      });
    });
  }

  drawHero();

  window.setInterval(() => {
    current = (current + 1) % slides.length;
    drawHero();
  }, 4500);
}

function renderFooter(targetId) {
  const mount = document.getElementById(targetId);
  if (!mount) return;

  mount.innerHTML = `
    <div class="container site-footer__inner">
      <div>
        <p class="brand brand--script site-footer__brand">pinkastudio</p>
        <p class="site-footer__tagline">Soft tailoring · Floral jackets &amp; coats</p>
      </div>

      <div class="footer-right">
        <nav class="site-footer__nav" aria-label="Footer policy and contact">
          <a href="contact.html">Contact</a>
          <a href="policy.html">Policy</a>
        </nav>

        <div class="footer-socials" aria-label="Social media">
          <a
            href="https://www.instagram.com/pinkastudio.co?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw=="
            target="_blank"
            rel="noopener noreferrer"
            class="social-icon-link"
            aria-label="Instagram"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>

          <a
            href="https://tiktok.com"
            target="_blank"
            rel="noopener noreferrer"
            class="social-icon-link"
            aria-label="TikTok"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
              <path d="M14 4v9.5a3.5 3.5 0 1 1-3-3.46" />
              <path d="M14 4c1.2 2.1 3 3.3 5.5 3.5" />
            </svg>
          </a>
        </div>
      </div>

      <p class="site-footer__copy">&copy; 2026 pinkastudio</p>
    </div>
  `;
}

function initPiecePage(groupId) {
  const group = PRODUCTS[groupId];
  const mount = document.getElementById("pieceMount");
  if (!group || !mount) return;

  const bagApi = initHeaderControls();

  const itemState = {};
  group.items.forEach((item) => {
    itemState[item.id] = {
      photoIndex: 0,
      size: item.sizes[1] || item.sizes[0],
    };
  });

  function drawGroup() {
    const cardsHtml = group.items
      .map((item) => renderProductCardHtml(item, itemState[item.id]))
      .join("");

    mount.innerHTML = `
      <section aria-label="${group.homeTitle}">
        <div class="section-head">
          <p class="pill">${group.id.toUpperCase()}</p>
          <h1 class="section-title">${group.homeTitle}</h1>
          <p class="section-sub">${group.homeDescription}</p>
        </div>
        <div class="collection-grid">
          ${cardsHtml}
        </div>
      </section>
    `;

    bindCardInteractions(mount, group.items, itemState, drawGroup, bagApi);
  }

  drawGroup();
}