
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("products-container");
    const title = document.getElementById("category-title");
    const counter = document.getElementById("cart-count");

    let cart = JSON.parse(localStorage.getItem("kayanCart")) || [];

    function updateCart() {
        if (counter) counter.textContent = cart.length;
        localStorage.setItem("kayanCart", JSON.stringify(cart));
    }

    updateCart();

    const params = new URLSearchParams(window.location.search);
    const categorySlug = params.get("slug");

    if (!categorySlug) {
        container.textContent = "القسم غير محدد";
        return;
    }

    const { data: category, error: categoryError } = await supabase
        .from("categories")
        .select("name")
        .eq("slug", categorySlug)
        .maybeSingle();

    if (categoryError || !category) {
        container.textContent = "القسم غير موجود";
        return;
    }

    title.textContent = category.name;

    const { data: products, error } = await supabase
        .from("products")
        .select("*")
        .eq("category", categorySlug)
        .order("created_at", { ascending: false });

    if (error) {
        console.log(error);
        container.textContent = "تعذر تحميل المنتجات";
        return;
    }

    container.replaceChildren();

    if (!products || products.length === 0) {
        container.textContent = "لا توجد منتجات في هذا القسم حاليًا";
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

        const available = product.available !== false;

        const status = document.createElement("p");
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
