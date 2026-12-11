
let cart = JSON.parse(localStorage.getItem("kayanCart")) || [];

function saveCart() {
    localStorage.setItem("kayanCart", JSON.stringify(cart));
}

function updateCartCount() {
    const counter = document.getElementById("cart-count");

    if (counter) {
        counter.textContent = cart.length;
    }
}

function showCartProducts() {
    const productsBox = document.getElementById("cart-products");
    const totalBox = document.getElementById("cart-total");

    if (!productsBox || !totalBox) return;

    productsBox.replaceChildren();

    let total = 0;

    if (cart.length === 0) {
        productsBox.textContent = "السلة فارغة حاليًا";
        totalBox.textContent = "0";
        return;
    }

    cart.forEach((product, index) => {
        total += Number(product.price) || 0;

        const item = document.createElement("div");
        item.className = "cart-product";

        if (product.image) {
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;
            image.style.width = "90px";
            image.style.height = "90px";
            image.style.objectFit = "contain";
            item.appendChild(image);
        }

        const name = document.createElement("p");
        name.textContent =
            product.name + " - " + product.price + " جنيه";

        const button = document.createElement("button");
        button.textContent = "حذف";

        button.addEventListener("click", function () {
            cart.splice(index, 1);
            saveCart();
            updateCartCount();
            showCartProducts();
        });

        item.append(name, button);
        productsBox.appendChild(item);
    });

    totalBox.textContent = total;
}

document.addEventListener("DOMContentLoaded", function () {
    updateCartCount();
    showCartProducts();

    const checkoutButton = document.getElementById("checkout-btn");
    const checkoutForm = document.getElementById("checkout-form");

    if (checkoutButton && checkoutForm) {
        checkoutButton.addEventListener("click", function () {
            checkoutForm.style.display = "block";
        });
    }
});
