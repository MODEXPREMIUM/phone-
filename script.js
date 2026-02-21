const products = Array.isArray(window.PHONE_PRODUCTS) ? window.PHONE_PRODUCTS : [];
const themes = window.PHONE_THEMES || {};
const supportsHoverTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const emiAnnualRate = {
  3: 10,
  6: 11,
  9: 11.5,
  12: 12,
  18: 12.5,
  24: 13
};

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function calculateEmi(principal, months, annualRate) {
  const monthlyRate = annualRate / 12 / 100;
  if (monthlyRate === 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

function getTheme(product) {
  const fallback = {
    wallpaper: "linear-gradient(145deg, #1e293b, #334155 45%, #64748b)",
    back: "linear-gradient(145deg, #d9e2ec, #bcc9d8)",
    frame: "linear-gradient(180deg, #7c899b, #667487)",
    accent: "#e2e8f0",
    iconTint: "#0f172a"
  };

  return themes[product.brand] || themes.default || fallback;
}

function getInitialSelectedProductId() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get("product") || params.get("id");
  if (fromQuery && products.some((item) => item.id === fromQuery)) return fromQuery;
  return products[0]?.id || "";
}

let selectedProductId = getInitialSelectedProductId();

const brandCountEl = document.getElementById("brandCount");
const modelCountEl = document.getElementById("modelCount");
const avgPriceEl = document.getElementById("avgPrice");
const productGrid = document.getElementById("productGrid");
const brandFilter = document.getElementById("brandFilter");
const searchInput = document.getElementById("searchInput");
const selectedSummary = document.getElementById("selectedProductSummary");
const openBookingBtn = document.getElementById("openBookingBtn");
const bookingModal = document.getElementById("bookingModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const bookingForm = document.getElementById("bookingForm");
const selectedProductSelect = document.getElementById("selectedProduct");
const emiFields = document.getElementById("emiFields");
const emiMonths = document.getElementById("emiMonths");
const downPaymentInput = document.getElementById("downPayment");
const emiResult = document.getElementById("emiResult");
const bookingStatus = document.getElementById("bookingStatus");
const contactForm = document.getElementById("contactForm");
const contactStatus = document.getElementById("contactStatus");

function getCurrentProduct() {
  return products.find((item) => item.id === selectedProductId) || products[0];
}

function openProductTab(productId) {
  const url = `product.html?id=${encodeURIComponent(productId)}`;
  const popup = window.open(url, "_blank", "noopener");
  if (!popup) {
    window.location.href = url;
  }
}

function updateStats() {
  if (!products.length) {
    brandCountEl.textContent = "0";
    modelCountEl.textContent = "0";
    avgPriceEl.textContent = formatINR(0);
    return;
  }

  const uniqueBrands = new Set(products.map((item) => item.brand));
  const avg = products.reduce((sum, item) => sum + item.price, 0) / products.length;
  brandCountEl.textContent = String(uniqueBrands.size);
  modelCountEl.textContent = String(products.length);
  avgPriceEl.textContent = formatINR(avg);
}

function populateBrandFilter() {
  [...new Set(products.map((item) => item.brand))]
    .sort()
    .forEach((brand) => {
      const option = document.createElement("option");
      option.value = brand.toLowerCase();
      option.textContent = brand;
      brandFilter.appendChild(option);
    });
}

function attachCardTilt(card) {
  if (!supportsHoverTilt) return;

  const maxRotateX = 8;
  const maxRotateY = 12;

  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    const rotateX = (-y * maxRotateX).toFixed(2);
    const rotateY = (x * maxRotateY).toFixed(2);
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
}

function attachPhoneViewer(card, productId) {
  const trigger = card.querySelector(".open-tab-trigger");
  const phoneVisual = card.querySelector(".phone-visual");
  if (!(trigger instanceof HTMLElement) || !(phoneVisual instanceof HTMLElement)) return;

  let rotateY = -18;
  const rotateX = 8;
  let isDragging = false;
  let startX = 0;
  let moved = 0;

  const applyTransform = () => {
    phoneVisual.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`;
  };

  const onPointerMove = (event) => {
    if (!isDragging) return;
    const deltaX = event.clientX - startX;
    startX = event.clientX;
    moved += Math.abs(deltaX);
    rotateY += deltaX * 0.75;
    applyTransform();
  };

  const stopDragging = () => {
    if (!isDragging) return;
    isDragging = false;
    trigger.classList.remove("dragging");
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", stopDragging);
    if (moved < 4) openProductTab(productId);
  };

  trigger.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    isDragging = true;
    moved = 0;
    startX = event.clientX;
    trigger.classList.add("dragging");
    event.preventDefault();
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDragging);
  });

  trigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProductTab(productId);
    }
  });

  applyTransform();
}

function createPhoneInterface(item, theme) {
  return `
    <div class="status-strip">
      <span>9:41</span>
      <span>5G 100%</span>
    </div>
    <div class="wallpaper-orb orb-a"></div>
    <div class="wallpaper-orb orb-b"></div>
    <div class="widget-chip" style="background:${theme.accent}">${item.brand}</div>
    <div class="app-grid">
      <span style="background:${theme.accent}; color:${theme.iconTint}"></span>
      <span style="background:${theme.accent}; color:${theme.iconTint}"></span>
      <span style="background:${theme.accent}; color:${theme.iconTint}"></span>
      <span style="background:${theme.accent}; color:${theme.iconTint}"></span>
    </div>
    <div class="dock-row">
      <span style="background:${theme.accent}"></span>
      <span style="background:${theme.accent}"></span>
      <span style="background:${theme.accent}"></span>
      <span style="background:${theme.accent}"></span>
    </div>
    <span class="brand-badge">${item.brand}</span>
    <span class="model-mini">${item.model}</span>
  `;
}

function renderProducts() {
  const brandValue = brandFilter.value;
  const searchValue = searchInput.value.trim().toLowerCase();

  const filtered = products.filter((item) => {
    const byBrand = brandValue === "all" || item.brand.toLowerCase() === brandValue;
    const bySearch = !searchValue || item.model.toLowerCase().includes(searchValue) || item.brand.toLowerCase().includes(searchValue);
    return byBrand && bySearch;
  });

  productGrid.innerHTML = "";
  if (filtered.length === 0) {
    productGrid.innerHTML = "<p>No products found for selected filter.</p>";
    return;
  }

  filtered.forEach((item) => {
    const theme = getTheme(item);
    const emi12 = calculateEmi(item.price, 12, emiAnnualRate[12]);
    const productUrl = `product.html?id=${encodeURIComponent(item.id)}`;
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="phone-visual-wrap open-tab-trigger" data-open-id="${item.id}" role="button" tabindex="0" aria-label="Open ${item.brand} ${item.model} 360 view">
        <div class="phone-visual" style="--frame:${theme.frame};">
          <div class="phone-back-mini" style="--back:${theme.back};">
            <div class="back-camera-pack">
              <span></span><span></span><span></span>
            </div>
            <span class="back-brand">${item.brand}</span>
          </div>
          <div class="phone-side-left"></div>
          <div class="phone-side-right"></div>
          <div class="phone-screen" style="--wallpaper:${theme.wallpaper}; --accent:${theme.accent}; --icon:${theme.iconTint};">
            ${createPhoneInterface(item, theme)}
          </div>
          <div class="phone-notch-mini"></div>
        </div>
        <span class="stock-pill">${item.stock} in stock</span>
        <span class="viewer-badge">360 View</span>
        <span class="drag-hint">Drag to rotate. Tap to open full detail tab.</span>
      </div>
      <div class="card-body">
        <h3><a class="model-link" href="${productUrl}" target="_blank" rel="noopener">${item.model}</a></h3>
        <p class="price">${formatINR(item.price)}</p>
        <p class="specs">${item.storage} • ${item.camera} • ${item.battery}</p>
        <div class="real-specs">
          <span>${item.display}</span>
          <span>${item.chipset}</span>
          <span>Launched ${item.launch}</span>
          <span>${item.charging}</span>
        </div>
        <div class="meta">
          <span>Rating: ${item.rating}★</span>
          <span>Stock: ${item.stock}</span>
        </div>
        <div class="card-actions">
          <a class="ghost-btn" href="${productUrl}" target="_blank" rel="noopener">Open 360</a>
          <a class="ghost-btn" href="${item.source}" target="_blank" rel="noopener">Full Specs</a>
          <span class="chip">EMI ${formatINR(emi12)}/mo</span>
          <button class="primary-btn book-btn" data-id="${item.id}" type="button">Book Now</button>
        </div>
        <p class="source-note">Design uses real-material 3D render with brand style and verified spec links.</p>
      </div>
    `;

    attachCardTilt(card);
    attachPhoneViewer(card, item.id);
    productGrid.appendChild(card);
  });
}

function updateSelectedProductSummary() {
  const phone = getCurrentProduct();
  if (!phone) {
    selectedSummary.textContent = "No phone selected yet.";
    return;
  }
  selectedSummary.textContent = `${phone.brand} ${phone.model} selected - ${formatINR(phone.price)} (${phone.storage})`;
}

function populateProductDropdown() {
  selectedProductSelect.innerHTML = "";
  products.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item.id;
    opt.textContent = `${item.brand} ${item.model} - ${formatINR(item.price)}`;
    selectedProductSelect.appendChild(opt);
  });
  selectedProductSelect.value = selectedProductId;
}

function refreshEmiView() {
  const paymentType = document.querySelector('input[name="paymentType"]:checked')?.value;
  const phone = products.find((item) => item.id === selectedProductSelect.value) || getCurrentProduct();
  if (!phone) return;

  const months = Number(emiMonths.value);
  const downPayment = Number(downPaymentInput.value || 0);
  const principal = Math.max(phone.price - downPayment, 0);

  if (paymentType === "emi") {
    emiFields.classList.remove("hidden");
    const emi = calculateEmi(principal, months, emiAnnualRate[months]);
    emiResult.textContent = `${formatINR(emi)} / month`;
  } else {
    emiFields.classList.add("hidden");
  }
}

function openModal() {
  if (!selectedProductId) return;
  selectedProductSelect.value = selectedProductId;
  bookingModal.classList.remove("hidden");
  bookingModal.setAttribute("aria-hidden", "false");
  refreshEmiView();
}

function closeModal() {
  bookingModal.classList.add("hidden");
  bookingModal.setAttribute("aria-hidden", "true");
}

function saveBooking(bookingData) {
  const key = "phonehub-bookings";
  const existing = JSON.parse(localStorage.getItem(key) || "[]");
  existing.push(bookingData);
  localStorage.setItem(key, JSON.stringify(existing));
}

brandFilter.addEventListener("change", renderProducts);
searchInput.addEventListener("input", renderProducts);

productGrid.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const bookBtn = target.closest(".book-btn");
  if (!bookBtn) return;

  const id = bookBtn.getAttribute("data-id");
  if (!id) return;
  selectedProductId = id;
  updateSelectedProductSummary();
  selectedProductSelect.value = id;
  openModal();
});

openBookingBtn.addEventListener("click", () => {
  openModal();
});

closeModalBtn.addEventListener("click", closeModal);

bookingModal.addEventListener("click", (event) => {
  if (event.target === bookingModal) closeModal();
});

selectedProductSelect.addEventListener("change", () => {
  selectedProductId = selectedProductSelect.value;
  updateSelectedProductSummary();
  refreshEmiView();
});

document.querySelectorAll('input[name="paymentType"]').forEach((radio) => {
  radio.addEventListener("change", refreshEmiView);
});

downPaymentInput.addEventListener("input", refreshEmiView);
emiMonths.addEventListener("change", refreshEmiView);

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const selected = products.find((item) => item.id === selectedProductSelect.value);
  if (!selected) return;

  const paymentType = document.querySelector('input[name="paymentType"]:checked')?.value || "full";
  const downPayment = Number(downPaymentInput.value || 0);
  const months = Number(emiMonths.value);
  const principal = selected.price - downPayment;

  if (paymentType === "emi" && (downPayment < 0 || downPayment >= selected.price)) {
    bookingStatus.textContent = "Down payment must be between ₹0 and full price.";
    return;
  }

  const booking = {
    customer: document.getElementById("customerName").value.trim(),
    phone: document.getElementById("customerPhone").value.trim(),
    email: document.getElementById("customerEmail").value.trim(),
    city: document.getElementById("customerCity").value.trim(),
    productId: selected.id,
    productName: `${selected.brand} ${selected.model}`,
    price: selected.price,
    paymentType,
    downPayment: paymentType === "emi" ? downPayment : selected.price,
    emiMonths: paymentType === "emi" ? months : 0,
    monthlyEmi: paymentType === "emi" ? Math.round(calculateEmi(principal, months, emiAnnualRate[months])) : 0,
    bookedAt: new Date().toISOString()
  };

  saveBooking(booking);
  bookingStatus.textContent =
    paymentType === "emi"
      ? `Booking confirmed. Estimated EMI ${formatINR(booking.monthlyEmi)}/month for ${months} months.`
      : "Booking confirmed with full-payment preference.";

  bookingForm.reset();
  selectedProductSelect.value = selectedProductId;
  document.querySelector('input[name="paymentType"][value="full"]').checked = true;
  refreshEmiView();
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  contactStatus.textContent = "Inquiry sent successfully. Owner will contact you shortly.";
  contactForm.reset();
});

if (!products.length) {
  productGrid.innerHTML = "<p>No products available right now.</p>";
} else {
  updateStats();
  populateBrandFilter();
  renderProducts();
  populateProductDropdown();
  updateSelectedProductSummary();
  refreshEmiView();
}
