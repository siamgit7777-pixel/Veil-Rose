// ============================================================
// 📋 VEIL ROSE — Google Apps Script
// Google Sheets এ অর্ডার ডেটা সেভ করার জন্য
// ============================================================
//
// 📌 সেটআপ করার নিয়ম:
// 1. Google Sheets খুলুন (নতুন বা পুরনো যেকোনো)
// 2. Extensions > Apps Script এ যান
// 3. এই পুরো কোডটি পেস্ট করুন (পুরনো কোড মুছে দিন)
// 4. উপরের SHEET_NAME এ আপনার শিটের নাম দিন (ডিফল্ট: "Orders")
// 5. Save করুন (Ctrl+S)
// 6. Deploy > New deployment এ যান
// 7. Type: Web app সিলেক্ট করুন
// 8. Execute as: Me
// 9. Who has access: Anyone
// 10. Deploy বাটন চাপুন
// 11. Authorization দিন (Allow)
// 12. Web app URL কপি করুন
// 13. script.js ফাইলে GOOGLE_SCRIPT_URL এর জায়গায় এই URL বসান
// ============================================================

const SHEET_NAME = "Orders";

function doPost(e) {
  try {
    const sheet = getOrCreateSheet();
    const data = JSON.parse(e.postData.contents);

    // হেডার সেট করা (যদি শিট খালি থাকে)
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "তারিখ",
        "সময়",
        "নাম",
        "ঠিকানা",
        "ফোন নাম্বার",
        "পণ্যের নাম",
        "সাইজ",
        "হিজাব",
        "পরিমাণ",
        "একক মূল্য (৳)",
        "পণ্য মোট (৳)",
        "ডেলিভারি এরিয়া",
        "ডেলিভারি চার্জ (৳)",
        "সর্বমোট (৳)",
      ]);

      // হেডার স্টাইলিং
      const headerRange = sheet.getRange(1, 1, 1, 14);
      headerRange.setBackground("#0d9488");
      headerRange.setFontColor("#ffffff");
      headerRange.setFontWeight("bold");
      headerRange.setHorizontalAlignment("center");
      sheet.setFrozenRows(1);
    }

    // অর্ডার ডেটা রো অ্যাপেন্ড করা
    sheet.appendRow([
      data.date || "",
      data.time || "",
      data.name || "",
      data.address || "",
      data.phone || "",
      data.product || "",
      data.size || "",
      data.hijab || "",
      data.quantity || 1,
      data.unitPrice || 1850,
      data.productTotal || 0,
      data.deliveryArea || "",
      data.deliveryCharge || 0,
      data.grandTotal || 0,
    ]);

    // কলাম অটো-রিসাইজ
    sheet.autoResizeColumns(1, 14);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", message: "অর্ডার সেভ হয়েছে" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// GET রিকোয়েস্ট (টেস্টিং এর জন্য)
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok", message: "Veil Rose Order API চালু আছে!" }))
    .setMimeType(ContentService.MimeType.JSON);
}

// শিট খোঁজা বা তৈরি করা
function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  return sheet;
}
