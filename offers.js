
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    const nameInput = document.getElementById("offer-name");
    const descriptionInput = document.getElementById("offer-description");
    const priceInput = document.getElementById("offer-price");
    const discountInput = document.getElementById("offer-discount-price");
    const categoryInput = document.getElementById("offer-category");
    const addButton = document.getElementById("add-offer-btn");
    const offersList = document.getElementById("offers-list");

    async function loadOffers() {
        const { data, error } = await supabase
            .from("offers")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            offersList.textContent = "تعذر تحميل العروض";
            console.log(error);
            return;
        }

        offersList.replaceChildren();

        data.forEach(offer => {
            const card = document.createElement("div");
            const title = document.createElement("h3");
            const details = document.createElement("p");
            const status = document.createElement("p");
            const toggle = document.createElement("button");
            const remove = document.createElement("button");

            title.textContent = offer.name;
            details.textContent =
                `السعر: ${offer.price} جنيه - بعد الخصم: ${offer.discount_price} جنيه`;

            status.textContent = offer.is_active ? "العرض نشط" : "العرض متوقف";

            toggle.textContent = offer.is_active ? "إيقاف العرض" : "تفعيل العرض";
            toggle.onclick = async () => {
                const { error } = await supabase
                    .from("offers")
                    .update({ is_active: !offer.is_active })
                    .eq("id", offer.id);

                if (error) {
                    alert("حصل خطأ في تحديث العرض");
                    return;
                }

                loadOffers();
            };
const edit = document.createElement("button");
edit.textContent = "تعديل العرض";

edit.onclick = async () => {
    const name = prompt("اسم العرض الجديد:", offer.name);
    if (name === null || !name.trim()) return;

    const price = prompt("السعر الأصلي:", offer.price);
    if (price === null) return;

    const discount = prompt("السعر بعد الخصم:", offer.discount_price);
    if (discount === null) return;

    const { error } = await supabase
        .from("offers")
        .update({
            name: name.trim(),
            price: Number(price),
            discount_price: Number(discount)
        })
        .eq("id", offer.id);

    if (error) {
        alert("حصل خطأ في تعديل العرض: " + error.message);
        return;
    }

    alert("تم تعديل العرض بنجاح");
    loadOffers();
};
            remove.textContent = "حذف العرض";
            remove.onclick = async () => {
                if (!confirm("متأكدة إنك عايزة تحذفي العرض؟")) return;

                const { error } = await supabase
                    .from("offers")
                    .delete()
                    .eq("id", offer.id);

                if (error) {
                    alert("حصل خطأ في حذف العرض");
                    return;
                }

                loadOffers();
            };

            card.append(title, details, status, edit, toggle, remove);
            offersList.appendChild(card);
        });
    }

    addButton.addEventListener("click", async () => {
        const name = nameInput.value.trim();
        const description = descriptionInput.value.trim();
        const price = Number(priceInput.value);
        const discountPrice = Number(discountInput.value);
        const category = categoryInput.value;

        if (!name || !priceInput.value || !discountInput.value || !category) {
            alert("كمّلي بيانات العرض");
            return;
        }

        if (price <= 0 || discountPrice < 0 || discountPrice >= price) {
            alert("راجعي السعر والسعر بعد الخصم");
            return;
        }

        const { error } = await supabase
            .from("offers")
            .insert([{
                name,
                description,
                price,
                discount_price: discountPrice,
                category,
                is_active: true
            }]);

        if (error) {
           alert("خطأ: " + error.message);
console.log(error);
            console.log(error);
            return;
        }

        nameInput.value = "";
        descriptionInput.value = "";
        priceInput.value = "";
        discountInput.value = "";
        categoryInput.value = "";

        alert("تمت إضافة العرض بنجاح");
        loadOffers();
    });

    loadOffers();
});
