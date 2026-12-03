const SHIPPING_RATES = {
  cairo: 75,
  mansoura: 65,
  alexandria: 85,
  other: 95,
};

function initCheckoutPage() {
  const bagApi = initHeaderControls();
  renderFooter("siteFooter");

  const checkoutItemsEl = document.getElementById("checkoutItems");
  const subtotalEl = document.getElementById("summarySubtotal");
  const shippingEl = document.getElementById("summaryShipping");
  const grandTotalEl = document.getElementById("summaryGrandTotal");
  const citySelect = document.getElementById("checkoutCity");
  const checkoutForm = document.getElementById("checkoutForm");
  const checkoutStatus = document.getElementById("checkoutStatus");

  function renderCheckoutSummary() {
    const currentBag = loadBag();
    const subtotal = currentBag.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = currentBag.length > 0 ? (SHIPPING_RATES[citySelect?.value] ?? 75) : 0;

    if (checkoutItemsEl) {
      if (currentBag.length === 0) {
        checkoutItemsEl.innerHTML = `<p class="bag-note">Your bag is empty. <a href="jacket.html" class="checkout-inline-link">Browse pieces</a>.</p>`;
      } else {
        checkoutItemsEl.innerHTML = currentBag
          .map((item) => {
            const imgSrc = typeof getItemImage === "function" ? getItemImage(item) : item.image || "";
            return `
              <div class="checkout-item-row">
                <div class="checkout-item-row__left">
                  ${
                    imgSrc
                      ? `<img src="${imgSrc}" alt="${item.name}" class="checkout-item-row__img" />`
                      : ""
                  }
                  <div>
                    <div class="checkout-item-row__name">${item.name}</div>
                    <div class="bag-row__meta">Size ${item.size} · Qty ${item.qty}</div>
                  </div>
                </div>
                <strong>${formatPrice(item.price * item.qty)}</strong>
              </div>
            `;
          })
          .join("");
      }
    }

    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    if (shippingEl) shippingEl.textContent = formatPrice(shipping);
    if (grandTotalEl) grandTotalEl.textContent = formatPrice(subtotal + shipping);
  }

  citySelect?.addEventListener("change", renderCheckoutSummary);

  document.getElementById("bagDrawer")?.addEventListener("click", (e) => {
    if (e.target.closest("[data-qty-dec], [data-qty-inc], [data-remove]")) {
      window.setTimeout(() => {
        renderCheckoutSummary();
        bagApi.refreshBag();
      }, 0);
    }
  });

  checkoutForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const currentBag = loadBag();
    if (currentBag.length === 0) {
      if (checkoutStatus) {
        checkoutStatus.textContent = "Please add at least one piece to your bag before placing an order.";
      }
      return;
    }

    const orderCode = `PKS-${Math.floor(100000 + Math.random() * 900000)}`;
    saveBag([]);
    bagApi.refreshBag();
    renderCheckoutSummary();
    checkoutForm.reset();

    if (checkoutStatus) {
      checkoutStatus.textContent = `Order ${orderCode} confirmed. Our studio concierge will reach out shortly.`;
    }
  });

  renderCheckoutSummary();
}

document.addEventListener("DOMContentLoaded", initCheckoutPage);