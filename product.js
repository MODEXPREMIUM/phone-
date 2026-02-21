const products = Array.isArray(window.PHONE_PRODUCTS) ? window.PHONE_PRODUCTS : [];
const themes = window.PHONE_THEMES || {};

const notFoundEl = document.getElementById("notFound");
const detailContentEl = document.getElementById("detailContent");

const productBrandEl = document.getElementById("productBrand");
const productNameEl = document.getElementById("productName");
const productPriceEl = document.getElementById("productPrice");
const productSummaryEl = document.getElementById("productSummary");
const metaDisplayEl = document.getElementById("metaDisplay");
const metaChipsetEl = document.getElementById("metaChipset");
const metaStorageEl = document.getElementById("metaStorage");
const metaCameraEl = document.getElementById("metaCamera");
const metaBatteryEl = document.getElementById("metaBattery");
const metaLaunchEl = document.getElementById("metaLaunch");
const costValueEl = document.getElementById("costValue");
const emiPreviewEl = document.getElementById("emiPreview");
const bookNowLinkEl = document.getElementById("bookNowLink");
const sourceLinkEl = document.getElementById("sourceLink");
const viewerScreenEl = document.getElementById("viewerScreen");
const brandStampEl = document.getElementById("brandStamp");
const viewerChipEl = document.getElementById("viewerChip");

const viewerStageEl = document.getElementById("viewerStage");
const viewerPhoneEl = document.getElementById("viewerPhone");
const rotationRangeEl = document.getElementById("rotationRange");
const autoRotateBtnEl = document.getElementById("autoRotateBtn");
const angleValueEl = document.getElementById("angleValue");

function formatINR(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function calculateEmi(principal, months, annualRate) {
  const monthlyRate = annualRate / 12 / 100;
  if (monthlyRate === 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

function normalizeAngle(value) {
  let angle = value % 360;
  if (angle < 0) angle += 360;
  return angle;
}

function getTheme(product) {
  return themes[product.brand] || themes.default || {
    wallpaper: "linear-gradient(145deg, #1e293b, #334155 45%, #64748b)",
    back: "linear-gradient(145deg, #d9e2ec, #bcc9d8)",
    frame: "linear-gradient(180deg, #7c899b, #667487)",
    accent: "#e2e8f0",
    iconTint: "#0f172a"
  };
}

const query = new URLSearchParams(window.location.search);
const productId = query.get("id");
const product = products.find((item) => item.id === productId) || products[0];

if (!product) {
  notFoundEl.classList.remove("hidden");
} else {
  detailContentEl.classList.remove("hidden");

  const theme = getTheme(product);

  document.title = `${product.brand} ${product.model} | PhoneHub Pro`;
  productBrandEl.textContent = `${product.brand} Premium Series`;
  productNameEl.textContent = `${product.brand} ${product.model}`;
  productPriceEl.textContent = formatINR(product.price);
  productSummaryEl.textContent = "Interactive 3D model preview with realistic brand-style wallpaper and complete pricing details.";

  metaDisplayEl.textContent = product.display;
  metaChipsetEl.textContent = product.chipset;
  metaStorageEl.textContent = product.storage;
  metaCameraEl.textContent = product.camera;
  metaBatteryEl.textContent = product.battery;
  metaLaunchEl.textContent = product.launch;

  const emi12 = Math.round(calculateEmi(product.price, 12, 12));
  costValueEl.textContent = formatINR(product.price);
  emiPreviewEl.textContent = `Approx EMI ${formatINR(emi12)}/month for 12 months`;

  bookNowLinkEl.href = `index.html?product=${encodeURIComponent(product.id)}#booking`;
  sourceLinkEl.href = product.source;

  brandStampEl.textContent = `${product.brand} • ${product.model}`;
  viewerChipEl.textContent = product.brand;

  viewerPhoneEl.style.setProperty("--frame", theme.frame);
  viewerPhoneEl.style.setProperty("--back", theme.back);
  viewerPhoneEl.style.setProperty("--wallpaper", theme.wallpaper);
  viewerPhoneEl.style.setProperty("--accent", theme.accent);
  viewerPhoneEl.style.setProperty("--icon", theme.iconTint);
  viewerScreenEl.style.setProperty("--wallpaper", theme.wallpaper);
  viewerScreenEl.style.setProperty("--accent", theme.accent);
  viewerScreenEl.style.setProperty("--icon", theme.iconTint);

  let rotateY = -24;
  let rotateX = 8;
  let autoRotate = true;
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let frameId = 0;

  function updatePhone() {
    viewerPhoneEl.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    const angle = Math.round(normalizeAngle(rotateY));
    angleValueEl.textContent = `${angle}°`;
    rotationRangeEl.value = String(angle);
  }

  function setAutoButtonText() {
    autoRotateBtnEl.textContent = autoRotate ? "Pause Auto Rotate" : "Start Auto Rotate";
  }

  function animate() {
    if (autoRotate && !isDragging) {
      rotateY += 0.35;
      updatePhone();
    }
    frameId = window.requestAnimationFrame(animate);
  }

  function stopDrag() {
    if (!isDragging) return;
    isDragging = false;
    viewerStageEl.classList.remove("dragging");
    window.removeEventListener("pointermove", onDragMove);
    window.removeEventListener("pointerup", stopDrag);
  }

  function onDragMove(event) {
    if (!isDragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    startX = event.clientX;
    startY = event.clientY;

    rotateY += dx * 0.75;
    rotateX = Math.max(-16, Math.min(16, rotateX - dy * 0.15));
    updatePhone();
  }

  viewerStageEl.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    isDragging = true;
    autoRotate = false;
    setAutoButtonText();
    startX = event.clientX;
    startY = event.clientY;
    viewerStageEl.classList.add("dragging");
    event.preventDefault();
    window.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointerup", stopDrag);
  });

  rotationRangeEl.addEventListener("input", () => {
    autoRotate = false;
    setAutoButtonText();
    rotateY = Number(rotationRangeEl.value);
    updatePhone();
  });

  autoRotateBtnEl.addEventListener("click", () => {
    autoRotate = !autoRotate;
    setAutoButtonText();
  });

  updatePhone();
  setAutoButtonText();
  animate();

  window.addEventListener("beforeunload", () => {
    window.cancelAnimationFrame(frameId);
  });
}
