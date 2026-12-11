
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    const sendButton = document.getElementById("send-order");

    if (!sendButton) return;

    sendButton.addEventListener("click", async () => {
        const name = document.getElementById("customer-name").value.trim();
        const phone = document.getElementById("customer-phone").value.trim();
        const address = document.getElementById("customer-address").value.trim();
        const delivery = document.getElementById("delivery-method").value;

        const cart = JSON.parse(localStorage.getItem("kayanCart")) || [];

        if (!name || !phone || !address) {
            alert("من فضلك املئي جميع البيانات");
            return;
        }

        if (cart.length === 0) {
            alert("السلة فارغة");
            return;
        }

        const total = cart.reduce(
            (sum, product) => sum + Number(product.price || 0),
            0
        );

        const orderNumber =
            "KAY-" + crypto.randomUUID().slice(0, 8).toUpperCase();

        const items = cart.map(product => ({
            name: product.name,
            price: Number(product.price),
            image: product.image || ""
        }));

        const message =
            "طلب جديد من KAYAN STORE\n" +
            "رقم الطلب: " + orderNumber + "\n" +
            "الاسم: " + name + "\n" +
            "رقم التواصل: " + phone + "\n" +
            "العنوان: " + address + "\n" +
            "طريقة الاستلام: " + delivery + "\n" +
            "المنتجات:\n" +
            items.map(item =>
                item.name + " - " + item.price + " جنيه"
            ).join("\n") +
            "\nالإجمالي: " + total + " جنيه";

        sendButton.disabled = true;
        sendButton.textContent = "جاري تسجيل الطلب...";

        try {
            const { error } = await supabase
                .from("orders")
                .insert({
                    customer_name: name,
                    customer_phone: phone,
                    address,
                    total,
                    delivery_method: delivery,
                    status: "pending",
                    order_number: orderNumber,
                    items
                });

            if (error) throw error;

            const whatsappURL =
                "https://wa.me/201117281710?text=" +
                encodeURIComponent(message);

            localStorage.removeItem("kayanCart");

            alert("تم استلام طلبك بنجاح 🌸 رقم طلبك: " + orderNumber);

            window.location.href = whatsappURL;

        } catch (error) {
            console.error(error);
            alert("تعذر تسجيل الطلب: " + error.message);
        } finally {
            sendButton.disabled = false;
            sendButton.textContent = "إرسال الطلب";
        }
    });
});
