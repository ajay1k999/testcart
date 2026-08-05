// ===============================
// TESTCART BOOKING
// ===============================

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzaiQsPtoVT-YgW5X5K6QQYycHc4b5w4pBtzQ8XBnnA2626fLHVzaNd9jjmhsf3gyqG/exec";
const STORAGE_KEY = "testcart-bookings";
const SELECTED_TESTS_KEY = "testcart-selected-tests";

const packageList = document.getElementById("packageList");
const testList = document.getElementById("testList");
const selectedList = document.getElementById("selectedTests");
const totalTests = document.getElementById("totalTests");
const totalAmount = document.getElementById("totalAmount");
const bookingForm = document.getElementById("bookingForm");
const message = document.getElementById("message");

let selectedTests = new Set();
let packageChecks = [];
let testChecks = [];

const defaultPackages = [
    { name: "Basic Health Package", tests: ["CBC", "Blood Sugar", "Urine Test"], price: "999" },
    { name: "Diabetes Package", tests: ["HbA1c", "Blood Sugar", "Creatinine"], price: "1499" },
    { name: "Executive Health Package", tests: ["CBC", "LFT", "KFT", "Lipid Profile"], price: "2499" }
];

const defaultTests = [
    { name: "CBC", price: "450" },
    { name: "Blood Sugar", price: "150" },
    { name: "HbA1c", price: "500" },
    { name: "Thyroid Profile", price: "550" },
    { name: "Vitamin D", price: "1200" },
    { name: "Vitamin B12", price: "900" },
    { name: "Lipid Profile", price: "650" },
    { name: "Liver Function Test", price: "500" },
    { name: "Kidney Function Test", price: "600" },
    { name: "Creatinine", price: "200" },
    { name: "Urine Test", price: "180" },
    { name: "ECG", price: "400" },
    { name: "X-Ray", price: "350" },
    { name: "Ultrasound", price: "700" }
];

function persistSelectedTests() {
    localStorage.setItem(SELECTED_TESTS_KEY, JSON.stringify(Array.from(selectedTests)));
}

function parsePrice(value) {
    const cleanValue = String(value ?? "0").replace(/[₹,\s]/g, "");
    const parsed = Number(cleanValue);
    return Number.isFinite(parsed) ? parsed : 0;
}

function getCurrentTotalAmount() {
    let amount = 0;

    packageChecks.forEach(pkg => {
        if (pkg.checked) {
            amount += parsePrice(pkg.dataset.packagePrice || pkg.dataset.price || "0");
        }
    });

    testChecks.forEach(test => {
        if (!test.checked) return;

        const testName = test.value;
        const isCoveredByPackage = packageChecks.some(pkg => {
            if (!pkg.checked) return false;
            const packageTests = (pkg.dataset.tests || "")
                .split(",")
                .map(item => item.trim())
                .filter(Boolean);
            return packageTests.includes(testName);
        });

        if (!isCoveredByPackage) {
            amount += parsePrice(test.dataset.price || "0");
        }
    });

    return amount;
}

function refreshSelectedTests() {
    if (!selectedList || !totalTests || !totalAmount) return;

    selectedList.innerHTML = "";

    if (selectedTests.size === 0) {
        selectedList.innerHTML = "<li>No tests selected</li>";
        totalTests.innerText = "0";
        totalAmount.innerText = "₹0";
        persistSelectedTests();
        return;
    }

    Array.from(selectedTests).sort().forEach(test => {
        const li = document.createElement("li");
        li.textContent = test;
        selectedList.appendChild(li);
    });

    totalTests.innerText = selectedTests.size;
    totalAmount.innerText = `₹${getCurrentTotalAmount()}`;
    persistSelectedTests();
}

function setMessage(text, type = "info") {
    if (!message) return;

    message.style.color = type === "error" ? "red" : type === "success" ? "green" : "#000";
    message.innerHTML = text;
}

function loadSavedSelection() {
    const saved = localStorage.getItem(SELECTED_TESTS_KEY);
    if (!saved) return;

    try {
        const items = JSON.parse(saved);
        if (Array.isArray(items)) {
            items.forEach(item => selectedTests.add(item));
        }
    } catch (error) {
        console.warn("Unable to parse saved selection", error);
    }
}

function saveBookingLocally(booking) {
    let bookings = [];
    try {
        bookings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch (error) {
        bookings = [];
    }

    bookings.push({
        ...booking,
        submittedAt: new Date().toISOString(),
        status: "Saved locally"
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function getSheetUrl(sheetName) {
    const separator = SCRIPT_URL.includes("?") ? "&" : "?";
    return `${SCRIPT_URL}${separator}sheet=${encodeURIComponent(sheetName)}`;
}

function parseSheetRows(raw) {
    if (!raw) return [];

    if (Array.isArray(raw)) return raw;

    if (Array.isArray(raw.items)) return raw.items;
    if (Array.isArray(raw.data)) return raw.data;
    if (Array.isArray(raw.rows)) return raw.rows;
    if (Array.isArray(raw.values)) return raw.values;

    return [];
}

function normalizeText(value) {
    return String(value ?? "").trim();
}

function normalizeTestName(value) {
    return normalizeText(value).replace(/\s+/g, " ");
}

function normalizeListString(value) {
    if (Array.isArray(value)) return value.map(item => normalizeTestName(item)).filter(Boolean);
    return normalizeText(value)
        .split(/[;,\n]/)
        .map(item => normalizeTestName(item))
        .filter(Boolean);
}

function getFieldValue(row, keys) {
    for (const key of keys) {
        if (row && row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== "") {
            return row[key];
        }
    }
    return "";
}

function renderPackages(packages) {
    if (!packageList) return;

    packageList.innerHTML = packages.map(pkg => {
        const tests = Array.isArray(pkg.tests) ? pkg.tests : normalizeListString(pkg.tests || pkg.items || pkg.testList || pkg.value || "");
        const testsMarkup = tests.map(item => `<li>${item}</li>`).join("");
        const price = pkg.price || pkg.Price || "0";

        return `
            <div class="package">
                <label>
                    <input type="checkbox" class="package-check" data-tests="${tests.join(",")}" data-package-price="${price}">
                    <strong>${normalizeText(pkg.name || pkg.packageName || pkg.title || "Package")}</strong>
                </label>
                <div class="package-price">₹${price}</div>
                <ul>${testsMarkup}</ul>
            </div>
        `;
    }).join("");
}

function renderTests(testItems) {
    if (!testList) return;

    testList.innerHTML = testItems.map(item => {
        const name = item.name || item.testName || item.label || item.title || "Test";
        const price = item.price || item.Price || "0";

        return `
            <label class="test-item">
                <div>
                    <input type="checkbox" class="test-check" value="${name}" data-price="${price}">
                    <span>${name}</span>
                </div>
                <span class="test-price">₹${price}</span>
            </label>
        `;
    }).join("");
}

function bindSelectionHandlers() {
    packageChecks = Array.from(document.querySelectorAll(".package-check"));
    testChecks = Array.from(document.querySelectorAll(".test-check"));

    packageChecks.forEach(pkg => {
        pkg.addEventListener("change", function () {
            const values = (this.dataset.tests || "")
                .split(",")
                .map(item => item.trim())
                .filter(Boolean);

            if (this.checked) {
                values.forEach(value => selectedTests.add(value));
            } else {
                values.forEach(value => {
                    const valueIsUsedElsewhere = packageChecks.some(other => {
                        if (other === this || !other.checked) return false;
                        const otherValues = (other.dataset.tests || "")
                            .split(",")
                            .map(item => item.trim())
                            .filter(Boolean);
                        return otherValues.includes(value);
                    });

                    if (!valueIsUsedElsewhere) {
                        selectedTests.delete(value);
                    }
                });
            }

            refreshSelectedTests();
        });
    });

    testChecks.forEach(check => {
        check.addEventListener("change", function () {
            if (this.checked) {
                selectedTests.add(this.value);
            } else {
                selectedTests.delete(this.value);
            }
            refreshSelectedTests();
        });
    });

    packageChecks.forEach(pkg => {
        const pkgTests = (pkg.dataset.tests || "")
            .split(",")
            .map(item => item.trim())
            .filter(Boolean);

        const shouldBeChecked = pkgTests.some(test => selectedTests.has(test));
        pkg.checked = shouldBeChecked;
    });

    testChecks.forEach(check => {
        check.checked = selectedTests.has(check.value);
    });

    refreshSelectedTests();
}

function normalizePackages(rows) {
    if (!rows.length) return defaultPackages;

    return rows
        .filter(row => {
            const type = String(getFieldValue(row, ["TEST TYPE", "Test Type", "type"]) || "").toLowerCase();
            return type.includes("package");
        })
        .map(row => {
            const name = normalizeText(getFieldValue(row, ["TEST NAME", "Test Name", "name", "Package Name", "Package"]));
            const tests = normalizeListString(getFieldValue(row, ["TESTS IN PACKAGE", "Tests in Package", "tests in package", "Tests", "Test List", "Package Items"]));
            const price = normalizeText(getFieldValue(row, ["PRICE", "Price", "amount", "Amount"]));

            return {
                name: name || "Package",
                tests: tests.length ? tests : [name || "Package"],
                price: price || "0"
            };
        });
}

function normalizeTests(rows) {
    if (!rows.length) return defaultTests;

    return rows
        .filter(row => {
            const type = String(getFieldValue(row, ["TEST TYPE", "Test Type", "type"]) || "").toLowerCase();
            return type.includes("individual") || type.includes("single") || type === "";
        })
        .map(row => {
            const name = normalizeText(getFieldValue(row, ["TEST NAME", "Test Name", "name", "Test"]));
            const price = normalizeText(getFieldValue(row, ["PRICE", "Price", "amount", "Amount"]));

            return {
                name: name || "Test",
                price: price || "0"
            };
        })
        .filter((item, index, array) => item.name && array.findIndex(test => test.name === item.name) === index);
}

async function loadGoogleSheetData() {
    try {
        const response = await fetch(getSheetUrl("Prices"));

        if (response.ok) {
            const rows = parseSheetRows(await response.json());
            const packages = normalizePackages(rows);
            const tests = normalizeTests(rows);

            if (packages.length || tests.length) {
                renderPackages(packages);
                renderTests(tests);
                bindSelectionHandlers();
                return;
            }
        }
    } catch (error) {
        console.warn("Google Sheets fallback triggered:", error);
    }

    renderPackages(defaultPackages);
    renderTests(defaultTests);
    bindSelectionHandlers();
}

if (bookingForm) {
    bookingForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const village = document.getElementById("village").value.trim();
        const preferredDate = document.getElementById("preferredDate")?.value.trim() || "";
        const preferredTime = document.getElementById("preferredTime")?.value.trim() || "";

        if (!name) {
            alert("Please enter patient name");
            return;
        }

        if (!phone) {
            alert("Please enter phone number");
            return;
        }

        if (!village) {
            alert("Please enter village");
            return;
        }

        if (selectedTests.size === 0) {
            alert("Please select at least one test");
            return;
        }

        setMessage("Submitting booking...");

        const bookingPayload = {
            name,
            phone,
            village,
            preferredDate,
            preferredTime,
            tests: Array.from(selectedTests).join(", "),
            amount: getCurrentTotalAmount()
        };

        if (!SCRIPT_URL) {
            saveBookingLocally(bookingPayload);
            setMessage("✅ Booking saved locally. Add your Google Apps Script URL in tests.js to send it online.", "success");

            bookingForm.reset();
            selectedTests.clear();
            packageChecks.forEach(c => c.checked = false);
            testChecks.forEach(c => c.checked = false);
            refreshSelectedTests();
            return;
        }

        const formData = new FormData();
        Object.entries(bookingPayload).forEach(([key, value]) => formData.append(key, value));

        fetch(SCRIPT_URL, {
            method: "POST",
            body: formData
        })
            .then(response => response.text())
            .then(result => {
                console.log(result);
                setMessage("✅ Booking Submitted Successfully.", "success");

                bookingForm.reset();
                selectedTests.clear();
                packageChecks.forEach(c => c.checked = false);
                testChecks.forEach(c => c.checked = false);
                refreshSelectedTests();
            })
            .catch(error => {
                console.error(error);
                saveBookingLocally(bookingPayload);
                setMessage("⚠️ Unable to send booking online, but it was saved locally for later.", "success");
            });
    });
}

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("nav");

if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
        nav.classList.toggle("active");
    });

    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => nav.classList.remove("active"));
    });
}

loadSavedSelection();
loadGoogleSheetData();
refreshSelectedTests();