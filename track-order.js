import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("track-order-button");

    button.addEventListener("click", async () => {
        const orderNumber = document
            .getElementById("track-order-number").value.trim();

        const phone = document
            .getElementById("track-phone").value.trim();

        const result = document.getElementById("track-result");

        if (!orderNumber || !phone) {
            result.textContent = "اكتبي رقم الطلب ورقم الموبايل";
            return;
        }

        result.textContent = "جاري البحث عن الطلب...";

        const { data, error } = await supabase.rpc(
            "track_kayan_order",
            {
                p_order_number: orderNumber,
                p_phone: phone
            }
        );

        if (error) {
            console.error(error);
            result.textContent = "حصلت مشكلة أثناء البحث، حاولي تاني";
            return;
        }

        if (!data || data.length === 0) {
            result.textContent = "رقم الطلب أو الموبايل غير صحيح";
            return;
        }

        const statusNames = {
            pending: "قيد الانتظار",
            processing: "جاري التجهيز",
            completed: "مكتمل",
            cancelled: "ملغي"
        };

        result.textContent =
            "رقم الطلب: " + data[0].order_number +
            " - الحالة: " + (statusNames[data[0].status] || data[0].status);
    });
});