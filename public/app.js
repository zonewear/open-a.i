import { injectSpeedInsights } from "@vercel/speed-insights";
import { products, filterProducts, readBag, saveBag } from "./catalog.js";

injectSpeedInsights();

const $ = (selector) => document.querySelector(selector);
// Accessing localStorage itself can throw in restricted browser contexts.
let storage;
try {
  storage = window.localStorage;
} catch {
  storage = null;
}
let bag = readBag(storage);
let timer;
const toneClass = (product) =>
  `tone-${product.color
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/-$/, "")}`;

function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(timer);
  timer = setTimeout(() => $("#toast").classList.remove("visible"), 3000);
}

function renderProducts(collection = "All") {
  const shown = filterProducts(collection);
  $("#product-grid").innerHTML = shown
    .map(
      (product) => `
    <article class="product-card">
      <button class="product-photo" type="button" data-product="${product.id}" aria-label="View ${product.name} in ${product.color}">
        <img src="/images/${product.image}" alt="${product.name} in ${product.color}" loading="lazy" width="600" height="750">
        <span class="product-label">${product.collection.toUpperCase()}</span><span class="product-arrow" aria-hidden="true"><svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg></span>
      </button>
      <div class="product-info"><div><button class="product-title" type="button" data-product="${product.id}">${product.name}</button><p>${product.color}</p></div><span class="color-dot ${toneClass(product)}" aria-hidden="true"></span></div>
    </article>`,
    )
    .join("");
  $("#results-count").textContent = `${shown.length} pieces`;
}

function showProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const variants = products.filter(
    (item) => item.collection === product.collection,
  );
  $("#product-detail").innerHTML =
    `<div class="detail-image"><img src="/images/${product.image}" alt="${product.name} in ${product.color}" width="600" height="750"></div>
    <div class="detail-copy"><p class="eyebrow">${product.collection.toUpperCase()} / THE COLLECTION</p><h2 id="detail-title">${product.name}</h2>
    <p class="detail-color"><span class="color-dot ${toneClass(product)}" aria-hidden="true"></span>${product.color}</p>
    <div class="variants" role="group" aria-label="Choose color">${variants.map((variant) => `<button class="variant" type="button" data-variant="${variant.id}" aria-label="${variant.color}" aria-pressed="${variant.id === id}"><span class="color-dot ${toneClass(variant)}" aria-hidden="true"></span></button>`).join("")}</div>
    <p class="description">${product.description}</p><p class="coming-soon">Pricing, sizes, and availability coming soon.<br>Save this piece to revisit it. Checkout is not yet available.</p>
    <button class="button button-dark" type="button" data-save="${product.id}">${bag.includes(id) ? "Saved to bag" : "Save to bag"} <span aria-hidden="true">${bag.includes(id) ? "✓" : "+"}</span></button></div>`;
  const dialog = $("#product-dialog");
  if (!dialog.open) dialog.showModal();
}

function renderBag() {
  $("#bag-count").textContent = bag.length;
  $("#bag-items").innerHTML = bag.length
    ? bag
        .map((id) => {
          const product = products.find((item) => item.id === id);
          return `<article class="bag-item"><img src="/images/${product.image}" alt="${product.name} in ${product.color}" width="85" height="105"><div><h3>${product.name}</h3><p>${product.color}</p><button class="remove-item" type="button" data-remove="${id}" aria-label="Remove ${product.name} in ${product.color}">Remove</button></div></article>`;
        })
        .join("")
    : '<div class="empty-bag"><span aria-hidden="true"><svg class="mindset-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5"/></svg></span><p>Your next rotation starts here.</p><small>Explore the collection and save your favorites.</small></div>';
}

function persistBag() {
  const saved = saveBag(storage, bag);
  $("#bag-note").textContent = saved
    ? "Saved on this device. No payment information is collected."
    : "Device storage is unavailable. Your bag will only last for this visit.";
  return saved;
}

$(".filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  document.querySelectorAll("[data-filter]").forEach((filter) => {
    const active = filter === button;
    filter.classList.toggle("active", active);
    filter.setAttribute("aria-pressed", active);
  });
  renderProducts(button.dataset.filter);
});

$("#product-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-product]");
  if (button) showProduct(button.dataset.product);
});

$("#product-detail").addEventListener("click", (event) => {
  const variant = event.target.closest("[data-variant]");
  if (variant) {
    showProduct(variant.dataset.variant);
    $(`[data-variant="${variant.dataset.variant}"]`).focus();
    return;
  }
  const button = event.target.closest("[data-save]");
  if (!button) return;
  const id = button.dataset.save;
  if (bag.includes(id)) {
    toast("Already in your bag.");
    return;
  }
  bag.push(id);
  const saved = persistBag();
  renderBag();
  button.innerHTML = 'Saved to bag <span aria-hidden="true">✓</span>';
  toast(
    saved
      ? "Saved to your bag. Keep making it yours."
      : "Saved for this visit. Device storage is unavailable.",
  );
});

$("#open-bag").addEventListener("click", () => {
  renderBag();
  $("#bag-dialog").showModal();
});
$("#bag-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const index = bag.indexOf(button.dataset.remove);
  bag = bag.filter((id) => id !== button.dataset.remove);
  persistBag();
  renderBag();
  const remaining = document.querySelectorAll("[data-remove]");
  (
    remaining[Math.min(index, remaining.length - 1)] ||
    $("#bag-dialog [data-close]")
  ).focus();
  toast("Piece removed from your bag.");
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => $(`#${button.dataset.close}`).close());
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  });
});

$("#year").textContent = new Date().getFullYear();
renderProducts();
renderBag();
if (!storage)
  $("#bag-note").textContent =
    "Device storage is unavailable. Your bag will only last for this visit.";
