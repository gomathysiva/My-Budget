
function showScreen(screenId) {
    document.getElementById("login-screen").style.display = "none";
    document.getElementById("home-screen").style.display = "none";
    document.getElementById("entry-screen").style.display = "none";
    document.getElementById("budget-screen").style.display = "none";
    document.getElementById("analysis-screen").style.display = "none";
    document.getElementById("profile-screen").style.display = "none";
    document.getElementById(screenId).style.display = "block";
}

document.getElementById("home-btn").addEventListener("click", () => showScreen("home-screen"));

document.getElementById("new-entry-btn").addEventListener("click", function() {
    showScreen("entry-screen");
    document.getElementById("entry-type-select").value = " ";
    document.getElementById("income-form").style.display = "none";
    document.getElementById("expense-form").style.display = "none";
    document.getElementById("invest-form").style.display = "none";
    document.getElementById("status-msg").textContent = "";
    document.getElementById("exp-desc").value = "";
    document.getElementById("invest-desc").value = "";
    setTodayDates();
});

document.getElementById("budget-btn").addEventListener("click", function() {
    showScreen("budget-screen");
    loadFromDatabase();
});

document.getElementById("analysis-btn").addEventListener("click", function() {
    showScreen("analysis-screen");
    showCategoryBars();
});

document.getElementById("profile-btn").addEventListener("click", () => showScreen("profile-screen"));

document.getElementById("my-budget-card").addEventListener("click", function() {
    let summary = document.getElementById("month-summary");
    summary.style.display = summary.style.display === "none" ? "block" : "none";
});

document.getElementById("entry-type-select").addEventListener("change", function() {
    let selected = this.value;
    document.getElementById("income-form").style.display = "none";
    document.getElementById("expense-form").style.display = "none";
    document.getElementById("invest-form").style.display = "none";

    if (selected === "income") document.getElementById("income-form").style.display = "block";
    else if (selected === "expense") document.getElementById("expense-form").style.display = "block";
    else if (selected === "invest") document.getElementById("invest-form").style.display = "block";
});

let allEntries = [];
let totalIncome = 0;
let totalExpense = 0;
let totalInvest = 0;
let categoryLimits = {};
let currentFilter = "all";
let bankList = ["SBI", "CUB", "HDFC", "Cash"];

// Save Income
document.getElementById("save-income-btn").addEventListener("click", function() {
    let type = document.getElementById("inc-type").value;
    let amount = Number(document.getElementById("inc-amount").value);
    let date = document.getElementById("inc-date").value;
    let account = document.getElementById("inc-account").value;

    allEntries.push({ type: "income", title: type, amount: amount, date: date, account: account });
    document.getElementById("inc-amount").value = "";
    alert("Entry Saved!");
    autoTickChecklist("inc-checklist", type);
    saveToDatabase();
    loadFromDatabase();
    showScreen("home-screen");
});

// Save Expense
document.getElementById("save-expense-btn").addEventListener("click", function() {
    let date = document.getElementById("exp-date").value;
    let amount = Number(document.getElementById("exp-amount").value);
    let desc = document.getElementById("exp-desc").value;
    let catagoty = document.getElementById("exp-catagory").value;
    let account = document.getElementById("exp-account").value;

    allEntries.push({ type: "expense", title: desc, amount: amount, date: date, category: catagoty, account: account });
    document.getElementById("exp-amount").value = "";
    document.getElementById("exp-desc").value = "";
    alert("Entry Saved!");
    saveToDatabase();
    loadFromDatabase();
    showScreen("home-screen");
});

// Save Invest
document.getElementById("save-invest-btn").addEventListener("click", function() {
    let date = document.getElementById("invest-date").value;
    let type = document.getElementById("invest-type").value;
    let desc = document.getElementById("invest-desc").value;
    let amount = Number(document.getElementById("invest-amount").value);
    let account = document.getElementById("invest-account").value;

    let fullTitle = desc !== "" ? type + " (" + desc + ")" : type;
    allEntries.push({ type: "invest", title: fullTitle, amount: amount, date: date, account: account });

    document.getElementById("invest-amount").value = "";
    document.getElementById("invest-desc").value = "";
    alert("Entry Saved!");
    autoTickChecklist("inv-checklist", type);
    saveToDatabase();
    loadFromDatabase();
    showScreen("home-screen");
});

// Add Category / Income / Invest / Bank
document.getElementById("add-exp-cat-btn").addEventListener("click", function() {
    let newCat = document.getElementById("new-exp-cat").value.trim();
    if (newCat === "") return;
    ["limit-cat", "exp-catagory"].forEach(function(id) {
        let opt = document.createElement("option");
        opt.value = newCat;
        opt.textContent = newCat;
        document.getElementById(id).appendChild(opt);
    });
    document.getElementById("new-exp-cat").value = "";
    alert(newCat + " Added!");
});

document.getElementById("add-inc-btn").addEventListener("click", function() {
    let newInc = document.getElementById("new-inc-item").value.trim();
    if (newInc === "") return;
    let li = document.createElement("li");
    li.innerHTML = '<input type="checkbox"> ' + newInc;
    document.getElementById("inc-checklist").appendChild(li);
    let opt = document.createElement("option");
    opt.value = newInc;
    opt.textContent = newInc;
    document.getElementById("inc-type").appendChild(opt);
    document.getElementById("new-inc-item").value = "";
    alert(newInc + " Added!");
});

document.getElementById("add-inv-btn").addEventListener("click", function() {
    let newInv = document.getElementById("new-inv-item").value.trim();
    if (newInv === "") return;
    let li = document.createElement("li");
    li.innerHTML = '<input type="checkbox"> ' + newInv;
    document.getElementById("inv-checklist").appendChild(li);
    let opt = document.createElement("option");
    opt.value = newInv;
    opt.textContent = newInv;
    document.getElementById("invest-type").appendChild(opt);
    document.getElementById("new-inv-item").value = "";
    alert(newInv + " Added!");
});

document.getElementById("add-bank-btn").addEventListener("click", function() {
    let newBank = document.getElementById("new-bank-input").value.trim();
    if (newBank === "") return;
    bankList.push(newBank);
    ["inc-account", "exp-account", "invest-account"].forEach(function(id) {
        let opt = document.createElement("option");
        opt.value = newBank;
        opt.textContent = newBank;
        document.getElementById(id).appendChild(opt);
    });
    document.getElementById("new-bank-input").value = "";
    showBankSummary();
    alert(newBank + " Bank Added!");
});

// Budget Screen Filters & Month Filter
document.querySelectorAll(".filter-btn").forEach(function(btn) {
    btn.addEventListener("click", function() {
        currentFilter = this.getAttribute("data-type");
        renderFilteredEntries();
    });
});

document.getElementById("month-filter").addEventListener("change", function() {
    renderFilteredEntries();
});

function renderFilteredEntries() {
    let chosenMonth = document.getElementById("month-filter").value;
    let list = document.getElementById("all-entries-list");
    list.innerHTML = "";

    for (let i = 0; i < allEntries.length; i++) {
        let item = allEntries[i];
        let typeMatch = (currentFilter === "all" || item.type === currentFilter);
        let monthMatch = (chosenMonth === "" || item.date.startsWith(chosenMonth));

        if (typeMatch && monthMatch) {
            let li = document.createElement("li");
            li.innerHTML = item.date + " | " + item.type.toUpperCase() + ": " + item.title + " (" + (item.account || "-") + ") - Rs. " + item.amount + ' <button onclick="deleteEntry(' + i + ')" style="width:auto; background:#ef4444; padding:2px 8px;">Delete</button>';
            list.appendChild(li);
        }
    }
}

// Analysis Tabs
document.querySelectorAll(".analysis-btn").forEach(function(btn) {
    btn.addEventListener("click", function() {
        document.getElementById("exp-analysis-box").style.display = "none";
        document.getElementById("inc-analysis-box").style.display = "none";
        document.getElementById("inv-analysis-box").style.display = "none";
        document.getElementById("bank-analysis-box").style.display = "none";

        let target = this.getAttribute("data-target");
        document.getElementById(target).style.display = "block";
        if (target === "bank-analysis-box") showBankSummary();
        if (target === "exp-analysis-box") showCategoryBars();
    });
});

document.getElementById("save-limit-btn").addEventListener("click", function() {
    let cat = document.getElementById("limit-cat").value;
    let limit = Number(document.getElementById("cat-limit-input").value);
    categoryLimits[cat] = limit;
    document.getElementById("cat-limit-input").value = "";
    showCategoryBars();
    saveToDatabase();
});

function showCategoryBars() {
    let box = document.getElementById("category-bars-container");
    let expList = document.getElementById("analysis-expense-list");
    box.innerHTML = "";
    expList.innerHTML = "";

    for (let cat in categoryLimits) {
        let limit = categoryLimits[cat];
        let spent = 0;
        for (let item of allEntries) {
            if (item.type === "expense" && item.category === cat) spent += item.amount;
        }
        let balance = limit - spent;
let percent = Math.min((spent / limit) * 100, 100);
 box.innerHTML += `
            <div class="card" style="text-align: left; padding: 14px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <strong>${cat}</strong>
                    <div>
                        <span style="margin-right: 8px;">Rs. ${spent} / Rs. ${limit}</span>
                        <button onclick="deleteCategoryLimit('${cat}')" style="width:auto; background:#ef4444; padding:2px 8px; font-size:11px; margin:0;">X</button>
                    </div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 13px; color: #555; margin-top: 4px;">
                    <span>Spent: Rs. ${spent}</span>
                    <span>Balance: Rs. ${balance}</span>
                </div>
                <div class="progress-bg">
                    <div class="progress-fill" style="width: ${percent}%;"></div>
                </div>
            </div>
        `;
}
for (let item of allEntries) {
if (item.type === "expense") {
let li = document.createElement("li");
li.textContent = item.date + " | " + item.category + ": " + item.title + " - Rs. " + item.amount;
expList.appendChild(li);
}
}
}

// Expense Category Limit Delete Function
function deleteCategoryLimit(catName) {
    if (confirm("Remove limit for " + catName + "?")) {
        delete categoryLimits[catName];
        saveToDatabase();
        showCategoryBars();
    }
}
function showBankSummary()
 {
    let container = document.getElementById("bank-cards-container");
    container.innerHTML = "";
    for (let bank of bankList) 
        {
            let inc = 0, exp = 0, inv = 0;
            for (let item of allEntries) 
                {
                    if (item.account === bank) 
                        {
                                if (item.type === "income") inc += item.amount;
                                if (item.type === "expense") exp += item.amount;
                                if (item.type === "invest") inv += item.amount;
                        }
                }
            let bankBal = inc - exp - inv;
           container.innerHTML += `
            <div class="card" style="text-align: left; padding: 14px; margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <strong>🏦 ${bank}</strong>
                    <div>
                        <strong style="color: #1e3a8a; margin-right: 8px;">Bal: Rs. ${bankBal}</strong>
                        <button onclick="deleteBank(${i})" style="width:auto; background:#ef4444; padding:2px 8px; font-size:11px; margin:0;">X</button>
                    </div>
                </div>
                <div style="font-size: 13px; color: #334155;">
                    Income: +Rs. ${inc} | Expense: -Rs. ${exp} | Invest: -Rs. ${inv}
                </div>
            </div>
        `;
        }
 }
 // Bank Delete Function
function deleteBank(index) 
{
    let bankName = bankList[index];
    if (confirm("Delete " + bankName + " bank?")) 
        {
        bankList.splice(index, 1);
        // Moonu dropdowns-la irunthum remove pannum
        ["inc-account", "exp-account", "invest-account"].forEach(function(id) {
            let sel = document.getElementById(id);
            for (let opt of sel.options) {
                if (opt.value === bankName) { opt.remove(); break; }
            }
        });
        showBankSummary();
    }
}
function autoTickChecklist(listId, enteredName) {
let items = document.getElementById(listId).getElementsByTagName("li");
for (let li of items) {
if (li.textContent.trim().toLowerCase() === enteredName.trim().toLowerCase()) {
li.querySelector("input[type='checkbox']").checked = true;
}
}
}
// Database Save, Load & Delete
function saveToDatabase() {
localStorage.setItem("budget_entries", JSON.stringify(allEntries));
localStorage.setItem("budget_limits", JSON.stringify(categoryLimits));
}
function loadFromDatabase() {
let savedEntries = localStorage.getItem("budget_entries");
let savedLimits = localStorage.getItem("budget_limits");
if (savedEntries) {
allEntries = JSON.parse(savedEntries);
totalIncome = 0;
totalExpense = 0;
totalInvest = 0;
let todayList = document.getElementById("today-expense-list");
todayList.innerHTML = "";
let today = new Date().toISOString().split("T")[0];
for (let i = 0; i < allEntries.length; i++) {
let item = allEntries[i];
if (item.type === "income") totalIncome += item.amount;
if (item.type === "expense") totalExpense += item.amount;
if (item.type === "invest") totalInvest += item.amount;
if (item.type === "expense" && item.date === today) {
let todayLi = document.createElement("li");
todayLi.textContent = item.title + " - Rs. " + item.amount;
todayList.appendChild(todayLi);
}
}
document.getElementById("sum-income").textContent = totalIncome;
document.getElementById("sum-expense").textContent = totalExpense;
document.getElementById("sum-invest").textContent = totalInvest;
document.getElementById("balance-display").textContent = totalIncome - totalExpense - totalInvest;
renderFilteredEntries();
}
if (savedLimits) {
categoryLimits = JSON.parse(savedLimits);
showCategoryBars();
}
}
function deleteEntry(index) {
if (confirm("Delete this entry permanently?")) {
allEntries.splice(index, 1);
saveToDatabase();
loadFromDatabase();
showBankSummary();
showCategoryBars();
}
}
// Reminders
let reminders = JSON.parse(localStorage.getItem("budget_reminders")) || [];
document.getElementById("add-rem-btn").addEventListener("click", function() {
let title = document.getElementById("rem-title").value.trim();
let date = document.getElementById("rem-date").value;
if (title === "" || date === "") {
alert("Please enter Reminder Name and Date!");
return;
}
reminders.push({ title: title, date: date });
localStorage.setItem("budget_reminders", JSON.stringify(reminders));
document.getElementById("rem-title").value = "";
document.getElementById("rem-date").value = "";
showReminders();
alert("Reminder Set!");
});
function showReminders() {
let list = document.getElementById("reminder-list");
list.innerHTML = "";
let today = new Date().toISOString().split("T")[0];
for (let i = 0; i < reminders.length; i++) {
let rem = reminders[i];
let isToday = (rem.date <= today);
let badge = isToday ? "🚨 DUE TODAY: " : "📅 ";
let li = document.createElement("li");
li.style.color = isToday ? "#dc2626" : "#1e293b";
li.style.fontWeight = isToday ? "bold" : "normal";
li.style.marginBottom = "6px";
li.innerHTML = badge + " " + rem.date + " - " + rem.title + ' Done';
list.appendChild(li);
}
}
function deleteReminder(index) {
reminders.splice(index, 1);
localStorage.setItem("budget_reminders", JSON.stringify(reminders));
showReminders();
}
// Profile, Display, Export & Reset
document.getElementById("profile-pic-input").addEventListener("change", function(event) {
let file = event.target.files[0];
if (file) {
let reader = new FileReader();
reader.onload = function(e) {
document.getElementById("profile-pic-preview").src = e.target.result;
localStorage.setItem("profile_pic", e.target.result);
};
reader.readAsDataURL(file);
}
});
document.getElementById("save-personal-btn").addEventListener("click", function() {
let name = document.getElementById("prof-name").value.trim();
let email = document.getElementById("prof-email").value.trim();
if (name !== "") {
document.getElementById("profile-greeting").textContent = "Hi, " + name + "!";
localStorage.setItem("profile_name", name);
}
localStorage.setItem("profile_email", email);
alert("Personal Info Saved!");
});
document.getElementById("font-style-select").addEventListener("change", function() {
document.querySelector(".app-container").style.fontFamily = this.value;
});
document.getElementById("font-size-select").addEventListener("change", function() {
document.querySelector(".app-container").style.fontSize = this.value;
});
document.getElementById("font-color-picker").addEventListener("input", function() {
document.querySelector(".app-container").style.color = this.value;
});
document.getElementById("bg-color-picker").addEventListener("input", function() {
document.querySelector(".app-container").style.background = this.value;
});
document.getElementById("export-excel-btn").addEventListener("click", function() {
let csv = "Date,Type,Title,Category,Account,Amount\n";
for (let item of allEntries) {
csv += item.date + "," + item.type + "," + item.title + "," + (item.category || "-") + "," + (item.account || "-") + "," + item.amount + "\n";
}
let blob = new Blob([csv], { type: "text/csv" });
let link = document.createElement("a");
link.href = URL.createObjectURL(blob);
link.download = "My_Budget_1Year_Data.csv";
link.click();
});
document.getElementById("export-pdf-btn").addEventListener("click", function() {
let reportWindow = window.open("", "", "width=700,height=800");
let rows = "";
for (let item of allEntries) {
rows += "" + item.date + "" + item.type.toUpperCase() + "" + item.title + "" + (item.account || "-") + "Rs. " + item.amount + "";
}
let bal = totalIncome - totalExpense - totalInvest;
let html = "My Budget Report" +
"My Budget - Transaction Report" +
"Income: Rs. " + totalIncome + " | Expense: Rs. " + totalExpense + " | Invest: Rs. " + totalInvest + " | Balance: Rs. " + bal + "" +
"" +
"DateTypeDescriptionAccountAmount" +
rows + "";
reportWindow.document.write(html);
reportWindow.document.close();
reportWindow.print();
});
document.getElementById("reset-data-btn").addEventListener("click", function() {
if (confirm("Are you sure? Ella 1-year data-vum delete aagidum!")) {
localStorage.removeItem("budget_entries");
localStorage.removeItem("budget_limits");
location.reload();
}
});
// Login, Show Password, Remember Me, Forgot Password & Logout
document.getElementById("toggle-pass").addEventListener("change", function() {
document.getElementById("login-pass").type = this.checked ? "text" : "password";
});
document.getElementById("login-btn").addEventListener("click", function() {
let enteredUser = document.getElementById("login-user").value.trim();
let enteredPass = document.getElementById("login-pass").value.trim();
let savedUser = localStorage.getItem("app_user") || "admin";
let savedPass = localStorage.getItem("app_pass") || "1234";
if (enteredUser === savedUser && enteredPass === savedPass) {
document.getElementById("login-screen").style.display = "none";
document.querySelector(".bottom-nav").style.display = "flex";
if (document.getElementById("remember-me").checked) {
localStorage.setItem("remember_me", "true");
} else {
localStorage.removeItem("remember_me");
}
showScreen("home-screen");
} else {
alert("Wrong Username or Password!");
}
});
document.getElementById("save-security-btn").addEventListener("click", function() {
let newUser = document.getElementById("sec-username").value.trim();
let newPass = document.getElementById("sec-new-pass").value.trim();
let question = document.getElementById("sec-question").value;
let answer = document.getElementById("sec-answer").value.trim();
if (newUser === "" || newPass === "") {
alert("Please enter new Username and Password!");
return;
}
localStorage.setItem("app_user", newUser);
localStorage.setItem("app_pass", newPass);
localStorage.setItem("app_q", question);
localStorage.setItem("app_a", answer);
alert("Username & Password Updated!");
});
document.getElementById("logout-btn").addEventListener("click", function() {
showScreen("login-screen");
document.querySelector(".bottom-nav").style.display = "none";
});
document.getElementById("forgot-pass-link").addEventListener("click", function() {
let box = document.getElementById("recovery-box");
box.style.display = box.style.display === "none" ? "block" : "none";
});
document.getElementById("recover-btn").addEventListener("click", function() {
let enteredEmail = document.getElementById("rec-email").value.trim().toLowerCase();
let enteredAns = document.getElementById("rec-answer").value.trim().toLowerCase();
let savedEmail = (localStorage.getItem("profile_email") || "").toLowerCase();
let savedAns = (localStorage.getItem("app_a") || "").toLowerCase();
let savedUser = localStorage.getItem("app_user") || "admin";
let savedPass = localStorage.getItem("app_pass") || "1234";
if (savedEmail === "" || savedAns === "") {
alert("Please set your Email & Security Answer in Profile first!");
return;
}
if (enteredEmail === savedEmail && enteredAns === savedAns) {
alert("Verified! Username: " + savedUser + " | Password: " + savedPass);
document.getElementById("recovery-box").style.display = "none";
} else {
alert("Email ID or Security Answer does not match!");
}
});
// Initialize Everything on App Load
function setTodayDates() {
let today = new Date().toISOString().split("T")[0];
document.getElementById("inc-date").value = today;
document.getElementById("exp-date").value = today;
document.getElementById("invest-date").value = today;
document.getElementById("month-filter").value = today.slice(0, 7);
}
function loadProfileData() {
let savedName = localStorage.getItem("profile_name");
let savedEmail = localStorage.getItem("profile_email");
let savedPic = localStorage.getItem("profile_pic");
if (savedName) {
document.getElementById("prof-name").value = savedName;
document.getElementById("profile-greeting").textContent = "Hi, " + savedName + "!";
}
if (savedEmail) document.getElementById("prof-email").value = savedEmail;
if (savedPic) document.getElementById("profile-pic-preview").src = savedPic;
}
setTodayDates();
loadFromDatabase();
loadProfileData();
showReminders();
if (localStorage.getItem("remember_me") === "true") {
document.getElementById("login-user").value = localStorage.getItem("app_user") || "admin";
document.getElementById("login-pass").value = localStorage.getItem("app_pass") || "1234";
document.getElementById("remember-me").checked = true;
}

function deleteListItem(btnElement, dropdownId) {
    let li = btnElement.parentElement;
    let itemName = li.textContent.replace("X", "").trim().toLowerCase();

    if (confirm("Delete '" + itemName + "'?")) {
        li.remove(); // Checklist-la irunthu remove pannum
        let sel = document.getElementById(dropdownId);
        for (let opt of sel.options) {
            if (opt.value.trim().toLowerCase() === itemName) {
                opt.remove(); // Dropdown-la irunthum remove pannum
                break;
            }
        }
    }
}