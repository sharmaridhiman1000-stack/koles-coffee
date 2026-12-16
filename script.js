

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");

    menuToggle.textContent =
        navLinks.classList.contains("active") ? "✕" : "☰";
});

// Close mobile menu after clicking a link

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";
    });
});




/* KOLE'S COFFEE — SHOPPING CART */

let cart = [];

const cartToggle = document.getElementById("cartToggle");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const closeCart = document.getElementById("closeCart");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function openCart() {
    cartDrawer.classList.add("active");
    cartOverlay.classList.add("active");
}

function hideCart() {
    cartDrawer.classList.remove("active");
    cartOverlay.classList.remove("active");
}

cartToggle.addEventListener("click", openCart);
closeCart.addEventListener("click", hideCart);
cartOverlay.addEventListener("click", hideCart);


// ADD PRODUCTS


/* ADD PRODUCTS TO CART */

document.querySelectorAll(".add-btn").forEach(button => {

    button.addEventListener("click", () => {

        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        const existingItem = cart.find(
            item => item.name === name
        );

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        renderCart();
        openCart();

        button.textContent = "ADDED ✓";

        setTimeout(() => {
            button.textContent = "ADD TO BAG +";
        }, 1000);

    });

});


/* CATEGORY FILTERS */

const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        const selectedCategory = button.dataset.filter;

        // Update active category
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        // Show matching products
        productCards.forEach(card => {

            const category = card.dataset.category;

            if (
                selectedCategory === "all" ||
                category === selectedCategory
            ) {
                card.classList.remove("hidden");
            } else {
                card.classList.add("hidden");
            }

        });

    });

});



// UPDATE CART DISPLAY

function renderCart() {

    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach(item => {

        total += item.price * item.quantity;
        count += item.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        const details = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = item.name;

        const price = document.createElement("small");
        price.textContent = `₹${item.price} each`;

        details.append(heading, price);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.addEventListener("click", () => changeQuantity(item.name, -1));

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () => changeQuantity(item.name, 1));

        controls.append(minus, quantity, plus);
        row.append(details, controls);

        cartItems.appendChild(row);

    });

    if (cart.length === 0) {
        cartItems.innerHTML =
            '<p class="empty-cart">YOUR BAG IS LOOKING EMPTY.</p>';
    }

    cartCount.textContent = count;
    cartTotal.textContent = `₹${total}`;
}


// CHANGE QUANTITY

function changeQuantity(name, amount) {

    const item = cart.find(product => product.name === name);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.name !== name);
    }

    renderCart();
}


// CLOSE WITH ESCAPE

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        hideCart();
    }

});


// DEMO CHECKOUT


/* WEBSITE CHECKOUT */

const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutSection = document.getElementById("checkoutSection");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const backToBag = document.getElementById("backToBag");

checkoutBtn.addEventListener("click", () => {

    if (cart.length === 0) {
        alert("Your bag is empty. Add some coffee first!");
        return;
    }

    checkoutItems.innerHTML = "";

    cart.forEach(item => {

        const itemRow = document.createElement("div");

        itemRow.style.display = "flex";
        itemRow.style.justifyContent = "space-between";
        itemRow.style.marginBottom = "15px";
        itemRow.style.fontFamily = "'Space Grotesk', sans-serif";

        itemRow.textContent =
            `${item.name} × ${item.quantity} — ₹${item.price * item.quantity}`;

        checkoutItems.appendChild(itemRow);

    });

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    checkoutTotal.textContent = `₹${total}`;

    hideCart();

    document.querySelector("main").style.display = "none";

    checkoutSection.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


/* BACK TO BAG */

backToBag.addEventListener("click", () => {

    checkoutSection.hidden = true;

    document.querySelector("main").style.display = "block";

    openCart();

});




// KEEP EXPLORING BUTTON

const continueShopping =
    document.getElementById("continueShopping");

continueShopping.addEventListener("click", () => {
    hideCart();

    document.getElementById("menu").scrollIntoView({
        behavior: "smooth"
    });
});




/* REAL COD ORDER PLACEMENT */

const checkoutForm = document.getElementById("checkoutForm");
const confirmationSection = document.getElementById("confirmationSection");
const confirmationOrderId = document.getElementById("confirmationOrderId");
const confirmationCustomerName = document.getElementById("confirmationCustomerName");
const confirmationPaymentMethod = document.getElementById("confirmationPaymentMethod");
const confirmationSummary = document.getElementById("confirmationSummary");
const confirmationTotal = document.getElementById("confirmationTotal");
const backHomeBtn = document.getElementById("backHomeBtn");

checkoutForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (cart.length === 0) {
        alert("Your bag is empty!");
        return;
    }

    const submitButton = checkoutForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "PLACING ORDER...";

    try {

        // GET CUSTOMER DETAILS
        const customerName =
            document.getElementById("customerName").value.trim();

        const customerPhone =
            document.getElementById("customerPhone").value.trim();

        const deliveryAddress =
            document.getElementById("customerAddress").value.trim();

        const orderNotes =
            document.getElementById("orderNotes").value.trim();

            console.log("CART DATA BEING SENT:", cart);
        // SEND ORDER TO OUR BACKEND
        const response = await fetch("http://localhost:5000/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                customerName,
                customerPhone,
                deliveryAddress,
                orderNotes,
                items: cart.map(item => ({
                    name: item.name,
                    quantity: item.quantity
                }))
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Unable to place your order."
            );
        }

        // DISPLAY SERVER-CONFIRMED ORDER DETAILS
        confirmationOrderId.textContent = result.order.orderId;
        confirmationCustomerName.textContent = customerName;
        confirmationPaymentMethod.textContent = "CASH ON DELIVERY";
        confirmationTotal.textContent = `₹${result.order.total}`;

        // DISPLAY ORDERED PRODUCTS
        confirmationSummary.innerHTML = "";

        cart.forEach(item => {

            const row = document.createElement("div");
            row.className = "confirmation-item";

            const name = document.createElement("span");
            name.textContent = `${item.name} × ${item.quantity}`;

            const price = document.createElement("strong");
            price.textContent = `₹${item.price * item.quantity}`;

            row.append(name, price);
            confirmationSummary.appendChild(row);

        });

        // SHOW CONFIRMATION PAGE
        checkoutSection.hidden = true;
        document.querySelector("main").style.display = "none";
        confirmationSection.hidden = false;

        // CLEAR CART ONLY AFTER SUCCESSFUL ORDER
        cart = [];
        renderCart();

        checkoutForm.reset();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {

        console.error("Order error:", error);

        alert(
            error.message ||
            "Something went wrong. Please try again."
        );

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "PLACE ORDER ↗";

    }

});

// BACK TO HOME
backHomeBtn.addEventListener("click", function() {

    confirmationSection.hidden = true;
    document.querySelector("main").style.display = "block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});
