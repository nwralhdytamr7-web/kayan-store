
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("products-container");
    const counter = document.getElementById("cart-count");

    let cart = JSON.parse(localStorage.getItem("kayanCart")) || [];

    function updateCart() {
        if (counter) {
            counter.textContent = cart.length;
        }
        localStorage.setItem("kayanCart", JSON.stringify(cart));
    }

    updateCart();

    const categorySlug = "cat-572b70bb-35cc-4655-8dd0-f985c9388c8b";

    const { data: products, error } = await supabase
        .from("products")
        .select("*")
        .eq("category", categorySlug)
        .order("created_at", { ascending: false });

    if (error) {
        console.log("خطأ تحميل المنتجات:", error);
        container.textContent = "تعذر تحميل المنتجات";
        return;
    }

    container.replaceChildren();

    if (!products || products.length === 0) {
        container.textContent = "لا توجد منتجات في القسم حاليًا";
        return;
    }

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        if (product.image_url) {
            const image = document.createElement("img");
            image.src = product.image_url;
            image.alt = product.name;
            image.style.width = "100%";
            image.style.maxWidth = "220px";
            image.style.objectFit = "contain";
            card.appendChild(image);
        }

        const name = document.createElement("h3");
        name.textContent = product.name;

        const description = document.createElement("p");
        description.textContent = product.description || "";

        const price = document.createElement("p");
        price.textContent = product.price + " جنيه";

        const status = document.createElement("p");
        const available = product.available !== false;
        status.textContent = available ? "متاح ✅" : "غير متاح ❌";

        const button = document.createElement("button");
        button.textContent = "إضافة إلى السلة";
        button.disabled = !available;

        button.addEventListener("click", () => {
            cart.push({
                name: product.name,
                price: product.price,
                image: product.image_url || ""
            });

            updateCart();
            alert("تمت إضافة المنتج للسلة 🛒");
        });

        card.append(name, description, price, status, button);
        container.appendChild(card);
    });
});
