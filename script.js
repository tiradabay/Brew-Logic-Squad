
document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("adminBtn");
    const dropdown = document.getElementById("adminDropdown");

    if (btn && dropdown) {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            dropdown.classList.toggle("show");
        });
    }

    document.addEventListener("click", () => {
        if (dropdown) dropdown.classList.remove("show");
    });

    // Tawagin ang initial loads dito
    if (typeof loadInventory === "function") loadInventory();
    if (typeof loadProducts === "function") loadProducts();
});

// ==========================================
// 2. GLOBAL FUNCTIONS (Accessible by onclick)
// ==========================================

/**
 * Ipinapakita ang ingredients ng isang produkto
 */
window.viewRecipe = function(productID) {
    console.log("Viewing recipe for ID:", productID);
    
    getJSON("components/get_recipe.php?productID=" + productID)
        .then(data => {
            if (!data.success) {
                showToast(data.error || "Walang recipe na nahanap!", "error");
                return;
            }

            // Inayos ang format para magmukhang professional list
            let listItems = data.ingredients.map(ing => `
                <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #eee;">
                    <span style="font-weight:600;">${ing.RawMaterial}</span>
                    <span style="color:var(--caramel);">${ing.Quantity} ${ing.Unit}</span>
                </div>
            `).join("");

            const content = `
                <div style="text-align:left;">
                    <p style="font-size:12px; color:#666; margin-bottom:10px;">Eksaktong sangkap na ginagamit sa bawat serving:</p>
                    ${listItems}
                </div>
            `;

            showModal("Recipe: " + (data.productName || "Product"), content, "Close", () => closeModal());
        })
        .catch(err => {
            console.error(err);
            showToast("Error loading recipe data", "error");
        });
};


 //Mabilisang pag-update ng stock para sa Raw Materials

window.quickRestockRaw = function(rawMatID, name) {
    showModal(
        "Restock: " + name,
        `<label style="font-size:13px; display:block; margin-bottom:5px;">Quantity to add:</label>
         <input type="number" id="qty" class="modal-input" value="10" min="1">`,
        "Add Stock",
        () => {
            const qtyInput = document.getElementById("qty");
            const qty = parseFloat(qtyInput.value);

            if (!qty || qty <= 0) {
                showToast("Please enter a valid quantity", "error");
                return;
            }

            post("components/update_stock.php", {
                rawMatID,
                qty
            }).then(res => {
                if (res.success || res) {
                    closeModal();
                    if (typeof loadInventory === "function") loadInventory();
                    showToast("Stock updated!", "success");
                } else {
                    showToast(res.error || "Update failed", "error");
                }
            }).catch(err => showToast("Server error: " + err.message, "error"));
        }
    );
};


let cart = [];
let paymentMethod = "Cash";
let attachedCustomer = null;

let selectedReward = null;

const rewards = [
  {
    id: 1,
    name: "Free Coffee",
    points: 100,
    type: "free_item"
  },
  {
    id: 2,
    name: "Free Pastry",
    points: 150,
    type: "free_item"
  },
  {
    id: 3,
    name: "10% Discount",
    points: 200,
    type: "discount_percent",
    value: 10
  },
  {
    id: 4,
    name: "Free Upsize",
    points: 50,
    type: "upsize"
  }
];

const POINTS_PER_PESO = 1 / 20;



// Map various size indicators to Small / Medium / Large
function mapSizeLabel(size) {
  if (!size) return "Medium";

  const s = size.toString().trim().toLowerCase();

  if (["s", "small"].includes(s)) return "Small";
  if (["m", "medium", "med"].includes(s)) return "Medium";
  if (["l", "large"].includes(s)) return "Large";

  // fallback safety
  if (s.includes("small")) return "Small";
  if (s.includes("large")) return "Large";
  if (s.includes("med")) return "Medium";

  return "Medium";
}

// ---- NAVIGATION ----
function showPage(page) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document
    .querySelectorAll(".nav-btn")
    .forEach((b) => b.classList.remove("active"));
  document.getElementById("page-" + page).classList.add("active");
  document.getElementById("nav-" + page).classList.add("active");

  const rightPanel = document.querySelector(".right-panel");
  rightPanel.classList.toggle("hidden", page !== "pos");

  if (page === "pos") loadProducts();
  if (page === "orders") loadOrders();
  if (page === "inventory") loadInventory();
  if (page === "loyalty") loadCustomers();
}

// ---- HELPERS ----
function getJSON(url) {
  return fetch(url).then((res) => {
    if (!res.ok)
      throw new Error("Server error: " + res.status + " " + res.statusText);
    return res.text().then((text) => {
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error("PHP error:\n" + text.substring(0, 300));
      }
    });
  });
}

function post(url, data) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then((res) =>
    res.text().then((text) => {
      try {
        return JSON.parse(text);
      } catch (e) {
        throw new Error("PHP error:\n" + text.substring(0, 300));
      }
    }),
  );
}

function showError(elementID, msg) {
  document.getElementById(elementID).innerHTML =
    `<div style="padding:20px;color:#c0392b;background:#fdecea;border-radius:8px;font-size:13px;">
      <strong>❌ Error loading data:</strong><br>
      <pre style="margin-top:8px;white-space:pre-wrap;">${msg}</pre>
      <br><strong>Checklist:</strong><br>
      1. Are you opening this via <code>http://localhost/...</code>? (not file://)<br>
      2. Is XAMPP/WAMP running? (Apache + MySQL both green)<br>
      3. Did you import <code>database.sql</code> in phpMyAdmin?<br>
      4. Is the database name <code>brew_logic_pos</code>?
    </div>`;
}

// ---- PRODUCTS ----
function loadProducts() {
  const search = document.getElementById("search-input").value;
  document.getElementById("products-grid").innerHTML =
    '<div class="loading"><div class="spinner"></div> Loading...</div>';

  getJSON("components/get_products.php?search=" + encodeURIComponent(search))
    .then((products) => {

       console.log("PRODUCTS FROM PHP:", products);
       console.log("PRODUCTS FROM PHP:", products);

      if (!products.length) {
        document.getElementById("products-grid").innerHTML =
          '<div class="loading">No products found</div>';
        return;
      }
    

      const groups = {};
      products.forEach((p) => {
  const size = mapSizeLabel(p.Size || p._sizeLabel || "Medium");

  p._sizeLabel = size;

  const base = p.Name; // or p.Name.split(" ")[0] kung may pattern ka

  p._baseName = base;

  const available = parseInt(p.QtyStock || 0);

  if (!groups[base]) groups[base] = [];
  groups[base].push(p);
});
      function slugify(s) {
        return s
          .replace(/\s+/g, "_")
          .replace(/[^a-zA-Z0-9_]/g, "")
          .toLowerCase();
      }

      // expose variants map for modal selection
      window.PRODUCT_VARIANTS = {};

      const html = Object.keys(groups)
        .map((name) => {
          const variants = groups[name];
          const first = variants[0];
          const slug = slugify(name);

          // save variants for modal usage
          window.PRODUCT_VARIANTS[slug] = variants;

          // compute total and availability across variants
      
          let totalAvailable = variants.reduce((sum, v) => {
  const stock = parseInt(v.QtyStock ?? v.QtyStock ?? 0);
  return sum + (isNaN(stock) ? 0 : stock);
}, 0);     const anyAvailable = totalAvailable > 0;

          // overlay shows Out of Stock when 0, or "N left" when low (<=5)
          const overlayText = !anyAvailable
            ? "Out of Stock"
            : totalAvailable <= 5
              ? totalAvailable + " left"
              : "";
          const overlayClass = overlayText ? " show" : "";
          const img = first.ImagePath
  ? `<div class="product-img-wrap"><img class="product-img" src="${first.ImagePath}" alt="${first.Name}" loading="lazy"><div class="img-overlay${overlayClass}">${overlayText}</div></div>`
  : `<div class="product-img-wrap"><div class="product-img-placeholder">🛒</div><div class="img-overlay${overlayClass}">${overlayText}</div></div>`;

          // render single Add button (modal will let user pick variant)
          // show total available in badge
          const badgeHtml = first.isRecipe
            ? totalAvailable === 0
              ? '<span class="stock-badge out">Out</span>'
              : `<span class="stock-badge low">${totalAvailable} left</span>`
            : totalAvailable === 0
              ? '<span class="stock-badge out">Out</span>'
              : `<span class="stock-badge low">${totalAvailable} left</span>`;

          return `
          <div class="product-card" id="prod-${slug}">
            ${img}
            <div class="product-body">
              <div class="product-name">${name}</div>
              <div class="product-sizewrap"> ${first._sizeLabel ? first._sizeLabel : "—"}</div>
              <div class="product-price">₱${parseFloat(first.Price).toFixed(2)}</div>
               
              <div class="product-badge">${badgeHtml}</div>
          <button class="add-btn"
  onclick="${totalAvailable <= 0 ? '' : `openVariantModal('${slug}')`}"
  ${totalAvailable <= 0 ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}>
  ${totalAvailable <= 0 ? 'Out of Stock' : '+ Add'}
</button>
            </div>
          </div>`;
        })
        .join("");
      // open variant modal for product selection
      window.openVariantModal = function (slug) {
  const variants = window.PRODUCT_VARIANTS[slug] || [];
  if (!variants.length) {
    showToast("No variants available", "error");
    return;
  }

  const desiredSizes = ["Small", "Medium", "Large"];
  let firstEnabledSlot = -1;

  // 🔥 CLEAN: only use QtyStock (NO recipe, NO availableQty)
  desiredSizes.forEach((label, si) => {
    const found = variants.find(
      vv => mapSizeLabel(vv.Size || vv._sizeLabel) === label
    );

    if (found) {
      const stock = parseInt(found.QtyStock || 0);

      if (firstEnabledSlot === -1 && stock > 0) {
        firstEnabledSlot = si;
      }
    }
  });

  const optionsHtml = desiredSizes
    .map((label, si) => {
      const found = variants.find(
        vv => mapSizeLabel(vv.Size || vv._sizeLabel) === label
      );

      if (found) {
        const stock = parseInt(found.QtyStock || 0);
        const disabled = stock <= 0 ? "disabled" : "";

        const checked =
          (firstEnabledSlot === -1
            ? label === "Medium"
            : si === firstEnabledSlot)
            ? "checked"
            : "";

        return `
          <label style="display:flex;align-items:center;gap:10px;margin-bottom:8px;opacity:${stock <= 0 ? ".5" : "1"}">
            <input type="radio" name="variant-select-${slug}" value="${found.ProductID}" ${checked} ${disabled}>
            
            <div style="flex:1">
              <div style="font-weight:700">
                ${label}
                <span style="color:var(--caramel);font-weight:700;margin-left:8px">
                  ₱${parseFloat(found.Price).toFixed(2)}
                </span>
              </div>

              <div style="font-size:12px;color:#666">
                ${stock <= 0 ? "Out of Stock" : stock === 1 ? "1 serving" : stock + " servings"}
              </div>
            </div>
          </label>`;
      }

      return `
        <label style="display:flex;align-items:center;gap:10px;margin-bottom:8px;opacity:.5">
          <input type="radio" disabled>
          <div style="flex:1">
            <div style="font-weight:700">${label} <span style="color:#999;margin-left:8px">N/A</span></div>
            <div style="font-size:12px;color:#666">Not available</div>
          </div>
        </label>`;
    })
    .join("");

  showModal(
    "Choose Size",
    `<div style="max-height:320px;overflow:auto;padding-right:6px">${optionsHtml}</div>`,
    "Add to Cart",
    function () {
      const radios = document.getElementsByName("variant-select-" + slug);

      let chosen = null;
      for (let r of radios) {
        if (r.checked) {
          chosen = parseInt(r.value);
          break;
        }
      }

      if (chosen === null) {
        showToast("Please select a size", "error");
        return;
      }

      const v = variants.find(x => parseInt(x.ProductID) === chosen);
    const stock = parseInt(v.QtyStock || 0);

      if (stock <= 0) {
        showToast("Out of stock", "error");
        return;
      }

      const displayName =
        v._baseName + (v._sizeLabel ? " • " + mapSizeLabel(v._sizeLabel) : "");

      addToCart(
        parseInt(v.ProductID),
        displayName,
        parseFloat(v.Price),
        stock
      );

      closeModal();
    }
  );
};
      document.getElementById("products-grid").innerHTML = html;

      // Inline size buttons removed — size selection happens in the modal only.
    })
    .catch((err) => showError("products-grid", err.message));
}

// ---- CART ----
function addToCart(id, name, price, stock) {
  const existing = cart.find(i => i.id === id);

  if (existing) {
    if (existing.qty + 1 > stock) {
      showToast("Only " + stock + " in stock!", "error");
      return;
    }
    existing.qty++;
  } else {
    if (stock <= 0) {
      showToast("Out of stock", "error");
      return;
    }
    cart.push({ id, name, price: parseFloat(price), qty: 1, stock });
  }

  renderCart();
  showToast(name + " added!", "success");
}
function updateQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart.splice(cart.indexOf(item), 1);
  renderCart();
}

function clearCart() {
  cart = [];
  renderCart();
}

function renderCart() {
  document.getElementById("cart-count").textContent = cart.reduce(
    (sum, i) => sum + i.qty,
    0,
  );

  if (!cart.length) {
    document.getElementById("cart-items").innerHTML = `
      <div class="empty-cart">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:52px;height:52px;opacity:.35">
          <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
        </svg>
        <p>Your cart is empty</p>
        <span>Add items to get started</span>
      </div>`;
    updateTotals(0);
    return;
  }

  document.getElementById("cart-items").innerHTML = cart
    .map(
      (item) => `
    <div class="cart-item">
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₱${(item.price * item.qty).toFixed(2)}</div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
      </div>
    </div>`,
    )
    .join("");

  updateTotals(cart.reduce((sum, i) => sum + i.price * i.qty, 0));
}

function updateTotals(subtotal) {
  const tax = subtotal * 0.12;
  const total = subtotal + tax;
  const cash = parseFloat(document.getElementById("cash-input")?.value) || 0;
const change = cash - total;
  document.getElementById("subtotal").textContent = "₱" + subtotal.toFixed(2);
  document.getElementById("tax").textContent = "₱" + tax.toFixed(2);
  document.getElementById("total").textContent = "₱" + total.toFixed(2);

  // Update points preview
  const preview = document.getElementById("points-preview");
  if (attachedCustomer && subtotal > 0) {
    const pts = Math.floor(subtotal * POINTS_PER_PESO);
    document.getElementById("points-preview-text").textContent =
      `Will earn ${pts} pt${pts !== 1 ? "s" : ""} for ${attachedCustomer.Name.split(" ")[0]}`;
    preview.style.display = "flex";
  } else {
    preview.style.display = "none";
  }
}

// ---- PAYMENT ----
function selectPayment(method) {
  paymentMethod = method;
  document
    .querySelectorAll(".pay-method-btn")
    .forEach((b) => b.classList.remove("selected"));
  document.querySelector(`[data-method="${method}"]`).classList.add("selected");
}

// ---- CHECKOUT ----
function checkout() {

  if (!cart.length) {
    showToast("Cart is empty", "error");
    return;
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  let discount = 0;

  // APPLY REWARD
  if (selectedReward && selectedReward.type === "discount_percent") {
    discount = subtotal * (selectedReward.value / 100);
  }

  const tax = subtotal * 0.12;
  const total = subtotal + tax - discount;

  const items = cart.map(i => ({
    productID: i.id,
    quantity: i.qty,
    price: i.price
  }));

  post("components/place_order.php", {
    items,
    total,
    paymentMethod,
    customerID: attachedCustomer ? attachedCustomer.CustomerID : null,
    rewardID: selectedReward ? selectedReward.id : null
  })
  .then(res => {

    if (!res.success) {
      showToast(res.error || "Checkout failed", "error");
      return;
    }

    // ✅ FIX VARIABLES (IMPORTANT)
    const orderID = res.orderID;
    const pointsEarned = res.pointsEarned || 0;
    const cartSnapshot = [...cart];

    // reward UI update only
    if (selectedReward && attachedCustomer) {
      attachedCustomer.LoyaltyPoints -= selectedReward.points;
      if (attachedCustomer.LoyaltyPoints < 0) {
        attachedCustomer.LoyaltyPoints = 0;
      }
    }

    // STOCK DEDUCTION
    post("components/deduct_stock.php", {
      items: cartSnapshot.map(i => ({
        productID: i.id,
        quantity: i.qty
      }))
    })
    .then(stockRes => {

      console.log("STOCK RESPONSE:", stockRes);

      if (!stockRes.success) {
        showToast(stockRes.error || "Stock deduction failed", "error");
        return;
      }

      // clear cart
      cart = [];
      selectedReward = null;
      renderCart();
      loadProducts();

      // receipt items
      const lines = cartSnapshot.map(i => `
        <div class="receipt-row">
          <span>${i.name} x${i.qty}</span>
          <span>₱${(i.price * i.qty).toFixed(2)}</span>
        </div>
      `).join("");

      const customerLine = attachedCustomer
        ? `
          <div class="receipt-row">
            <span>Customer</span>
            <span>${attachedCustomer.Name}</span>
          </div>
        `
        : "";

      const rewardLine = selectedReward
        ? `
          <div class="receipt-row" style="color:green">
            <span>Reward</span>
            <span>${selectedReward.name}</span>
          </div>
        `
        : "";

      const discountLine = discount > 0
        ? `
          <div class="receipt-row" style="color:green">
            <span>Discount</span>
            <span>-₱${discount.toFixed(2)}</span>
          </div>
          <div class="receipt-row">
  <span>Cash</span>
  <span>₱${cash.toFixed(2)}</span>
</div>

<div class="receipt-row" style="font-weight:700; color:${change < 0 ? 'red' : 'green'}">
  <span>Change</span>
  <span>₱${change.toFixed(2)}</span>
</div>
        `
        : "";
        
      const pointsLine = pointsEarned > 0
        ? `
          <div class="receipt-row" style="color:#c97d30;font-weight:600">
            <span>⭐ Points Earned</span>
            <span>+${pointsEarned} pts</span>
          </div>
        `
        : "";
        

      // SHOW RECEIPT
      showModal(
        "Order Complete!",
        `
        <div class="receipt">

          <div class="receipt-title">☕ Brew Logic Squad</div>

          <div class="receipt-divider"></div>

          <div class="receipt-row">
            <span>Order #</span>
            <span>${orderID}</span>
          </div>

          <div class="receipt-row">
            <span>Date</span>
            <span>${new Date().toLocaleString()}</span>
          </div>

          <div class="receipt-row">
            <span>Payment</span>
            <span>${paymentMethod}</span>
          </div>

          ${customerLine}

          <div class="receipt-divider"></div>

          ${lines}

          <div class="receipt-divider"></div>

          <div class="receipt-row">
            <span>Subtotal</span>
            <span>₱${subtotal.toFixed(2)}</span>
          </div>

          <div class="receipt-row">
            <span>Tax</span>
            <span>₱${tax.toFixed(2)}</span>
          </div>

          ${rewardLine}
          ${discountLine}

          <div class="receipt-row" style="font-weight:700">
            <span>TOTAL</span>
            <span>₱${total.toFixed(2)}</span>
          </div>

          ${pointsLine}

        </div>
        `,
        "New Order",
        () => closeModal()
      );

    })
    .catch(err => {
      console.log("STOCK ERROR:", err);
      showToast("Stock deduction error", "error");
    });

  })
  .catch(err => {
    console.log("ORDER ERROR:", err);
    showToast("Checkout error", "error");
  });
}


// ---- INVENTORY ----
function loadInventory() {
  getJSON("components/inventory.php")
    .then((data) => {
      const products = data.products || [];
      const rawMaterials = data.rawMaterials || [];

const outList = products.filter((p) => p.stockStatus === "Out of Stock");
const lowList = products.filter((p) => p.stockStatus === "Low Stock");

document.getElementById("out-count").textContent = outList.length;
document.getElementById("low-count").textContent = lowList.length;

// ======================
// OUT OF STOCK LIST
// ======================
document.getElementById("out-of-stock-list").innerHTML = outList.length
  ? outList
      .map((p) => {

        const name = `${p.Name}${p.Size ? " • " + p.Size : ""}`;
        const action = `
          <button class="restock-btn"
            onclick="quickRestock(${p.ProductID}, '${name.replace(/'/g, "\\'")}')">
            Restock
          </button>
        `;

        return `
          <div class="alert-item">
            <span class="alert-item-name">
              ${name} (${p.QtyStock} left)
            </span>
            ${action}
          </div>
        `;
      })
      .join("")
  : '<div style="font-size:13px;color:#aaa;padding:4px 0">All stock levels healthy ✓</div>';

// ======================
// LOW STOCK LIST
// ======================
document.getElementById("low-stock-list").innerHTML = lowList.length
  ? lowList
      .map((p) => {

        const name = `${p.Name}${p.Size ? " • " + p.Size : ""}`;
        const action = `
          <button class="restock-btn"
            onclick="quickRestock(${p.ProductID}, '${name.replace(/'/g, "\\'")}')">
            Add Stock 
          </button>
        `;

        return `
          <div class="alert-item">
            <span class="alert-item-name">
              ${name} (${p.QtyStock} left)
            </span>
            ${action}
          </div>
        `;
      })
      .join("")
  : '<div style="font-size:13px;color:#aaa;padding:4px 0">All stock levels healthy ✓</div>';


      document.getElementById("rawmaterials-tbody").innerHTML = rawMaterials
        .map((m) => {
         const stock = Number(m.StockAvailable);

          const statusClass =
             stock <= 0
             ? "out"
             : stock <= 50
             ? "low"
             : "ok";

          const statusPill =
             stock <= 0
             ? "out-of-stock"
             : stock <= 50
             ? "low-stock"
             : "in-stock";

          const statusText =
             stock <= 0
             ? "Out of Stock"
             : stock <= 50
              ? "Low Stock"
              : "In Stock";
                return `
          <tr>
            <td>${m.RawMaterial}</td>
            <td><span class="stock-value ${statusClass}">${parseFloat(m.StockAvailable).toFixed(2)}</span></td>
            <td>${m.Unit}</td>
      <td><span class="status-pill ${statusPill}"> ${statusText}</span></td>
            <td>
              <button class="restock-btn" onclick="quickRestockRaw(${m.RawMatID}, '${m.RawMaterial.replace(/'/g, "\\'")}')">Add</button>
            </td>
          </tr>`;
        })
        .join("");

      document.getElementById("inventory-tbody").innerHTML = products
        .map((p) => {
          const available = parseInt(p.QtyStock || 0);
          const sizeLabel = p.Size ? p.Size : "—";
          const threshold = p.LowStockThreshold || 5;
          const statusClass =

            available == 0 ? "out" : available <= threshold ? "low" : "ok";
          const statusPill =
            available == 0
              ? "out-of-stock"
              : available <= threshold
                ? "low-stock"
                : "in-stock";
          const image = p.ImagePath
           ? `<img class="product-thumb" src="${p.ImagePath}" alt="${p.Name}">`
         : `<div class="product-thumb-placeholder">🛒</div>`;
          


         //RECIPEEE
  const recipeActions = (p.isRecipe == 1 || p.isRecipe == "1")
  ? `<button class="action-icon-btn" onclick="viewRecipe(${p.ProductID})">👁</button>`
  : `<button class="action-icon-btn no-recipe-btn" onclick="alert('Wala pay recipe uy')">❌</button>`;
          return `

          <tr>
            <td><div class="td-product">${image}<span>${p.Name}</span></div></td>
            <td>${sizeLabel}</td>
            <td>₱${parseFloat(p.Price).toFixed(2)}</td>
            <td><span class="stock-value ${statusClass}">${available}</span></td>
            <td><span class="status-pill ${statusPill}">${p.stockStatus}</span></td>
            <td>
              <div class="actions-cell">
                ${recipeActions}
                <button class="action-icon-btn" onclick="editProduct(${p.ProductID}, '${p.Name.replace(/'/g, "\\'")}', ${p.Price})">✏️</button>
                <button class="action-icon-btn danger" onclick="deleteProduct(${p.ProductID}, '${p.Name.replace(/'/g, "\\'")}')">🗑️</button>
              </div>
            </td>
          </tr>`;
        })
        .join("");

        
    })
    .catch((err) => {
      document.getElementById("inventory-tbody").innerHTML =
        `<tr><td colspan="6">${err.message}</td></tr>`;
    });

window.viewRecipe = async function(productID) {
  try {

    const res = await fetch(`components/get_recipe.php?ProductID=${productID}`);
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      Swal.fire("No recipe found");
      return;
    }

   let totalUsed = data[0]?.TotalUsed ?? 0;

let html = data.map(item => `
  <div style="display:flex;justify-content:space-between;
    padding:8px 0;border-bottom:1px solid #eee">
    <span>${item.IngredientName}</span>
    <strong>${item.QtyUsed} ${item.Unit}</strong>
  </div>
`).join("");

html += `
  <div style="display:flex;justify-content:space-between;
    padding:10px 0;margin-top:10px;
    border-top:2px solid #333;font-weight:700">
    <span>Total Used</span>
    <span>${totalUsed}</span>
  </div>
`;

    Swal.fire({
      title: "Recipe Ingredients",
      html: html,
      width: 450
    });

  } catch (err) {
    console.error("ERROR:", err);
    Swal.fire("Error loading recipe");
  }
};
}


// ---- ADD PRODUCT (Inventory) ----
function openAddProductModal() {
  const html = `
    <label style="font-size:13px;font-weight:600">Name</label>
    <input id="addprod-name" class="modal-input" />

    <label style="font-size:13px;font-weight:600;margin-top:8px">Size (optional)</label>
    <select id="addprod-size" class="modal-input"><option value="Small">Small</option><option value="Medium" selected>Medium</option><option value="Large">Large</option></select>

    <label style="font-size:13px;font-weight:600;margin-top:8px">Price</label>
    <input id="addprod-price" type="number" step="0.01" class="modal-input" value="0" />

    <label style="font-size:13px;font-weight:600;margin-top:8px">Initial Stock</label>
    <input id="addprod-qty" type="number" class="modal-input" value="1" readonly>
    <label style="font-size:13px;font-weight:600;margin-top:8px">Image (optional)</label>
    <input id="addprod-imagefile" type="file" accept="image/*" class="modal-input" />

    <label style="font-size:13px;font-weight:600;margin-top:8px">Low stock threshold</label>
    <input id="addprod-threshold" type="number" class="modal-input" value="5" />
  `;

  showModal("Add New Product", html, "Create", () => {

    const payload = {
      name: document.getElementById("addprod-name").value.trim(),
      category: "Coffee",
      size: mapSizeLabel(document.getElementById("addprod-size").value),
      price: parseFloat(document.getElementById("addprod-price").value) || 0,
      qtyStock: parseInt(document.getElementById("addprod-qty").value) || 0,
      lowStockThreshold: parseInt(document.getElementById("addprod-threshold").value) || 5,
    };

    const fileInput = document.getElementById("addprod-imagefile");

    
    // WITH IMAGE 
    
    if (fileInput && fileInput.files.length > 0) {

      const fd = new FormData();
      fd.append("name", payload.name);
      fd.append("category", payload.category);
      if (payload.size) fd.append("size", payload.size);
      fd.append("price", payload.price);
      fd.append("qtyStock", payload.qtyStock);
      fd.append("lowStockThreshold", payload.lowStockThreshold);
      fd.append("imageFile", fileInput.files[0]);

      fetch("components/add_product.php", {
        method: "POST",
        body: fd
      })
        .then(r => r.json())
        .then(res => {
          if (res.success) {

            closeModal();
            showToast("Product created", "success");

            loadInventory();
            loadProducts();

            // 🔥 OPEN RECIPE FORM
            openRecipeForm(res.ProductID);

          } else {
            showToast(res.error || "unknown error", "error");
          }
        })
        .catch(err => showToast(err.message, "error"));

    }

    // =========================
    // WITHOUT IMAGE (JSON)
    // =========================
    else {

      post("components/add_product.php", payload)
        .then(res => {
          if (res.success) {

            closeModal();
            showToast("Product created", "success");

            loadInventory();
            loadProducts();

            // 🔥 OPEN RECIPE FORM
            openRecipeForm(res.ProductID);

          } else {
            showToast(res.error || "unknown error", "error");
          }
        })
        .catch(err => showToast(err.message, "error"));
    }

  });
}



function changeStock(productID, change) {
  post("components/update_stock.php", { productID, change }).then(() =>
    loadInventory(),
  );
}

function quickRestock(productID, name) {
  showModal(
    "Restock: " + name,
    `<label style="font-size:13px;font-weight:500;display:block;margin-bottom:8px">Quantity to add:</label>
     <input type="number" class="modal-input" id="restock-qty" value="20" min="1">`,
    "Confirm",
    () => {
      const qty = parseInt(document.getElementById("restock-qty").value);
      if (qty > 0)
        post("components/update_stock.php", { productID, change: qty }).then(
          () => {
            closeModal();
            loadInventory();
            showToast("Stock updated!", "success");
          },
        );
    },
  );

}


// ---- ADD INGREDIENT (Raw Material) ----
function openAddIngredientModal() {
  const html = `
    <label style="font-size:13px;font-weight:600">Name</label>
    <input id="adding-name" class="modal-input" />
    <label style="font-size:13px;font-weight:600;margin-top:8px">Unit (e.g., g, ml, pcs)</label>
    <input id="adding-unit" class="modal-input" placeholder="g / ml / pcs" />
    <label style="font-size:13px;font-weight:600;margin-top:8px">Initial Stock</label>
    <input id="adding-stock" type="number" step="0.01" class="modal-input" value="0" />
    <label style="font-size:13px;font-weight:600;margin-top:8px">Cost per Unit</label>
    <input id="adding-cost" type="number" step="0.01" class="modal-input" value="0" />
    <label style="font-size:13px;font-weight:600;margin-top:8px">Reorder Threshold</label>
    <input id="adding-reorder" type="number" step="0.01" class="modal-input" value="5" />
  `;
showModal("Add Ingredient", html, "Create", () => {

  const payload = {
    name: document.getElementById("adding-name").value.trim(),
    unit: document.getElementById("adding-unit").value.trim(),
    stock: parseFloat(document.getElementById("adding-stock").value) || 0,
    reorder: parseFloat(document.getElementById("adding-reorder").value) || 0,
  };

  if (!payload.name) {
    showToast("Name is required", "error");
    return;
  }

  console.log(payload);

  post("components/add_ingredient.php", payload)
    .then(data => {

     showToast("Ingredient added successfully!", "success");
     
      if (data.success) {
        closeModal();
        showToast("Ingredient added", "success");
        loadInventory();
      } else {
        showToast(data.error || "Failed to add ingredient", "error");
      }

    })
    .catch(err => {
      showToast(err.message || String(err), "error");
    });

});
}


// ---- ATTACH CUSTOMER ----
function openAttachCustomer() {
  document.getElementById("attach-search-input").value = "";
  document.getElementById("attach-results").innerHTML =
    '<div class="attach-empty">Start typing to find a customer</div>';
  document.getElementById("detach-btn").style.display = attachedCustomer
    ? ""
    : "none";
  document.getElementById("attach-modal-overlay").classList.add("open");
  setTimeout(() => document.getElementById("attach-search-input").focus(), 100);
}

function closeAttachModal() {
  document.getElementById("attach-modal-overlay").classList.remove("open");
}

function searchAttachCustomers() {
  const q = document.getElementById("attach-search-input").value.trim();
  const resultsEl = document.getElementById("attach-results");

  if (q.length < 1) {
    resultsEl.innerHTML =
      '<div class="attach-empty">Start typing to find a customer</div>';
    return;
  }

  resultsEl.innerHTML =
    '<div class="attach-empty"><div class="spinner" style="margin:0 auto"></div></div>';

  getJSON("components/get_customers.php?search=" + encodeURIComponent(q))
    .then((data) => {
      const customers = data.customers || [];
      if (!customers.length) {
        resultsEl.innerHTML =
          '<div class="attach-empty">No customers found</div>';
        return;
      }
      resultsEl.innerHTML = customers
        .map((c) => {
          const isAttached =
            attachedCustomer && attachedCustomer.CustomerID == c.CustomerID;
          return `
          <div class="attach-result-item ${isAttached ? "active" : ""}"
               onclick="attachCustomer(${c.CustomerID}, '${c.Name.replace(/'/g, "\\'")}', '${c.Contact || ""}', ${c.LoyaltyPoints})">
            <div class="attach-result-avatar">${c.Name.charAt(0).toUpperCase()}</div>
            <div class="attach-result-info">
              <div class="attach-result-name">${c.Name}</div>
              <div class="attach-result-meta">${c.Contact || "No contact"} &nbsp;·&nbsp; ⭐ ${c.LoyaltyPoints} pts</div>
            </div>
            ${isAttached ? '<div class="attach-check">✓</div>' : ""}
          </div>`;
        })
        .join("");
    })
    .catch(() => {
      resultsEl.innerHTML =
        '<div class="attach-empty" style="color:var(--red-alert)">Error loading customers</div>';
    });
}

function attachCustomer(id, name, contact, points) {
  attachedCustomer = {
    CustomerID: id,
    Name: name,
    Contact: contact,
    LoyaltyPoints: points,
  };
  renderCustomerStrip();
  closeAttachModal();
  showToast(name + " attached!", "success");
  // Refresh points preview
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
updateTotals(subtotal);
}

function detachCustomer() {
  attachedCustomer = null;
  renderCustomerStrip();
  closeAttachModal();
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  updateTotals(subtotal);
  showToast("Customer removed", "success");
}

function renderCustomerStrip() {
  const nameEl = document.getElementById("customer-strip-name");
  const ptsEl = document.getElementById("customer-strip-pts");
  const avatar = document.getElementById("customer-avatar");
  const btn = document.getElementById("attach-btn");
  const strip = document.querySelector(".cart-customer-strip");

  if (attachedCustomer) {
    nameEl.textContent = attachedCustomer.Name;
    ptsEl.textContent = "⭐ " + attachedCustomer.LoyaltyPoints + " pts";
    ptsEl.style.display = "block";
    avatar.textContent = attachedCustomer.Name.charAt(0).toUpperCase();
    avatar.classList.add("has-customer");
    btn.textContent = "Change";
    btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> Change`;
    strip.classList.add("has-customer");
  } else {
    nameEl.textContent = "No customer attached";
    ptsEl.style.display = "none";
    avatar.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    avatar.classList.remove("has-customer");
    btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Attach`;
    strip.classList.remove("has-customer");
  }
}

// ---- LOYALTY PAGE ----
function loadCustomers() {
  const search = document.getElementById("loyalty-search")?.value || "";
  const period = document.getElementById("loy-period")?.value || "all";

  getJSON(
    `components/get_customers.php?search=${encodeURIComponent(search)}&period=${period}`,
  )
    .then((data) => {
      document.getElementById("stat-total").textContent = data.stats.total;
      document.getElementById("stat-points").textContent =
        data.stats.totalPoints;
      document.getElementById("stat-avg").textContent = data.stats.avgPoints;
      document.getElementById("stat-premium").textContent = data.stats.premium;

      const customers = data.customers;
      if (!customers.length) {
        document.getElementById("customers-tbody").innerHTML =
          '<tr><td colspan="4" style="text-align:center;color:#aaa;padding:20px">No customers found</td></tr>';
        return;
      }
      document.getElementById("customers-tbody").innerHTML = customers
        .map(
          (c) => `
        <tr>
          <td>${c.CustomerCode}</td>
          <td>${c.Name}</td>
          <td>${c.Contact || "—"}</td>
          <td><span class="points-badge">⭐ ${c.LoyaltyPoints}</span></td>
        </tr>`,
        )
        .join("");
    })
    .catch((err) => showError("customers-tbody", err.message));
}

function submitAddCustomer() {
  const name = document.getElementById("new-name").value.trim();
  const contact = document.getElementById("new-contact").value.trim();
  const email = document.getElementById("new-email").value.trim();

  if (!name) {
    showToast("Name is required!", "error");
    return;
  }

  post("components/add_customer.php", { name, contact, email })
    .then((data) => {
      if (data.success) {
        document.getElementById("new-name").value = "";
        document.getElementById("new-contact").value = "";
        document.getElementById("new-email").value = "";
        loadCustomers();
        showToast(name + " added!", "success");
      } else {
        showToast(data.error || "Failed to add customer", "error");
      }
    })
    .catch((err) => showToast(err.message, "error"));
}

// ---- MODAL ----
function showModal(title, body, actionText, onAction) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = body;
  document.getElementById("modal-cancel-btn").style.display = "";
  document.getElementById("modal-action-btn").textContent = actionText;
  document.getElementById("modal-action-btn").onclick = onAction;
  document.getElementById("modal-overlay").classList.add("open");
}

function openModal() {
  document.getElementById("modal-overlay").classList.add("open");
}
function closeModal() {
  document.getElementById("modal-overlay").classList.remove("open");
}

// ---- TOAST ----
function showToast(msg, type) {
  const toast = document.getElementById("toast");
  toast.textContent = (type === "success" ? "✓ " : "✕ ") + msg;
  toast.className = "toast " + type + " show";
  setTimeout(() => toast.classList.remove("show"), 2500);
}
function openAddCustomerModal() {
  showModal(
    "Add New Customer",
    `
    <label style="font-size:13px;font-weight:500;margin-bottom:6px;display:block;">Full Name *</label>
    <input type="text" class="modal-input" id="modal-name" placeholder="Enter full name">

    <label style="font-size:13px;font-weight:500;margin-bottom:6px;display:block;">Phone</label>
    <input type="text" class="modal-input" id="modal-contact" placeholder="Enter phone number">

    <label style="font-size:13px;font-weight:500;margin-bottom:6px;display:block;">Email</label>
    <input type="email" class="modal-input" id="modal-email" placeholder="Enter email">
    `,
    "Add Customer",
    function submitAddCustomerFromModal() {

      const name = document.getElementById("modal-name").value.trim();
      const contact = document.getElementById("modal-contact").value.trim();
      const email = document.getElementById("modal-email").value.trim();

      if (!name) {
        showToast("Name is required!", "error");
        return;
      }

      post("components/add_customer.php", {
        name,
        contact,
        email
      })
      .then((data) => {

        if (data.success) {

          closeModal();
          loadCustomers();

          showToast(name + " added!", "success");

        } else {

          showToast(data.error || "Failed to add customer", "error");

        }

      })
      .catch((err) => {

        console.log("REGISTER ERROR:", err);

        showToast(err.message, "error");

      });

    }
  );
}

function submitAddCustomerFromModal() {
  const name = document.getElementById("modal-name").value.trim();
  const contact = document.getElementById("modal-contact").value.trim();
  const email = document.getElementById("modal-email").value.trim();

  if (!name) {
    showToast("Name is required!", "error");
    return;
  }

  post("components/add_customer.php", { name, contact, email })
    .then((data) => {
      if (data.success) {
        closeModal();
        loadCustomers();
        showToast(name + " added!", "success");
      } else {
        showToast(data.error || "Failed to add customer", "error");
      }
    })
    .catch((err) => showToast(err.message, "error"));
}

let recipeItems = [];


// OPEN MODAL

window.openRecipeForm = function(productID) {

  getJSON("components/get_rawmaterial.php").then(materials => {

    const options = materials.map(m =>
      `<option value="${m.RawMatID}">${m.RawMaterial}</option>`
    ).join("");

    showModal(
      "Add Product Ingredients",
      
      `
        <div id="recipe-container">
        
        
        </div>

        <button type="button" id="add-recipe-btn"
          style="margin-top:10px;padding:6px 10px;background:#333;color:#fff;border-radius:6px">
          + Add Ingredient
        </button>
        
      `,
      "Save Recipe",
      () => saveRecipe(productID)
    );

    addRecipeRow(options);

    // attach event AFTER modal loads
    setTimeout(() => {
      document.getElementById("add-recipe-btn").onclick = () => addRecipeRow(options);
    }, 100);

  });
};

//----AddRow
function addRecipeRow(options) {
  const container = document.getElementById("recipe-container");
  if (!container) return;

  const row = document.createElement("div");
  row.className = "recipe-row";

  row.style.cssText = `
    display:flex;
    gap:8px;
    align-items:center;
    margin-bottom:10px;
  `;

  row.innerHTML = `
    <select class="rm-select modal-input" style="flex:2;color:#555">
      <option value="" disabled selected>-- Select Ingredient --</option>
      ${options}
    </select>

    <input type="number"
      class="rm-qty modal-input"
      min="1"
      placeholder="Qty Used"
      style="flex:1">
  `;

  container.appendChild(row);
}


function redeemReward(id) {

  if (!attachedCustomer) {
    showToast("Attach customer first", "error");
    return;
  }

  const reward = rewards.find(r => r.id === id);

  if (!reward) return;

  if (attachedCustomer.LoyaltyPoints < reward.points) {
    showToast("Not enough points", "error");
    return;
  }

  selectedReward = reward;

  showToast(
    reward.name + " selected!",
    "success"
  );
}
// SAVE RECIPE
function saveRecipe(productID) {

  const rows = document.querySelectorAll(".recipe-row");
  let ingredients = [];

  rows.forEach(row => {
    const rawMatID = row.querySelector(".rm-select")?.value;
    const qtyUsed = row.querySelector(".rm-qty")?.value;

    if (rawMatID && qtyUsed && qtyUsed > 0) {
      ingredients.push({
        RawMatID: Number(rawMatID),
        QtyUsed: Number(qtyUsed)
      });
    }
  });

  if (ingredients.length === 0) {
    showToast("Add at least 1 valid ingredient", "error");
    return;
  }

  fetch("components/save_recipe.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ProductID: productID,
      ingredients
    })
  })
  .then(r => r.json())
  .then(result => {

    if (result.success) {
      closeModal();
      showToast("Recipe saved!", "success");

      loadInventory();
      loadProducts(); // 🔥 important refresh

    } else {
      showToast(result.error || "Failed", "error");
    }

  })
  .catch(err => showToast(err.message, "error"));
}

//EDIT button
window.editProduct = function(id) {

  post("components/get_products.php", {
    productID: id
  }).then(res => {

    if (!res.success) {
      showToast(res.error || "Product not found", "error");
      return;
    }

    const p = res.data;

    showModal(
      "Edit Product",
      `
        <label>Name</label>
        <input id="edit-name" class="modal-input" value="${p.Name}">

        <label>Price</label>
        <input id="edit-price" type="number" class="modal-input" value="${p.Price}">
      `,
      "Update",
      () => {

        const newName = document.getElementById("edit-name").value.trim();
        const newPrice = parseFloat(document.getElementById("edit-price").value);

        post("components/update_product.php", {
          productID: id,
          name: newName,
          price: newPrice
        }).then(r => {

          if (r.success) {
            closeModal();
            showToast("Updated!", "success");
            loadInventory();
            loadProducts();
          } else {
            showToast(r.error || "Update failed", "error");
          }

        });

      }
    );

  });

};

window.deleteProduct = function(id, name) {

  console.log("Deleting:", id);

  post("components/delete_product.php", {
    productID: Number(id)
  })
  .then(res => {

    console.log("RESPONSE:", res);

    if (res.success) {
      showToast(res.message || "Deleted!", "success");
      loadInventory();
      loadProducts();
    } else {
      showToast(res.error || "Delete failed", "error");
    }

  })
  .catch(err => {
    console.error("DELETE ERROR:", err);
    showToast("Request failed", "error");
  });

}


function loadOrders() {
    fetch("components/get_orders.php")
        .then(res => res.json())
        .then(data => {

            const container = document.getElementById("orders-list");
            if (!container) return;

            container.innerHTML = "";

            data.forEach(order => {

                const items = order.Items
                    ? order.Items.split(",").map(i => i.trim()).join(", ")
                    : "No items";

                container.innerHTML += `
                    <div class="order-card" style="
                        background:#fff;
                        padding:14px;
                        border-radius:12px;
                        margin-bottom:12px;
                        box-shadow:0 2px 8px rgba(0,0,0,0.06);
                    ">

                        <!-- HEADER -->
                        <div style="margin-bottom:10px;">
                            <div style="font-weight:700;font-size:14px;">
                                Order #${order.OrderID}
                            </div>
                            <div style="font-size:12px;color:#888;">
                                ${order.Date}
                            </div>
                        </div>

                        <!-- BODY (ALL LEFT) -->
                        <div style="display:flex;flex-direction:column;gap:6px;font-size:13px;">

                            <div>Items: ${items}</div>

                            <div>Payment: ${order.Method ?? "Cash"}</div>

                            <div style="
                                border-top:1px dashed #ddd;
                                padding-top:6px;
                                margin-top:4px;
                                font-weight:700;
                                color:#c97d30;
                            ">
                                Total: ₱${parseFloat(order.TotalAmount).toFixed(2)}
                            </div>

                        </div>

                    </div>
                `;
            });
        })
        .catch(err => console.error("LOAD ORDERS ERROR:", err));
}


function updateCart() {
    let total = 0;

    document.querySelectorAll(".cart-item").forEach(item => {
        total += parseFloat(item.dataset.price || 0);
    });

    const subtotalEl = document.getElementById("subtotal");
    const taxEl = document.getElementById("tax");
    const totalEl = document.getElementById("total");

    const tax = total * 0.12;
    const grandTotal = total + tax;

    subtotalEl.innerText = "₱" + total.toFixed(2);
    taxEl.innerText = "₱" + tax.toFixed(2);
    totalEl.innerText = "₱" + grandTotal.toFixed(2);

    // 🔥 RESET CASH INPUT EVERY TIME CART UPDATES
    const cashInput = document.getElementById("cash-input");
    if (cashInput) {
        cashInput.value = "";
    }

    // reset change display too
    const changeEl = document.getElementById("change");
    if (changeEl) {
        changeEl.innerText = "₱0.00";
        changeEl.style.color = "#aaa";
    }
}


function updateChange() {
    const cashInput = document.getElementById("cash-input");
    const totalEl = document.getElementById("total");
    const changeEl = document.getElementById("change");

    if (!cashInput || !totalEl || !changeEl) return;

    const total = parseFloat(totalEl.textContent.replace(/[^\d.]/g, "")) || 0;
    const cash = parseFloat(cashInput.value) || 0;

    const change = cash - total;

    changeEl.textContent = "₱" + change.toFixed(2);

    if (change < 0) {
        changeEl.style.color = "#ff4d4d";
    } else {
        changeEl.style.color = "#4caf50";
    }
}

function canCheckout() {
    const cash = parseFloat(document.getElementById("cash-input").value) || 0;
    const total = parseFloat(document.getElementById("total").textContent.replace(/[^\d.]/g, "")) || 0;

    return cash >= total;
}