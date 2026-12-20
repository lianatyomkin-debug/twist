// ===== נתונים =====

// כמה חפצים נכנסים לתיק
const BAG_LIMIT = 7;

// כל החפצים שעל השולחן. required: true = חפץ חובה למבחן.
// הקשקוש של כל חפץ מצויר ב-index.html תחת המזהה i-<id>.
// missing = מה קורה אם שוכחים את החפץ (מוצג בהודעת הכישלון).
const ITEMS = [
  { id: "studentCard", name: "תעודת סטודנט", color: "#ffd9e6", required: true,
    desc: "חובה כדי להיכנס לכיתה",
    missing: "בלי תעודת סטודנט המשגיחה לא נתנה לך להיכנס לכיתה." },
  { id: "pen", name: "עט", color: "#d9ecff", required: true,
    desc: "כדי לכתוב על דף המבחן",
    missing: "בלי עט לא היה לך במה לכתוב על דף המבחן." },
  { id: "cheatSheet", name: "שליפים", color: "#fff3c4", required: true,
    desc: "נגד בלקאאוט בנוסחאות",
    missing: "בלי שליפים חטפת בלקאאוט ושכחת את כל הנוסחאות." },
  { id: "calmDrops", name: "טיפת הרגעה", color: "#e3dcff", required: true,
    desc: "נגד חרדה ולחץ במבחן",
    missing: "בלי טיפת הרגעה קיבלת התקף חרדה באמצע המבחן." },
  { id: "food", name: "אוכל ומים", color: "#d8f5dd", required: true,
    desc: "שהבטן לא תקרקר",
    missing: "בלי אוכל ומים הבטן קרקרה ולא הצלחת להתרכז." },
  { id: "textbook", name: "ספר לימוד", color: "#ffe2cc", required: false,
    desc: "כבד, ואסור לפתוח במבחן" },
  { id: "notebook", name: "מחברת", color: "#d5f3f1", required: false,
    desc: "מלאה בסיכומים מהסמסטר" },
  { id: "pencilCase", name: "קלמר", color: "#fbdcf5", required: false,
    desc: "חמוד, אבל תופס מקום" },
  { id: "pencil", name: "עיפרון", color: "#fdeab8", required: false,
    desc: "במבחן כותבים רק בעט" },
  { id: "diary", name: "יומן", color: "#e6efc9", required: false,
    desc: "היומן האהוב שלי" }
];

// ===== מצב המשחק =====

let bag = [];          // מזהי החפצים שבתיק, לפי סדר ההכנסה
let finished = false;  // האם כבר יצאנו למבחן

// ===== אלמנטים מהדף =====

const itemsGrid = document.getElementById("itemsGrid");
const bagItems = document.getElementById("bagItems");
const bagEmpty = document.getElementById("bagEmpty");
const bagCount = document.getElementById("bagCount");
const goButton = document.getElementById("goButton");
const retryButton = document.getElementById("retryButton");
const result = document.getElementById("result");
const motionToggle = document.getElementById("motionToggle");

document.getElementById("limitText").textContent = BAG_LIMIT;

// ===== פעולות =====

// מכניס חפץ לתיק (אם יש מקום והמשחק לא הסתיים)
function addToBag(id) {
  if (finished || bag.includes(id) || bag.length >= BAG_LIMIT) return;
  bag.push(id);
  render();
}

// מחזיר חפץ מהתיק לשולחן
function removeFromBag(id) {
  if (finished) return;
  bag = bag.filter(function (itemId) { return itemId !== id; });
  render();
}

// יוצאים למבחן: בודקים אילו חפצי חובה חסרים ומציגים תוצאה
function goToExam() {
  finished = true;

  const missingItems = ITEMS.filter(function (item) {
    return item.required && !bag.includes(item.id);
  });

  if (missingItems.length === 0) {
    showResult("success", "עברת את המבחן!",
      "לקחת את כל מה שצריך, הגעת בזמן וכתבת כמו אלופה.", []);
  } else {
    const reasons = missingItems.map(function (item) { return item.missing; });
    showResult("fail", "אוי לא... נכשלת",
      "חסרו לך " + missingItems.length + " חפצי חובה:", reasons);
  }

  render();
}

// מתחילים מחדש
function resetGame() {
  bag = [];
  finished = false;
  result.hidden = true;
  render();
}

// עוצר או מחזיר את התנועה הקלה של החפצים
function toggleMotion() {
  const paused = document.body.classList.toggle("motion-paused");
  motionToggle.setAttribute("aria-pressed", paused);
  motionToggle.textContent = paused ? "▶ להחזיר את התנועה" : "⏸ לעצור את התנועה";
}

// ===== תצוגה =====

function showResult(type, title, text, reasons) {
  result.className = "paper result " + type;
  result.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = title;
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  result.append(heading, paragraph);

  if (reasons.length > 0) {
    const list = document.createElement("ul");
    reasons.forEach(function (reason) {
      const li = document.createElement("li");
      li.textContent = reason;
      list.append(li);
    });
    result.append(list);
  }

  result.hidden = false;
}

// מחזיר את הקשקוש של חפץ מתוך ספריית הקשקושים שב-index.html
function doodle(id) {
  return '<svg class="doodle" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
}

// מצייר מחדש את השולחן, התיק וההודעות לפי המצב הנוכחי
function render() {
  const isFull = bag.length >= BAG_LIMIT;

  // החפצים שעל השולחן (כל מה שלא בתיק)
  itemsGrid.innerHTML = "";
  ITEMS.forEach(function (item, index) {
    if (bag.includes(item.id)) return;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "paper item-card";
    card.style.setProperty("--card-color", item.color);
    card.style.setProperty("--delay", (index * -0.4) + "s");
    card.disabled = finished || isFull;
    card.innerHTML =
      '<span class="item-icon">' + doodle(item.id) + "</span>" +
      '<span class="item-name">' + item.name + "</span>" +
      '<span class="item-desc">' + item.desc + "</span>";
    card.addEventListener("click", function () { addToBag(item.id); });
    itemsGrid.append(card);
  });

  // החפצים שבתיק
  bagItems.innerHTML = "";
  bag.forEach(function (id) {
    const item = ITEMS.find(function (i) { return i.id === id; });
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "bag-chip";
    chip.style.setProperty("--card-color", item.color);
    chip.disabled = finished;
    chip.setAttribute("aria-label", "להוציא מהתיק: " + item.name);
    chip.innerHTML = doodle(item.id) + item.name;
    chip.addEventListener("click", function () { removeFromBag(id); });
    bagItems.append(chip);
  });
  bagEmpty.hidden = bag.length > 0;

  // הודעת כמות החפצים
  bagCount.textContent = "בתיק: " + bag.length + " מתוך " + BAG_LIMIT + " חפצים" +
    (isFull ? " – התיק מלא!" : "");
  bagCount.classList.toggle("full", isFull);

  // כפתורים
  goButton.hidden = finished;
  retryButton.hidden = !finished;
}

// ===== חיבור אירועים והתחלה =====

goButton.addEventListener("click", goToExam);
retryButton.addEventListener("click", resetGame);
motionToggle.addEventListener("click", toggleMotion);

render();
