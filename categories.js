
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("category-container");

    if (!container) return;

    const { data: categories, error } = await supabase
        .from("categories")
        .select("id, name, emoji, slug")
        .eq("is_active", true)
        .order("created_at", { ascending: true });

    if (error) {
        console.log(error);
        container.textContent = "تعذر تحميل الأقسام";
        return;
    }

    container.replaceChildren();

    categories.forEach(category => {
        const card = document.createElement("a");
        card.className = "category-card";

        if (category.name.includes("توك")) {
            card.href = "tok.html";
        } else {
            card.href = "category.html?slug=" + encodeURIComponent(category.slug);
        }

        const title = document.createElement("h3");
        title.textContent = `${category.name} ${category.emoji || "🌸"}`;

        card.appendChild(title);
        container.appendChild(card);
    });
});
