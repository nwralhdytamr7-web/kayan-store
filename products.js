
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("products-container");
    if (!container) return;

    const selectedCategory =
        new URLSearchParams(window.location.search).get("category");

    const heading = document.querySelector(".products h2");

    let request = supabase
        .from("products")
        .select("*")
        .eq("available", true)
        .order("created_at", { ascending: false });

    if (selectedCategory) {
        request = request.eq("category", selectedCategory);

        const { data: category } = await supabase
            .from("categories")
            .select("name")
            .eq("slug", selectedCategory)
            .maybeSingle();

        if (heading) {
            heading.textContent = category
                ? `منتجات ${category.name}`
                : "منتجات القسم";
        }
    } else {
        // استبعاد منتجات توك الشعر من الصفحة الرئيسية
        const { data: tokCategory } = await supabase
            .from("categories")
            .select("slug")
            .eq("name", "توك الشعر")
            .maybeSingle();

        if (tokCategory) {
            request = request.neq("category", tokCategory.slug);
        }
    }

    const { data: products, error } = await request;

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
        price.textContent = `${product.price} جنيه`;

        card.append(name, description, price);
        container.appendChild(card);
    });
});
