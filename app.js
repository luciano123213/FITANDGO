/* Catálogo inicial de FIT&GO.
   Editá nombre, detalle, categoría, precio y sabores.
   Los precios se muestran como referencia y el pedido se confirma por WhatsApp.
   El número sale de data-whatsapp en index.html. */

const CATEGORIES = [
  "Proteínas",
  "Creatinas",
  "Pre-entreno",
  "Aminoácidos",
  "Salud",
  "Snacks",
];

const PRODUCTS = [
  { id: "whey-2lb", name: "Whey protein", detail: "Pote de 2 lb", category: "Proteínas", price: 99900, flavors: ["Chocolate", "Vainilla", "Frutilla", "Cookies"] },
  { id: "whey-5lb", name: "Whey protein", detail: "Pote de 5 lb", category: "Proteínas", price: 198000, flavors: ["Chocolate", "Vainilla", "Frutilla", "Cookies"] },
  { id: "isolate-2lb", name: "Proteína isolate", detail: "Pote de 2 lb", category: "Proteínas", price: 129000, flavors: ["Chocolate", "Vainilla"] },
  { id: "veggie-2lb", name: "Proteína vegetal", detail: "Pote de 2 lb", category: "Proteínas", price: 89000, flavors: ["Chocolate", "Vainilla"] },
  { id: "gainer-3kg", name: "Ganador de masa", detail: "Pote de 3 kg", category: "Proteínas", price: 112000, flavors: ["Chocolate", "Vainilla"] },
  { id: "creatina-150", name: "Creatina monohidrato", detail: "Bolsa de 150 g", category: "Creatinas", price: 18900 },
  { id: "creatina-300", name: "Creatina monohidrato", detail: "Bolsa de 300 g", category: "Creatinas", price: 34900 },
  { id: "creatina-500", name: "Creatina monohidrato", detail: "Bolsa de 500 g", category: "Creatinas", price: 52900 },
  { id: "pre-300", name: "Pre-entreno", detail: "Pote de 300 g", category: "Pre-entreno", price: 45900, flavors: ["Frutos rojos", "Uva", "Sandía", "Limonada"] },
  { id: "pre-stim-free", name: "Pre-entreno sin cafeína", detail: "Pote de 300 g", category: "Pre-entreno", price: 42900, flavors: ["Naranja", "Frutal"] },
  { id: "bcaa-300", name: "BCAA", detail: "Pote de 300 g", category: "Aminoácidos", price: 36900, flavors: ["Uva", "Naranja", "Sin sabor"] },
  { id: "glutamina-300", name: "Glutamina", detail: "Bolsa de 300 g", category: "Aminoácidos", price: 29900 },
  { id: "eaa-300", name: "Aminoácidos EAA", detail: "Pote de 300 g", category: "Aminoácidos", price: 48900, flavors: ["Frutal", "Uva"] },
  { id: "multi", name: "Multivitamínico", detail: "Frasco de 60 cápsulas", category: "Salud", price: 24900 },
  { id: "omega", name: "Omega 3", detail: "Frasco de 90 cápsulas", category: "Salud", price: 28900 },
  { id: "colageno", name: "Colágeno hidrolizado", detail: "Bolsa de 300 g", category: "Salud", price: 33900 },
  { id: "magnesio", name: "Magnesio", detail: "Frasco de 60 cápsulas", category: "Salud", price: 17900 },
  { id: "electrolitos", name: "Electrolitos", detail: "Caja de 30 sobres", category: "Salud", price: 65000, flavors: ["Naranja", "Lima", "Frutos rojos"] },
  { id: "barras", name: "Barras proteicas", detail: "Caja de 12 unidades", category: "Snacks", price: 42000 },
  { id: "mani", name: "Pasta de maní", detail: "Pote de 500 g", category: "Snacks", price: 16900 },
];

const STORAGE_KEY = "fitandgo-pedido-v1";
const money = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

const WA = document.body.dataset.whatsapp || "5493872248360";

const catsEl = document.querySelector("#cats");
const searchEl = document.querySelector("#search");
const countEl = document.querySelector("#result-count");
const boardEl = document.querySelector("#board");
const listEl = document.querySelector("#catalog-list");
const catalogToggleEl = document.querySelector("#catalog-toggle");
const linesEl = document.querySelector("#lines");
const emptyEl = document.querySelector("#empty");
const fieldsEl = document.querySelector("#order-fields");
const totalEl = document.querySelector("#total");
const nameEl = document.querySelector("#name");
const modeEl = document.querySelector("#mode");
const noteEl = document.querySelector("#note");
const sendEl = document.querySelector("#send");
const helpEl = document.querySelector("#send-help");
const clearEl = document.querySelector("#clear");
const liveEl = document.querySelector("#live");
const formEl = document.querySelector("#order-form");
const ticketEl = document.querySelector("#pedido");
const ticketTitleEl = document.querySelector("#ticket-title");
const dockEl = document.querySelector("#dock");
const dockCountEl = document.querySelector("#dock-count");
const dockTotalEl = document.querySelector("#dock-total");
const navCountEl = document.querySelector("#nav-count");
const scrimEl = document.querySelector("#scrim");

const initialParams = new URLSearchParams(location.search);
let category = CATEGORIES.includes(initialParams.get("categoria")) ? initialParams.get("categoria") : "Todas";
searchEl.value = initialParams.get("q") || "";
let cart = loadCart();
let catalogExpanded = false;
const CATALOG_PREVIEW_COUNT = 4;

function syncFiltersToUrl() {
  const url = new URL(location.href);
  if (category === "Todas") url.searchParams.delete("categoria");
  else url.searchParams.set("categoria", category);
  const query = searchEl.value.trim();
  if (query) url.searchParams.set("q", query);
  else url.searchParams.delete("q");
  history.replaceState(null, "", url);
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function norm(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && PRODUCTS.some((product) => product.id === item.id))
      .map((item) => {
        const product = productById(item.id);
        return {
          id: item.id,
          flavor: product.flavors?.includes(item.flavor) ? item.flavor : (product.flavors?.[0] || ""),
          qty: Math.max(1, Math.min(99, Math.floor(Number(item.qty) || 1))),
        };
      });
  } catch {
    return [];
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* el pedido sigue en memoria si el navegador bloquea el almacenamiento */
  }
}

function productById(id) {
  return PRODUCTS.find((product) => product.id === id);
}

function cartTotal() {
  return cart.reduce((sum, item) => {
    const product = productById(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function visibleProducts() {
  const query = norm(searchEl.value.trim());
  return PRODUCTS.filter((product) => {
    const inCategory = category === "Todas" || product.category === category;
    const haystack = norm([product.name, product.detail, product.category, ...(product.flavors || [])].join(" "));
    return inCategory && (!query || haystack.includes(query));
  });
}

function renderCats() {
  const items = ["Todas", ...CATEGORIES];
  catsEl.innerHTML = items
    .map((item) => `<button type="button" data-cat="${esc(item)}" aria-pressed="${item === category ? "true" : "false"}">${esc(item)}</button>`)
    .join("");
}

const CATEGORY_COPY = {
  "Proteínas": "Una opción práctica para sumar proteínas a tu alimentación diaria.",
  "Creatinas": "Un clásico para acompañar tu entrenamiento y tus objetivos.",
  "Pre-entreno": "Prepará tu rutina con una opción pensada para antes de entrenar.",
  "Aminoácidos": "Una alternativa para complementar tu rutina de entrenamiento.",
  "Salud": "Opciones para acompañar tus hábitos de bienestar todos los días.",
  "Snacks": "Una opción práctica para disfrutar en cualquier momento del día.",
};
function productPhoto(product, described) {
  const alt = described ? `${product.name}. ${product.detail}` : "";
  const lazy = described ? "" : ` loading="lazy"`;
  return `<img class="product-photo" src="assets/products/cutouts/${esc(product.id)}.png" alt="${esc(alt)}" width="800" height="800" decoding="async"${lazy}>`;
}

function renderList() {
  const items = visibleProducts();
  countEl.textContent = `${items.length} ${items.length === 1 ? "producto" : "productos"}`;
  catalogToggleEl.hidden = items.length <= CATALOG_PREVIEW_COUNT;
  catalogToggleEl.setAttribute("aria-expanded", String(catalogExpanded));
  catalogToggleEl.innerHTML = catalogExpanded
    ? 'Mostrar menos <span aria-hidden="true">↑</span>'
    : 'Ver catálogo completo <span aria-hidden="true">↓</span>';

  if (!items.length) {
    listEl.innerHTML = `<p class="empty">No hay productos con ese criterio. Probá otro nombre o elegí Todas.</p>`;
    return;
  }

  const displayedItems = catalogExpanded ? items : items.slice(0, CATALOG_PREVIEW_COUNT);
  listEl.innerHTML = displayedItems.map((product) => `<article class="product-card">
    <button type="button" class="product-visual" data-detail="${esc(product.id)}" aria-label="Ver detalle de ${esc(product.name)}, ${esc(product.detail)}">
      <span class="product-visual-tag">FIT&amp;GO / ${esc(product.category)}</span>
      ${productPhoto(product, false)}
      <span class="product-visual-link">Ver producto <span aria-hidden="true">↗</span></span>
    </button>
    <div class="product-content">
      <p class="product-category">${esc(product.category)}</p>
      <h3 class="product-card-title">${esc(product.name)}</h3>
      <p class="product-meta">${esc(product.detail)}</p>
      <div class="product-actions">
        <p class="product-price"><span>Precio de referencia</span><strong>${esc(money.format(product.price))}</strong></p>
        <button type="button" class="product-add" data-detail="${esc(product.id)}" aria-label="Elegir ${esc(product.name)}, ${esc(product.detail)}">Elegir producto <span aria-hidden="true">+</span></button>
      </div>
    </div>
  </article>`).join("");
}

const productDialog = document.createElement("dialog");
productDialog.className = "product-dialog";
productDialog.setAttribute("aria-labelledby", "detail-title");
document.body.append(productDialog);

function openProduct(id) {
  const product = productById(id);
  if (!product) return;
  const flavors = product.flavors?.length
    ? `<label class="detail-flavor" for="detail-flavor">Elegí tu sabor<select id="detail-flavor">${product.flavors.map((flavor) => `<option value="${esc(flavor)}">${esc(flavor)}</option>`).join("")}</select></label>`
    : "";
  productDialog.innerHTML = `<button type="button" class="dialog-close" data-detail-close aria-label="Cerrar detalle">×</button>
    <div class="detail-layout">
      <div class="detail-visual">${productPhoto(product, true)}</div>
      <div class="detail-content">
        <p class="product-category">${esc(product.category)} / FIT&amp;GO</p>
        <h2 id="detail-title">${esc(product.name)}</h2>
        <p class="detail-subtitle">${esc(product.detail)}</p>
        <p class="detail-description">${esc(CATEGORY_COPY[product.category] || "Consultanos para encontrar la opción ideal para vos.")}</p>
        <p class="detail-price"><span>Precio de referencia</span><strong>${esc(money.format(product.price))}</strong></p>
        ${flavors}
        <button type="button" class="detail-add" data-detail-add="${esc(product.id)}">Agregar al pedido <span aria-hidden="true">↗</span></button>
        <p class="detail-note">Stock y precio final sujetos a confirmación por WhatsApp.</p>
      </div>
    </div>`;
  if (!productDialog.open) productDialog.showModal();
}

productDialog.addEventListener("click", (event) => {
  if (event.target === productDialog || event.target.closest("[data-detail-close]")) {
    productDialog.close();
    return;
  }
  const add = event.target.closest("[data-detail-add]");
  if (!add) return;
  addProduct(add.dataset.detailAdd, productDialog.querySelector("#detail-flavor")?.value || "");
  productDialog.close();
  openTicket();
});

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cartTotal();
  const hasItems = cart.length > 0;

  linesEl.innerHTML = cart.map((item, index) => {
    const product = productById(item.id);
    const name = product ? product.name : item.id;
    const detail = product ? product.detail : "";
    const meta = item.flavor ? `${detail}, ${item.flavor}` : detail;
    const line = product ? product.price * item.qty : 0;
    return `<li class="line">
      <p class="line-title">${esc(name)}</p>
      <p class="line-price">${esc(money.format(line))}</p>
      <p class="line-meta">${esc(meta)}</p>
      <div class="qty">
        <button type="button" data-index="${index}" data-delta="-1" aria-label="Quitar una unidad de ${esc(name)}">−</button>
        <span>${item.qty}</span>
        <button type="button" data-index="${index}" data-delta="1" aria-label="Sumar una unidad de ${esc(name)}">+</button>
      </div>
      <button type="button" class="remove" data-index="${index}" data-remove="true">Quitar</button>
    </li>`;
  }).join("");

  emptyEl.hidden = hasItems;
  fieldsEl.hidden = !hasItems;
  clearEl.hidden = !hasItems;
  sendEl.disabled = !hasItems;
  totalEl.textContent = money.format(total);
  navCountEl.textContent = String(count);
  dockCountEl.textContent = count === 1 ? "1 producto" : `${count} productos`;
  dockTotalEl.textContent = money.format(total);
  helpEl.textContent = hasItems
    ? "Se abre WhatsApp con el pedido escrito. El local confirma stock y precio."
    : "Sumá al menos un producto para enviar el pedido.";
}

function commit(message) {
  persist();
  renderCart();
  if (message) liveEl.textContent = message;
}

function addProduct(id, flavor) {
  const product = productById(id);
  if (!product) return;
  const found = cart.find((item) => item.id === id && item.flavor === flavor);
  if (found) found.qty = Math.min(99, found.qty + 1);
  else cart.push({ id, flavor, qty: 1 });
  const flavorText = flavor ? `, ${flavor}` : "";
  commit(`${product.name}${flavorText} sumado al pedido.`);
}

function buildMessage() {
  const lines = cart.map((item) => {
    const product = productById(item.id);
    const name = product ? product.name : item.id;
    const detail = product ? product.detail : "";
    const flavor = item.flavor ? ` — ${item.flavor}` : "";
    const subtotal = product ? product.price * item.qty : 0;
    return `• ${name} (${detail})${flavor} × ${item.qty} — ref. ${money.format(subtotal)}`;
  });
  const name = nameEl.value.trim();
  const note = noteEl.value.trim();
  let message = `Hola FIT&GO, quiero hacer este pedido:\n\n${lines.join("\n")}\n\nTotal de referencia: ${money.format(cartTotal())}\nEntrega: ${modeEl.value}`;
  if (name) message += `\nNombre: ${name}`;
  if (note) message += `\nNota: ${note}`;
  message += "\n\n¿Me confirman stock y precio final?";
  return message;
}

let ticketTrigger = null;
function openTicket() {
  ticketTrigger = document.activeElement;
  ticketEl.classList.add("is-open");
  ticketEl.inert = false;
  ticketEl.setAttribute("role", "dialog");
  ticketEl.setAttribute("aria-modal", "true");
  scrimEl.hidden = false;
  document.body.classList.add("ticket-open");
  dockEl.setAttribute("aria-expanded", "true");
  ticketEl.querySelector("[data-close]")?.focus();
}

function closeTicket() {
  const focusWasInside = ticketEl.contains(document.activeElement);
  ticketEl.classList.remove("is-open");
  scrimEl.hidden = true;
  document.body.classList.remove("ticket-open");
  dockEl.setAttribute("aria-expanded", "false");
  ticketEl.removeAttribute("role");
  ticketEl.removeAttribute("aria-modal");
  ticketEl.inert = true;
  if (focusWasInside && ticketTrigger?.isConnected) ticketTrigger.focus();
}

function focusableInTicket() {
  return [...ticketEl.querySelectorAll("a, button, input, select, textarea")].filter((el) => {
    if (el.disabled || el.hidden) return false;
    if (el.closest("[hidden]")) return false;
    return el.getClientRects().length > 0;
  });
}

renderCats();
renderList();
renderCart();
ticketEl.inert = true;

catalogToggleEl.addEventListener("click", () => {
  catalogExpanded = !catalogExpanded;
  renderList();
  if (!catalogExpanded) catalogToggleEl.scrollIntoView({ block: "nearest" });
});

catsEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cat]");
  if (!button) return;
  category = button.dataset.cat;
  catsEl.querySelectorAll("[data-cat]").forEach((item) => {
    item.setAttribute("aria-pressed", item === button ? "true" : "false");
  });
  renderList();
  syncFiltersToUrl();
});

searchEl.addEventListener("input", () => {
  renderList();
  syncFiltersToUrl();
});

document.querySelectorAll("[data-feature-category]").forEach((link) => {
  link.addEventListener("click", () => {
    const selected = link.dataset.featureCategory;
    if (!CATEGORIES.includes(selected)) return;
    category = selected;
    searchEl.value = "";
    renderCats();
    renderList();
    syncFiltersToUrl();
  });
});

document.querySelector("[data-feature-all]")?.addEventListener("click", () => {
  category = "Todas";
  searchEl.value = "";
  renderCats();
  renderList();
  syncFiltersToUrl();
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-detail]");
  if (button) openProduct(button.dataset.detail);
});

linesEl.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.dataset.index == null) return;
  const index = Number(button.dataset.index);
  if (!Number.isInteger(index) || !cart[index]) return;
  if (button.dataset.remove === "true") cart.splice(index, 1);
  else if (button.dataset.delta) {
    const next = cart[index].qty + Number(button.dataset.delta);
    if (next <= 0) cart.splice(index, 1);
    else cart[index].qty = Math.min(99, next);
  } else return;
  commit();
});

clearEl.addEventListener("click", () => {
  if (!window.confirm("¿Querés vaciar todo el pedido?")) return;
  cart = [];
  commit("Pedido vacío.");
});

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!cart.length) return;
  const url = `https://wa.me/${WA}?text=${encodeURIComponent(buildMessage())}`;
  liveEl.textContent = "Abriendo WhatsApp con tu pedido.";
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) location.href = url;
});

document.querySelectorAll("[data-open]").forEach((el) => {
  el.addEventListener("click", openTicket);
});

document.querySelector("[data-close]")?.addEventListener("click", closeTicket);
scrimEl.addEventListener("click", closeTicket);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && ticketEl.classList.contains("is-open")) {
    closeTicket();
    return;
  }
  if (event.key !== "Tab" || !ticketEl.classList.contains("is-open")) return;
  const items = focusableInTicket();
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

