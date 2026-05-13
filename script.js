// ====================================================
// ⚙️ CONFIGURATION — এখানে আপনার Google Apps Script URL দিন
// ====================================================
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxxPm4X-DXFwXXltbetA0SJ73NKHpuirUAISBl025mP9lzRA5gwyXh9_je9ko8htlps/exec";
// উদাহরণ: "https://script.google.com/macros/s/AKfycbxXXXXXXX/exec"

// ====================================================
// ১. ইমেজ স্লাইডার লজিক
// ====================================================
const mainImage = document.getElementById("mainImage");
const thumbnails = document.querySelectorAll("#thumbnailContainer img");
const prevBtn = document.querySelectorAll("button")[0];
const nextBtn = document.querySelectorAll("button")[1];

let currentIndex = 0;

thumbnails.forEach((thumb, index) => {
  thumb.parentElement.addEventListener("click", () => {
    updateImage(index);
  });
});

function updateImage(index) {
  if (index < 0) index = thumbnails.length - 1;
  if (index >= thumbnails.length) index = 0;

  currentIndex = index;
  if (mainImage) mainImage.src = thumbnails[currentIndex].src;

  thumbnails.forEach((img) => {
    img.parentElement.classList.remove("border-red-500", "scale-105");
    img.parentElement.classList.add("border-transparent");
  });

  thumbnails[currentIndex].parentElement.classList.add("border-red-500", "scale-105");
  thumbnails[currentIndex].parentElement.classList.remove("border-transparent");
}

if (nextBtn) nextBtn.addEventListener("click", () => updateImage(currentIndex + 1));
if (prevBtn) prevBtn.addEventListener("click", () => updateImage(currentIndex - 1));

// ====================================================
// ২. কাউন্টডাউন টাইমার লজিক
// ====================================================
let totalSeconds = 20 * 60 + 27;
const timerInterval = setInterval(() => {
  if (totalSeconds <= 0) {
    clearInterval(timerInterval);
    return;
  }
  totalSeconds--;
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (document.getElementById("hours"))
    document.getElementById("hours").innerText = hrs.toString().padStart(2, "0");
  if (document.getElementById("minutes"))
    document.getElementById("minutes").innerText = mins.toString().padStart(2, "0");
  if (document.getElementById("seconds"))
    document.getElementById("seconds").innerText = secs.toString().padStart(2, "0");
}, 1000);

// ====================================================
// ৩. প্রোডাক্ট এবং অর্ডার সামারি লজিক
// ====================================================
const UNIT_PRICE = 1850;
let deliveryCharge = 150;
let deliveryArea = "ঢাকা সিটির বাহিরে";

// ডেলিভারি এরিয়া পরিবর্তন
const areaRadios = document.querySelectorAll('input[name="area"]');
areaRadios.forEach((radio) => {
  radio.addEventListener("change", function () {
    if (this.value === "inside") {
      deliveryCharge = 80;
      deliveryArea = "ঢাকা সিটির ভিতরে";
    } else {
      deliveryCharge = 150;
      deliveryArea = "ঢাকা সিটির বাহিরে";
    }
    updateOrderSummary();
  });
});

// প্রোডাক্ট কার্ড সিলেক্ট
function selectProduct(element) {
  document.querySelectorAll(".product-card").forEach((card) => {
    card.classList.replace("border-teal-600", "border-gray-200");
    card.querySelector(".details-section").classList.add("hidden");
    const radio = card.querySelector(".radio-btn");
    if (radio) {
      radio.classList.remove("bg-teal-600", "border-teal-600");
      radio.querySelector(".dot").classList.add("hidden");
    }
  });

  element.classList.replace("border-gray-200", "border-teal-600");
  element.querySelector(".details-section").classList.remove("hidden");
  const activeRadio = element.querySelector(".radio-btn");
  if (activeRadio) {
    activeRadio.classList.add("bg-teal-600", "border-teal-600");
    activeRadio.querySelector(".dot").classList.remove("hidden");
  }

  updateOrderSummary();
}

// সাইজ ও হিজাব বাটন
function toggleOption(btn, event) {
  event.stopPropagation();
  const parent = btn.parentElement;
  parent.querySelectorAll(".select-btn").forEach((b) => b.classList.remove("active-btn"));
  btn.classList.add("active-btn");
  updateOrderSummary();
}

// পরিমাণ আপডেট
function updateQty(btn, change) {
  event.stopPropagation();
  const card = btn.closest(".product-card");
  const qtyInput = card.querySelector(".qty-input");
  const priceDisplay = card.querySelector(".price-val");

  let currentQty = parseInt(qtyInput.value);
  currentQty += change;
  if (currentQty < 1) currentQty = 1;

  qtyInput.value = currentQty;
  if (priceDisplay) priceDisplay.innerText = (currentQty * UNIT_PRICE).toLocaleString("bn-BD");

  updateOrderSummary();
}

// অর্ডার সামারি আপডেট
function updateOrderSummary() {
  const selectedCard = document.querySelector(".product-card.border-teal-600");

  const selectedItemEl = document.getElementById("selectedItemText");
  const subTotalEl = document.getElementById("subTotalDisplay");
  const deliveryEl = document.getElementById("deliveryDisplay");
  const grandTotalEl = document.getElementById("grandTotalDisplay");
  const alertBox = document.getElementById("alertBox");
  const confirmBtn = document.getElementById("confirmBtn");

  if (!selectedCard) {
    if (alertBox) alertBox.classList.remove("hidden");
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.classList.add("bg-gray-300", "text-gray-600", "cursor-not-allowed");
      confirmBtn.classList.remove("bg-teal-600", "text-white", "cursor-pointer");
    }
    return;
  }

  const productName = selectedCard.querySelector("h3").innerText;
  const qty = parseInt(selectedCard.querySelector(".qty-input").value);
  const productTotal = qty * UNIT_PRICE;

  const sizeBtn = selectedCard.querySelector(".details-section .active-btn");
  const size = sizeBtn ? sizeBtn.innerText : "N/A";

  if (selectedItemEl) {
    selectedItemEl.innerHTML = `${productName} (সাইজ: ${size}) × ${qty} <span class="text-red-500 font-bold text-xs ml-1">+ নিকাব ফ্রি 🎁</span>`;
    selectedItemEl.className = "font-medium text-gray-800";
  }

  if (subTotalEl) subTotalEl.innerText = productTotal.toLocaleString("bn-BD") + " ৳";
  if (deliveryEl) deliveryEl.innerText = deliveryCharge.toLocaleString("bn-BD") + " ৳";
  if (grandTotalEl) grandTotalEl.innerText = (productTotal + deliveryCharge).toLocaleString("bn-BD") + " ৳";

  if (alertBox) alertBox.classList.add("hidden");
  if (confirmBtn) {
    confirmBtn.disabled = false;
    confirmBtn.classList.remove("bg-gray-300", "text-gray-600", "cursor-not-allowed");
    confirmBtn.classList.add("bg-teal-600", "text-white", "cursor-pointer");
  }
}

// ====================================================
// ৪. ফর্ম ভ্যালিডেশন
// ====================================================
function validateForm() {
  let valid = true;

  const name = document.getElementById("customerName").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();

  const nameErr = document.getElementById("nameError");
  const addrErr = document.getElementById("addressError");
  const phoneErr = document.getElementById("phoneError");

  if (!name) {
    nameErr.classList.remove("hidden");
    valid = false;
  } else {
    nameErr.classList.add("hidden");
  }

  if (!address) {
    addrErr.classList.remove("hidden");
    valid = false;
  } else {
    addrErr.classList.add("hidden");
  }

  // বাংলাদেশি ফোন নম্বর চেক (01XXXXXXXXX)
  const phoneRegex = /^01[3-9]\d{8}$/;
  if (!phone || !phoneRegex.test(phone)) {
    phoneErr.classList.remove("hidden");
    valid = false;
  } else {
    phoneErr.classList.add("hidden");
  }

  return valid;
}

// ====================================================
// ৫. অর্ডার সাবমিট এবং Google Sheets এ ডেটা পাঠানো
// ====================================================
async function submitOrder() {
  // পণ্য সিলেক্ট হয়েছে কিনা চেক
  const selectedCard = document.querySelector(".product-card.border-teal-600");
  if (!selectedCard) {
    alert("দয়া করে একটি পণ্য নির্বাচন করুন।");
    return;
  }

  // ফর্ম ভ্যালিডেশন
  if (!validateForm()) {
    document.getElementById("customerName").scrollIntoView({ behavior: "smooth" });
    return;
  }

  // ডেটা সংগ্রহ
  const productName = selectedCard.querySelector("h3").innerText;
  const qty = parseInt(selectedCard.querySelector(".qty-input").value);
  const productTotal = qty * UNIT_PRICE;
  const grandTotal = productTotal + deliveryCharge;

  const sizeBtn = selectedCard.querySelector(".details-section .active-btn");
  const size = sizeBtn ? sizeBtn.innerText : "N/A";

  const now = new Date();
  const dateStr = now.toLocaleDateString("bn-BD");
  const timeStr = now.toLocaleTimeString("bn-BD");

  const orderData = {
    date: dateStr,
    time: timeStr,
    name: document.getElementById("customerName").value.trim(),
    address: document.getElementById("customerAddress").value.trim(),
    phone: document.getElementById("customerPhone").value.trim(),
    product: productName + " (নিকাব ফ্রি সহ)",
    size: size,
    quantity: qty,
    unitPrice: UNIT_PRICE,
    productTotal: productTotal,
    deliveryArea: deliveryArea,
    deliveryCharge: deliveryCharge,
    grandTotal: grandTotal,
  };

  // বাটন লোডিং স্টেটে নেওয়া
  const confirmBtn = document.getElementById("confirmBtn");
  confirmBtn.disabled = true;
  confirmBtn.innerHTML = `<span class="spinner"></span> অপেক্ষা করুন...`;

  try {
    // Google Sheets এ পাঠানো
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData),
    });

    // সাকসেস মোডাল দেখানো
    document.getElementById("successModal").classList.add("show");

    // ফর্ম রিসেট
    document.getElementById("customerName").value = "";
    document.getElementById("customerAddress").value = "";
    document.getElementById("customerPhone").value = "";
    document.querySelectorAll(".product-card").forEach((card) => {
      card.classList.replace("border-teal-600", "border-gray-200");
      card.querySelector(".details-section").classList.add("hidden");
      const radio = card.querySelector(".radio-btn");
      if (radio) {
        radio.classList.remove("bg-teal-600", "border-teal-600");
        radio.querySelector(".dot").classList.add("hidden");
      }
    });

    // অর্ডার সামারি রিসেট
    document.getElementById("selectedItemText").innerHTML = "কোনো পণ্য নির্বাচন করা হয়নি";
    document.getElementById("selectedItemText").className = "text-gray-500 italic text-sm";
    document.getElementById("subTotalDisplay").innerText = "—";
    document.getElementById("grandTotalDisplay").innerText = "—";

    confirmBtn.disabled = true;
    confirmBtn.innerHTML = "অর্ডার কনফার্ম করুন";
    confirmBtn.classList.add("bg-gray-300", "text-gray-600", "cursor-not-allowed");
    confirmBtn.classList.remove("bg-teal-600", "text-white", "cursor-pointer");
    document.getElementById("alertBox").classList.remove("hidden");

  } catch (error) {
    console.error("Error:", error);
    alert("কোনো সমস্যা হয়েছে। আবার চেষ্টা করুন অথবা সরাসরি ফোনে অর্ডার করুন।");
    confirmBtn.disabled = false;
    confirmBtn.innerHTML = "অর্ডার কনফার্ম করুন";
  }
}

// মোডাল বন্ধ করা
function closeModal() {
  document.getElementById("successModal").classList.remove("show");
}