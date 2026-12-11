
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("login-btn");
    const message = document.getElementById("login-message");

    button.addEventListener("click", async () => {
        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;

        if (!email || !password) {
            message.textContent = "من فضلك اكتبي الإيميل وكلمة المرور";
            return;
        }

        button.disabled = true;
        button.textContent = "جاري تسجيل الدخول...";

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            message.textContent = "تم تسجيل الدخول بنجاح 🌸";

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);

        } catch (error) {
            message.textContent = "بيانات الدخول غير صحيحة أو الحساب غير مؤكد";
            console.error(error);
        } finally {
            button.disabled = false;
            button.textContent = "دخول";
        }
    });
});
