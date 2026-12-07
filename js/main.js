
// ========================================
// AUTOPARTS — ОСНОВНАЯ ЛОГИКА
// ========================================


// Получение элементов страницы

const themeToggle = document.getElementById("theme-toggle");
const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");
const featuredProducts = document.getElementById("featured-products");
const cartCount = document.getElementById("cart-count");


// ========================================
// ПЕРЕКЛЮЧЕНИЕ ТЕМЫ
// ========================================

function applyTheme(theme) {
    document.body.classList.toggle(
        "light-theme",
        theme === "light"
    );

    if (themeToggle) {
        themeToggle.textContent =
            theme === "light" ? "☾" : "☀";
    }
}

const savedTheme = localStorage.getItem("autoparts-theme") || "dark";

applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const isLight =
            document.body.classList.contains("light-theme");

        const newTheme = isLight ? "dark" : "light";

        localStorage.setItem("autoparts-theme", newTheme);

        applyTheme(newTheme);
    });
}


// ========================================
// МОБИЛЬНАЯ НАВИГАЦИЯ
// ========================================

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        navigation.classList.toggle("active");
    });
}


// ========================================
// КОРЗИНА
// ========================================

function getCart() {
    return JSON.parse(localStorage.getItem("autoparts-cart")) || [];
}

function saveCart(cart) {
    localStorage.setItem(
        "autoparts-cart",
        JSON.stringify(cart)
    );

    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();

    const total = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    if (cartCount) {
        cartCount.textContent = total;
    }
}

// Добавление товара в корзину

function addToCart(productId) {
    const cart = getCart();

    const existingItem = cart.find(
        item => item.id === productId
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveCart(cart);

    showToast("Товар добавлен в корзину");
}

// Отображение уведомления

function showToast(message) {
    let toast = document.querySelector(".toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";

        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");

        document.body.appendChild(toast);
    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ========================================
// ОТОБРАЖЕНИЕ ТОВАРОВ
// ========================================

function renderFeaturedProducts() {
    if (!featuredProducts || typeof PRODUCTS === "undefined") {
        return;
    }

    featuredProducts.innerHTML = PRODUCTS.map(product => `
        <article
            class="product-card clickable-product-card"
            data-product-id="${product.id}"
            tabindex="0"
            role="link"
            aria-label="Открыть товар: ${product.name}"
        >

            <div class="product-image">
                <img
                    src="${product.image || ""}"
                    alt="${product.name}"
                    loading="lazy"
                    onerror="this.hidden = true; this.nextElementSibling.hidden = false;"
                >

                <span hidden>${product.icon || ""}</span>
            </div>

            <div class="product-info">

                <span class="product-category">
                    ${product.category}
                </span>

                <h3>${product.name}</h3>

                <p class="product-description">
                    ${product.description}
                </p>

                <div class="product-price">
                    ${product.price.toLocaleString("ru-RU")} ₽
                </div>

                <button
                    class="btn btn-primary add-to-cart"
                    data-id="${product.id}">
                    В корзину
                </button>

            </div>

        </article>
    `).join("");

    // Переход на страницу товара при нажатии на карточку

    featuredProducts.querySelectorAll(".clickable-product-card")
        .forEach(card => {

            card.addEventListener("click", event => {

                // Не переходим на страницу товара,
                // если пользователь нажал кнопку корзины

                if (event.target.closest(".add-to-cart")) {
                    return;
                }

                const productId = card.dataset.productId;

                window.location.href =
                    `product.html?id=${encodeURIComponent(productId)}`;
            });

            // Поддержка клавиатуры

            card.addEventListener("keydown", event => {

                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();

                    const productId = card.dataset.productId;

                    window.location.href =
                        `product.html?id=${encodeURIComponent(productId)}`;
                }
            });
        });

    // Обработчики кнопок добавления в корзину

    featuredProducts.querySelectorAll(".add-to-cart")
        .forEach(button => {

            button.addEventListener("click", event => {
                event.stopPropagation();

                addToCart(Number(button.dataset.id));
            });
        });
}


// ========================================
// ПОИСК ТОВАРОВ
// ========================================

const searchForm = document.getElementById("search-form");

if (searchForm) {
    searchForm.addEventListener("submit", event => {
        event.preventDefault();

        const searchInput =
            document.getElementById("search-input");

        const query = searchInput.value.trim();

        if (query) {
            window.location.href =
                `catalog.html?search=${encodeURIComponent(query)}`;
        }
    });
}


// ========================================
// ИНИЦИАЛИЗАЦИЯ
// ========================================

renderFeaturedProducts();
updateCartCount();
