
import { supabase } from "./supabase.js";

document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);

    const adminId = "fa2e8603-27b5-4161-bf88-f42712461965";

    const emailInput = $("admin-email");
    const passwordInput = $("admin-password");
    const loginButton = $("login-btn");
    const logoutButton = $("logout-btn");
    const refreshButton = $("refresh-orders-btn");
    const message = $("login-message");
    const ordersSection = $("orders-section");
    const ordersList = $("orders-list");

    const productName = $("product-name");
    const productDescription = $("product-description");
    const productPrice = $("product-price");
    const productImage = $("product-image");
    const productCategory = $("product-category");
    const productSubcategory = $("product-subcategory");
    const addProductButton = $("add-product-btn");
    const productsList = $("products-list");

    const categoryNameInput = $("category-name");
    const categoryEmojiInput = $("category-emoji");
    const addCategoryButton = $("add-category-btn");
    const categoriesList = $("categories-list");

    const seasons = {
        ramadan: "رمضان كريم 🌙",
        "new-year": "رأس السنة 🎄",
        valentines: "الڤلانتين ❤️",
        "mothers-day": "عيد الأم 🌷"
    };
  
    // تحميل الطلبات
    async function loadOrders() {
        refreshButton.disabled = true;
        ordersList.textContent = "جاري تحميل الطلبات...";

        const { data: orders, error } = await supabase
            .from("orders")
            .select("*")
            .order("created_at", { ascending: false });

        refreshButton.disabled = false;

        if (error) {
            console.log(error);
            ordersList.textContent = "تعذر تحميل الطلبات";
            return;
        }

        ordersList.replaceChildren();

        if (!orders || orders.length === 0) {
            ordersList.textContent = "لا توجد طلبات حتى الآن";
            return;
        }

        const statuses = {
            pending: "قيد الانتظار",
            processing: "جاري التجهيز",
            completed: "تم التسليم",
            cancelled: "ملغي"
        };

        orders.forEach(order => {
            const item = document.createElement("div");
            const details = document.createElement("p");
            const statusSelect = document.createElement("select");
            const updateButton = document.createElement("button");

            item.style.border = "1px solid #ddd";
            item.style.padding = "12px";
            item.style.marginBottom = "12px";

            function updateDetails() {
                details.textContent =
                    `رقم الطلب: ${order.order_number || "—"} | العميل: ${order.customer_name} | الهاتف: ${order.customer_phone} | الإجمالي: ${order.total} | الحالة: ${statuses[order.status] || order.status}`;
            }

            updateDetails();

            Object.entries(statuses).forEach(([value, label]) => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = label;
                option.selected = value === order.status;
                statusSelect.appendChild(option);
            });

            updateButton.textContent = "حفظ الحالة";

            updateButton.addEventListener("click", async () => {
                updateButton.disabled = true;

                const { error } = await supabase
                    .from("orders")
                    .update({ status: statusSelect.value })
                    .eq("id", order.id);

                updateButton.disabled = false;

                if (error) {
                    alert("تعذر تحديث الحالة");
                    console.log(error);
                    return;
                }

                order.status = statusSelect.value;
                updateDetails();
                alert("تم تحديث حالة الطلب");
            });

            item.append(details, statusSelect, updateButton);
            ordersList.appendChild(item);
        });
    }

    // تحميل المنتجات
    async function loadProducts() {
        productsList.textContent = "جاري تحميل المنتجات...";

        const { data: products, error } = await supabase
            .from("products")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            console.log(error);
            productsList.textContent = "تعذر تحميل المنتجات";
            return;
        }

        productsList.replaceChildren();

        if (!products || products.length === 0) {
            productsList.textContent = "لا توجد منتجات حتى الآن";
            return;
        }

        products.forEach(product => {
            const item = document.createElement("div");
            const details = document.createElement("p");

            const seasonText = product.subcategory
                ? seasons[product.subcategory] || product.subcategory
                : "";

            details.textContent =
                `المنتج: ${product.name} | السعر: ${product.price} جنيه | القسم: ${product.category}` +
                (seasonText ? ` | المناسبة: ${seasonText}` : "") +
                ` | الحالة: ${product.available === false ? "غير متاح" : "متاح"}`;

            const editButton = document.createElement("button");
            editButton.textContent = "تعديل";

            editButton.addEventListener("click", async () => {
                const name = prompt("اسم المنتج:", product.name);
                if (name === null || !name.trim()) return;

                const price = prompt("السعر:", product.price);
                if (price === null || !Number.isFinite(Number(price)) || Number(price) <= 0) return;

                const description = prompt("وصف المنتج:", product.description || "");
                if (description === null) return;

                const category = prompt("رمز القسم:", product.category);
                if (category === null || !category.trim()) return;

                let subcategory = null;

                if (category.trim() === "seasons") {
                    const chosen = prompt(
                        "رمز المناسبة: ramadan أو new-year أو valentines أو mothers-day",
                        product.subcategory || "ramadan"
                    );

                    if (chosen === null) return;

                    if (!Object.hasOwn(seasons, chosen.trim())) {
                        alert("رمز المناسبة غير صحيح");
                        return;
                    }

                    subcategory = chosen.trim();
                }

                const { error } = await supabase
                    .from("products")
                    .update({
                        name: name.trim(),
                        price: Number(price),
                        description: description.trim(),
                        category: category.trim(),
                        subcategory
                    })
                    .eq("id", product.id);

                if (error) {
                    alert("تعذر تعديل المنتج: " + error.message);
                    console.log(error);
                    return;
                }

                alert("تم تعديل المنتج بنجاح");
                await loadProducts();
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "حذف";

            deleteButton.addEventListener("click", async () => {
                if (!confirm("متأكدة إنك عايزة تحذفي المنتج؟")) return;

                const { error } = await supabase
                    .from("products")
                    .delete()
                    .eq("id", product.id);

                if (error) {
                    alert("تعذر حذف المنتج");
                    console.log(error);
                    return;
                }

                alert("تم حذف المنتج");
                await loadProducts();
            });

            const availabilityButton = document.createElement("button");
            availabilityButton.textContent =
                product.available === false ? "إتاحة المنتج" : "إيقاف المنتج";

            availabilityButton.addEventListener("click", async () => {
                const { error } = await supabase
                    .from("products")
                    .update({ available: product.available === false })
                    .eq("id", product.id);

                if (error) {
                    alert("تعذر تغيير حالة المنتج");
                    console.log(error);
                    return;
                }

                await loadProducts();
            });

            item.append(details, editButton, deleteButton, availabilityButton);
            productsList.appendChild(item);
        });
    }

    // تحميل الأقسام
    async function loadCategories() {
        const { data: categories, error } = await supabase
            .from("categories")
            .select("*")
            .eq("is_active", true)
            .order("created_at", { ascending: true });

        if (error) {
            categoriesList.textContent = "تعذر تحميل الأقسام";
            console.log(error);
            return;
        }

        categoriesList.replaceChildren();
        productCategory.replaceChildren();
        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "اختاري القسم";
        productCategory.appendChild(defaultOption);

        (categories || []).forEach(category => {
            const option = document.createElement("option");
            option.value = category.slug;
            console.log("القسم:", category.name, "slug:", category.slug);
            option.textContent = `${category.emoji || "🌸"} ${category.name}`;
            productCategory.appendChild(option);

            const item = document.createElement("div");
            const name = document.createElement("span");
            const hideButton = document.createElement("button");

            name.textContent = `${category.emoji || "🌸"} ${category.name}`;
            hideButton.textContent = "إخفاء القسم";

            hideButton.addEventListener("click", async () => {
                const { error } = await supabase
                    .from("categories")
                    .update({ is_active: false })
                    .eq("id", category.id);

                if (error) {
                    alert("تعذر إخفاء القسم");
                    console.log(error);
                    return;
                }

                await loadCategories();
            });

            item.append(name, hideButton);
            categoriesList.appendChild(item);
        });
    }
// إضافة منتج
addProductButton.addEventListener("click", async () => {
    const name = productName.value.trim();
    const description = productDescription.value.trim();
    const price = Number(productPrice.value);
    const category = productCategory.value;

    if (!name || !productPrice.value || price <= 0 || !category) {
        alert("اكتبي اسم المنتج والسعر واختاري القسم");
        return;
    }

    const file = productImage.files[0];
    let imageUrl = null;

    if (file) {
        const fileName = `${Date.now()}-${file.name}`;

        const { data: uploadData, error: uploadError } = await supabase
            .storage
            .from("product-images")
            .upload(fileName, file);

        if (uploadError) {
            alert("فشل رفع الصورة: " + uploadError.message);
            return;
        }

        const { data: publicData } = supabase
            .storage
            .from("product-images")
            .getPublicUrl(uploadData.path);

        imageUrl = publicData.publicUrl;
    }

    addProductButton.disabled = true;

    const { error } = await supabase
        .from("products")
        .insert({
            name,
            description,
            price,
            category,
            image_url: imageUrl,
            available: $("product-available").value === "true"
        });

    addProductButton.disabled = false;

    if (error) {
        console.log(error);
        alert("حصل خطأ أثناء إضافة المنتج: " + error.message);
        return;
    }

    alert("تمت إضافة المنتج بنجاح 🌸");

    await loadProducts();

    productName.value = "";
    productDescription.value = "";
    productPrice.value = "";
    productCategory.value = "";
    productImage.value = "";
});
    // إضافة قسم
    addCategoryButton.addEventListener("click", async () => {
        const name = categoryNameInput.value.trim();
        const emoji = categoryEmojiInput.value.trim() || "🌸";

        if (!name) {
            alert("اكتبي اسم القسم");
            return;
        }

        const slug = "cat-" + crypto.randomUUID();

        const { error } = await supabase
            .from("categories")
            .insert({ name, slug, emoji });

        if (error) {
            console.log(error);
            alert("تعذرت إضافة القسم: " + error.message);
            return;
        }

        categoryNameInput.value = "";
        categoryEmojiInput.value = "";

        alert("تمت إضافة القسم بنجاح");
        await loadCategories();
    });

    // تسجيل الدخول
    loginButton.addEventListener("click", async () => {
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {
            message.textContent = "اكتبي الإيميل وكلمة المرور";
            return;
        }

        loginButton.disabled = true;
        message.textContent = "جاري تسجيل الدخول...";

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        loginButton.disabled = false;

        if (error) {
            console.log(error);
            message.textContent = "بيانات الدخول غير صحيحة أو حدث خطأ";
            return;
        }

        if (data.user.id !== adminId) {
            await supabase.auth.signOut();
            message.textContent = "غير مسموح بالدخول";
            return;
        }

        message.textContent = "تم تسجيل الدخول بنجاح";
        ordersSection.style.display = "block";

        await loadOrders();
        await loadCategories();
        await loadProducts();
    });

    refreshButton.addEventListener("click", loadOrders);

    // تسجيل الخروج
    logoutButton.addEventListener("click", async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            message.textContent = "تعذر تسجيل الخروج";
            console.log(error);
            return;
        }

        ordersSection.style.display = "none";
        ordersList.replaceChildren();
        emailInput.value = "";
        passwordInput.value = "";
        message.textContent = "تم تسجيل الخروج بنجاح";
    });
});
