
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("public-offers-container");

    if (!container) return;

    const { data: offers, error } = await supabase
        .from("offers")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    if (error) {
        container.textContent = "تعذر تحميل العروض حاليًا";
        console.log(error);
        return;
    }

    container.replaceChildren();

    if (!offers || offers.length === 0) {
        container.textContent = "لا توجد عروض حاليًا";
        return;
    }

    offers.forEach(offer => {
        const card = document.createElement("div");
        const name = document.createElement("h3");
        const description = document.createElement("p");
        const oldPrice = document.createElement("p");
        const newPrice = document.createElement("p");

        name.textContent = offer.name;
        description.textContent = offer.description || "";
        oldPrice.textContent = "السعر قبل الخصم: " + offer.price + " جنيه";
        newPrice.textContent = "السعر بعد الخصم: " + offer.discount_price + " جنيه";

        card.append(name, description, oldPrice, newPrice);
        container.appendChild(card);
    });
});
