
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", async () => {
    const accountLinks = document.querySelector(".account-links");
    const userAccount = document.getElementById("user-account");
    const userName = document.getElementById("user-name");
    const logoutButton = document.getElementById("logout-btn");

    const { data: { session } } = await supabase.auth.getSession();

    if (session) {
        if (accountLinks) accountLinks.style.display = "none";
        if (userAccount) userAccount.style.display = "block";

        if (userName) {
            userName.textContent =
                session.user.user_metadata?.full_name || "أهلاً بيكي في كيان";
        }
    } else {
        if (accountLinks) accountLinks.style.display = "flex";
        if (userAccount) userAccount.style.display = "none";
    }

    if (logoutButton) {
        logoutButton.addEventListener("click", async () => {
            const { error } = await supabase.auth.signOut();

            if (error) {
                alert("حصل خطأ أثناء تسجيل الخروج");
                return;
            }

            window.location.reload();
        });
    }
});
