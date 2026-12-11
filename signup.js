
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("signup-btn");
    const message = document.getElementById("signup-message");

    button.addEventListener("click", async () => {
        const name = document.getElementById("signup-name").value.trim();
        const email = document.getElementById("signup-email").value.trim();
        const password = document.getElementById("signup-password").value;

        if (!name || !email || !password) {
            message.textContent = "من فضلك املئي جميع البيانات";
            return;
        }

        if (password.length < 6) {
            message.textContent = "كلمة المرور لازم تكون 6 أحرف على الأقل";
            return;
        }

        button.disabled = true;
        button.textContent = "جاري إنشاء الحساب...";

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: name
                    }
                }
            });

            if (error) throw error;

            if (data.session) {
                message.textContent = "تم إنشاء حسابك بنجاح 🌸";
                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1500);
            } else {
                message.textContent =
                    "تم إنشاء الحساب. راجعي بريدك الإلكتروني لتأكيد التسجيل.";
            }

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
            button.textContent = "إنشاء الحساب";
        }
    });
});
