// Load cart from localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const shippingCost = 10;
const taxRate = 0.10;

let discount = 0;
let couponApplied = false;

/* ADD TO CART (USED BY PRODUCT PAGES) */
function addToCart(id, name, price, image, qty = 1) {
    qty = parseInt(qty);

    let item = cart.find(p => p.id === id);

    if (item) {
        item.qty += qty;
    } else {
        cart.push({ id, name, price, image, qty });
    }

    saveCart();
}

/* SAVE CART */
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCartItems();
    updateCartBadge();
    updateSummary();
}

/* REMOVE ITEM */
function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    discount = 0;
    couponApplied = false; // Reset coupon on removal to be safe
    saveCart();
}

/* CHANGE QUANTITY */
function changeQty(id, qty) {
    let item = cart.find(p => p.id === id);
    if (item) {
        item.qty = parseInt(qty);
    }
    saveCart();
}

/* DISPLAY CART ITEMS */
function displayCartItems() {
    let container = document.getElementById("cartItems");
    if (!container) return;

    container.innerHTML = "";

    if (cart.length === 0) {
        container.innerHTML = "<p>Your cart is empty</p>";
        return;
    }

    cart.forEach(item => {

        const itemPrice = parseFloat(item.price).toFixed(2);

        container.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}">
                <div class="cart-item-details">
                    <h6>${item.name}</h6>
                    <p>$${itemPrice}</p>
                    <input type="number" min="1" value="${item.qty}"
                        onchange="changeQty('${item.id}', this.value)">
                </div>
                <button class="remove-btn" onclick="removeItem('${item.id}')">Remove</button>
            </div>
        `;
    });
}

/* UPDATE BADGE */
function updateCartBadge() {
    let badge = document.getElementById("cart-badge");
    if (!badge) return;

    let total = 0;
    cart.forEach(item => total += item.qty);
    badge.innerText = total;
}

/* UPDATE SUMMARY */
function updateSummary() {
    let subtotal = 0;
    // Calculate initial subtotal
    cart.forEach(item => subtotal += parseFloat(item.price) * item.qty);

    // Apply discount
    let finalSubtotal = subtotal - discount;

    let shipping = cart.length ? shippingCost : 0;
    let tax = cart.length ? finalSubtotal * taxRate : 0;
    let total = finalSubtotal + shipping + tax;

    document.getElementById("subtotal").innerText = finalSubtotal.toFixed(2);
    document.getElementById("shipping").innerText = shipping.toFixed(2);
    document.getElementById("tax").innerText = tax.toFixed(2);
    document.getElementById("total").innerText = total.toFixed(2);
}

/* COUPON */
document.addEventListener("DOMContentLoaded", function () {

    // These functions ensure the cart state is reflected on page load for cart.html
    displayCartItems();
    updateCartBadge();
    updateSummary();

    let btn = document.getElementById("applyCoupon");
    if (!btn) return;

    btn.addEventListener("click", function () {
        let code = document.getElementById("couponCode").value.toUpperCase().trim();
        let msg = document.getElementById("couponMessage");

        if (code === "SAVE10" && !couponApplied) {
            // Calculate 10% discount on the *current* subtotal
            discount = cart.reduce((sum, i) => sum + parseFloat(i.price) * i.qty, 0) * 0.1;
            couponApplied = true;
            updateSummary();
            msg.innerText = "Coupon applied! 10% off";
            msg.style.color = "green";
        } else if (couponApplied) {
            msg.innerText = "Coupon already applied.";
            msg.style.color = "orange";
        }
        else {
            discount = 0; // Reset discount if invalid
            updateSummary(); // Recalculate summary without discount
            msg.innerText = "Invalid coupon code.";
            msg.style.color = "red";
        }
    });
});