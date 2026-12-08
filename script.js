/* ==========================================================================
   КОНФИГУРАЦИЯ ТОВАРА
   ========================================================================== */

const PRODUCT_CONFIG = {
  basePrice: 200000,
  options: {
    "third-entrance": { name: "Третий вход", price: 15000 },
    "led-light": { name: "Светодиодная подсветка", price: 8000 },
    "warm-tent": { name: "Утеплённый тент", price: 20000 },
  },
};

document.addEventListener("DOMContentLoaded", () => {
  /* ========================================================================
     1. ГАЛЕРЕЯ И ЛАЙТБОКС
     ======================================================================== */

  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = lightbox.querySelector(".lightbox-close");
  const lightboxPrev = lightbox.querySelector(".lightbox-prev");
  const lightboxNext = lightbox.querySelector(".lightbox-next");

  let currentIndex = 0;

  function getFullSrc(item) {
    return item.dataset.full || item.querySelector("img").src;
  }

  function openLightbox(index) {
    currentIndex = index;
    const item = galleryItems[index];
    const img = item.querySelector("img");
    lightboxImg.src = getFullSrc(item);
    lightboxImg.alt = img.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % galleryItems.length;
    openLightbox(currentIndex);
  }

  function showPrev() {
    currentIndex =
      (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    openLightbox(currentIndex);
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index));
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxNext.addEventListener("click", showNext);
  lightboxPrev.addEventListener("click", showPrev);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") showNext();
    if (e.key === "ArrowLeft") showPrev();
  });

  /* ========================================================================
     2. КАЛЬКУЛЯТОР ОПЦИЙ
     ======================================================================== */

  const optionCheckboxes = document.querySelectorAll('input[name="option"]');
  const totalPriceEl = document.getElementById("total-price");
  const priceNoteEl = document.getElementById("price-note");

  function formatPrice(num) {
    return num.toLocaleString("ru-RU") + " ₽";
  }

  function getSelectedConfiguration() {
    let total = PRODUCT_CONFIG.basePrice;
    const selectedList = [];

    optionCheckboxes.forEach((cb) => {
      if (!cb.checked) return;
      const opt = PRODUCT_CONFIG.options[cb.value];
      if (!opt) return;
      total += opt.price;
      selectedList.push(opt);
    });

    return { total, selectedList };
  }

  function updateCalculator() {
    const { total, selectedList } = getSelectedConfiguration();
    totalPriceEl.textContent = formatPrice(total);
    priceNoteEl.textContent = selectedList.length
      ? `(включая ${selectedList.length} опц.)`
      : "(Опции отдельно)";
  }

  optionCheckboxes.forEach((cb) => {
    cb.addEventListener("change", updateCalculator);
  });

  updateCalculator();

  /* ========================================================================
     3. МОДАЛЬНОЕ ОКНО
     ======================================================================== */

  const openModalBtn = document.getElementById("scroll-to-order");
  const orderModal = document.getElementById("orderModal");
  const closeModalBtn = orderModal.querySelector(".modal-close");
  const summaryOptionsEl = document.getElementById("summary-options");
  const summaryTotalEl = document.getElementById("summary-total");

  function openOrderModal() {
    const { total, selectedList } = getSelectedConfiguration();
    summaryOptionsEl.textContent = selectedList.length
      ? selectedList.map((o) => o.name).join(", ")
      : "Нет";
    summaryTotalEl.textContent = formatPrice(total);
    orderModal.classList.add("open");
    orderModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeOrderModal() {
    orderModal.classList.remove("open");
    orderModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  openModalBtn.addEventListener("click", openOrderModal);
  closeModalBtn.addEventListener("click", closeOrderModal);

  orderModal.addEventListener("click", (e) => {
    if (e.target === orderModal) closeOrderModal();
  });

  document.addEventListener("keydown", (e) => {
    if (orderModal.classList.contains("open") && e.key === "Escape") {
      closeOrderModal();
    }
  });

  /* ========================================================================
     4. ВАЛИДАЦИЯ ФОРМЫ
     ======================================================================== */

  const orderForm = document.getElementById("orderForm");
  const nameInput = document.getElementById("name");
  const phoneInput = document.getElementById("phone");
  const cityInput = document.getElementById("city");
  const consentCheckbox = document.getElementById("consent");
  const honeypotInput = orderForm.querySelector('input[name="website"]');
  const formStatusEl = document.getElementById("formStatus");

  const errorEls = {
    name: document.getElementById("error-name"),
    phone: document.getElementById("error-phone"),
    city: document.getElementById("error-city"),
    consent: document.getElementById("error-consent"),
  };

  function setFieldError(field, message) {
    const input =
      field === "consent" ? consentCheckbox : document.getElementById(field);
    const group = input.closest(".form-group");
    if (group) group.classList.toggle("is-invalid", Boolean(message));
    if (errorEls[field]) errorEls[field].textContent = message || "";
  }

  function clearErrors() {
    ["name", "phone", "city", "consent"].forEach((f) => setFieldError(f, ""));
  }

  phoneInput.addEventListener("input", () => {
    const raw = phoneInput.value;
    const cursorAtEnd = phoneInput.selectionStart === raw.length;
    let digits = raw.replace(/\D/g, "");

    if (digits.length === 0) {
      phoneInput.value = /^\+/.test(raw) ? "+7 (" : "";
      setFieldError("phone", "");
      return;
    }

    const startsWithPlus = /^\+/.test(raw);
    const isRussian = startsWithPlus || digits[0] === "7" || digits[0] === "8";

    if (!isRussian) {
      phoneInput.value = digits;
      setFieldError("phone", "");
      return;
    }

    if (digits[0] === "8") digits = "7" + digits.slice(1);
    if (digits[0] !== "7") digits = "7" + digits;
    digits = digits.slice(0, 11);

    let out = "+7";
    if (digits.length > 1) out += " (" + digits.slice(1, 4);
    if (digits.length >= 5) out += ") " + digits.slice(4, 7);
    if (digits.length >= 8) out += "-" + digits.slice(7, 9);
    if (digits.length >= 10) out += "-" + digits.slice(9, 11);

    phoneInput.value = out;
    if (cursorAtEnd) phoneInput.setSelectionRange(out.length, out.length);
    setFieldError("phone", "");
  });

  phoneInput.addEventListener("blur", () => {
    if (phoneInput.value === "+7 (" || phoneInput.value === "+7") {
      phoneInput.value = "";
    }
  });

  function validatePhone(value) {
    return /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(value);
  }

  function validateForm() {
    clearErrors();
    let valid = true;

    if (nameInput.value.trim().length < 2) {
      setFieldError("name", "Введите имя (минимум 2 символа)");
      valid = false;
    }

    if (!validatePhone(phoneInput.value.trim())) {
      setFieldError("phone", "Введите корректный номер телефона");
      valid = false;
    }

    if (cityInput.value.trim().length < 2) {
      setFieldError("city", "Введите город");
      valid = false;
    }

    if (!consentCheckbox.checked) {
      setFieldError(
        "consent",
        "Необходимо согласие на обработку персональных данных",
      );
      valid = false;
    }

    return valid;
  }

  [nameInput, cityInput].forEach((input) => {
    input.addEventListener("input", () => setFieldError(input.id, ""));
  });

  consentCheckbox.addEventListener("change", () => {
    if (consentCheckbox.checked) setFieldError("consent", "");
  });

  /* ========================================================================
     5. ОТПРАВКА ФОРМЫ
     ======================================================================== */

  orderForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    formStatusEl.textContent = "";
    formStatusEl.className = "form-status";

    if (honeypotInput.value.trim() !== "") return;
    if (!validateForm()) return;

    const submitBtn = orderForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Отправка...";

    const { total, selectedList } = getSelectedConfiguration();
    const payload = {
      product: "Ястреб-PRO",
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      city: cityInput.value.trim(),
      comment: document.getElementById("comment").value.trim(),
      options: selectedList.map((o) => o.name),
      totalPrice: formatPrice(total),
    };

    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      console.log("Заявка сформирована:", payload);

      formStatusEl.textContent =
        "Заявка успешно отправлена! Менеджер свяжется с вами.";
      formStatusEl.classList.add("form-status--success");

      orderForm.reset();
      updateCalculator();
      clearErrors();

      setTimeout(() => {
        closeOrderModal();
        formStatusEl.textContent = "";
        formStatusEl.className = "form-status";
      }, 2000);
    } catch (err) {
      formStatusEl.textContent = "Ошибка при отправке. Попробуйте позже.";
      formStatusEl.classList.add("form-status--error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });

  /* ========================================================================
     6. КНОПКА «НАВЕРХ»
     ======================================================================== */

  const scrollTopBtn = document.getElementById("scrollTopBtn");

  window.addEventListener("scroll", () => {
    scrollTopBtn.classList.toggle("show", window.scrollY > 400);
  });

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ========================================================================
     7. БУРГЕР-МЕНЮ
     ======================================================================== */

  const menuBtn = document.querySelector(".menu-btn");
  const mobileMenu = document.getElementById("mobileMenu");

  menuBtn.addEventListener("click", () => {
    const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!isOpen));
    mobileMenu.classList.toggle("open", !isOpen);
    mobileMenu.setAttribute("aria-hidden", String(isOpen));
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuBtn.setAttribute("aria-expanded", "false");
      mobileMenu.classList.remove("open");
      mobileMenu.setAttribute("aria-hidden", "true");
    });
  });
});
