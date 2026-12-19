// ======================
// ====== Elements ======
// ======================
    // Form
const myForm = document.getElementById("myForm");
const descriptionInput = document.getElementById("descriptionInput");
const amountInput = document.getElementById("amountInput");
const categoryInput = document.getElementById("categoryInput");
const dateInput = document.getElementById("dateInput");

const containerAddExpense = document.querySelector(".add-expense");
const btnSaveEdit = document.getElementById("btnSaveEdit");
const containerSaveEdit = document.querySelector(".save-edit");
const btnCancelEdite = document.querySelector(".cancel-edite");
    // Expense List
const containerExpense = document.querySelector(".box-expense");
    // Filters
const filters = document.querySelector(".filters");
const btnsFilter = document.querySelectorAll(".filters button");
    // Search
const searchInput = document.getElementById("searchInput");
    // sorting
const sorting = document.getElementById("sorting");
    // Chart
const ctx = document.getElementById("expenseChart");
    // Empty State
const emptyStateChart = document.querySelector(".empty-state-chart");
const emptyStateBoxExpense = document.querySelector(".empty-state");

// ===================
// ====== State ======
// ===================
    // Initialize States
let boxExpense, stopSearch, expenseChart;
let categoryExpense = "food";
let filterExpense = "all";
let searching = false;
let sortingFilter = "Newest first";
let checkedEdit = false;
    // Initialize UI
displayExpenseDashboard();
resetExpenseForm();
displayChart();
// ====================
// ====== Events ======
// ====================
    // Main Button to add expense and Edit Expense
myForm.addEventListener("submit",(e)=>{
    e.preventDefault();

    if(checkedEdit === true){
        const id = localStorage.getItem("idEdite");
        // Update Expense
        boxExpense = boxExpense.map(expense=>{
            if(expense.id === id) {
                return {
                    ...expense, 
                    amount: Number(amountInput.value),
                    category: categoryInput.value,
                    date: dateInput.value,
                    description: descriptionInput.value
                }
            }

            return expense;
        });
        // Save after Edit
        localStorage.setItem("boxExpense",JSON.stringify(boxExpense));

        resetExpenseForm();
        // Display Expenses
        displayExpenseDashboard();
        // update Chart
        updateChart();

        containerSaveEdit.hidden = true;
        containerAddExpense.hidden = false;
        // Update checked Edit
        checkedEdit = false;
    } else {
        // Add new Expense
        addExpense();
        // Display Expenses
        displayExpenseDashboard();
        resetExpenseForm();
        // Display or update Chart
        if(boxExpense.length === 1){
            displayChart();
        } else {
            updateChart();
        }
    }
});
    // Change Category
categoryInput.addEventListener("change",()=>{
    categoryExpense = categoryInput.value;
});
    // Apply Filter and Saved And add class active on filter
filters.addEventListener("click",(e)=>{
    // add class active on filter
    btnsFilter.forEach(filter=>{
        filter.classList.remove("active");
    });
    e.target.classList.add("active");

    const filter = e.target.closest(".filter");

    if(!filter) return;

    // Get and Save Filter
    filterExpense = filter.dataset.filter;

    displayExpenseDashboard();
});
    // Delete Expense
containerExpense.addEventListener("click",(e)=>{
    const btnDelete = e.target.closest(".btn-delete");

    if(!btnDelete) return;
    // Get Id of expense
    const idExpense = btnDelete.dataset.id;
    // delete expense
    boxExpense = boxExpense.filter(expense=> expense.id !== idExpense);
    // Save update(delete expense)
    localStorage.setItem("boxExpense",JSON.stringify(boxExpense));
    // Call Display Box Expense
    displayExpenseDashboard();

    // Update or destroy Chart
    if(boxExpense.length <= 0){
        expenseChart.destroy();
        ctx.hidden = true;
        emptyStateChart.hidden = false;
    } else {
        ctx.hidden = false;
        emptyStateChart.hidden = true;
        updateChart();
    }
});
    // Get Id Edite Expense and insert data in form
containerExpense.addEventListener("click",(e)=>{
    const btnEdite = e.target.closest(".btn-edite");
    if(!btnEdite) return;
    // Get Id to this edite and saved in storage
    const id = btnEdite.dataset.id;
    localStorage.setItem("idEdite",id);
    // Get all Data is match the id edite
    const expenseEdite = boxExpense.filter(expense => expense.id === id );

    // Scroll to Top form
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
    // Insert Data in inputs
    descriptionInput.value = expenseEdite[0].description;
    amountInput.value = expenseEdite[0].amount;
    categoryInput.value = expenseEdite[0].category; 
    // Update categoryExpense
    categoryExpense = expenseEdite[0].category
    // localStorage.setItem("categoryExpense",expenseEdite[0].category);
    dateInput.value = expenseEdite[0].date;
    // Show Buttons Edite and Hidden button Main Submit
    containerSaveEdit.hidden = false;
    containerAddExpense.hidden = true;
    // Update checked Edit
    checkedEdit = true;
});
    // Cancel Edite reset all data Inputs and buttons and checkEdite
btnCancelEdite.addEventListener("click",()=>{
    resetExpenseForm();
    containerSaveEdit.hidden = true;
    containerAddExpense.hidden = false;
    // Update checked Edit
    checkedEdit = false;
});
    // Search Input
searchInput.addEventListener("input",()=>{
    boxExpense = JSON.parse(localStorage.getItem("boxExpense"));
    // cancel a previously scheduled function execution
    clearTimeout(stopSearch);

    const searchValue = searchInput.value.trim().toLowerCase();
    // Check is Searching or no
    if(searchValue.length > 0) searching = true;
    else searching = false;
    // Get result with Search Base on description
    const resultSearch = boxExpense.filter(expense=> expense.description.toLowerCase().includes(searchValue));
    // Save the Result Search
    localStorage.setItem("resultSearch",JSON.stringify(resultSearch));
    // Display all result is match with search after 250ms
    stopSearch = setTimeout(displayExpenseDashboard, 250);
});
    // sorting (Newest first,Oldest first,Highest amount,Lowest amount)
sorting.addEventListener("change",(e)=>{
    sortingFilter = sorting.value;

    displayExpenseDashboard();
});
// ====================
// ====== Render ======
// ====================
    // Generate Random IDs
function generateId() {
    let id;

    do {
        id = Array.from(
            { length: 4 },
            () => Math.random().toString(36)[2]
        ).join("");
    } while (boxExpense.some(task => task.id === id));

    return id;
};
    // Add Expense
function addExpense() {
    boxExpense.push({
        id: generateId(),
        description: descriptionInput.value.trim(),
        amount: Number(amountInput.value.trim()),
        category: categoryExpense,
        date: dateInput.value,
    });
        // Save Expense
    localStorage.setItem("boxExpense",JSON.stringify(boxExpense));
};
    // Reset Inputs Form
function resetExpenseForm(){
    // Get Date this Day
    let date = Date.now();
    date = new Date(date).toISOString().split("T")[0];

    // reset inputs
    descriptionInput.value = "";
    amountInput.value = "";
    categoryInput.value = "food";
    dateInput.value = date;
    categoryExpense = "food";
};
    // Render Expense
function renderExpense(boxExpense) {
    containerExpense.innerHTML = "";
    boxExpense.forEach(expense => {
        const date = new Date(expense.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
        // Create Div expense
        const divExpense = document.createElement("div");
        divExpense.classList.add("expense");

        // Start transaction header
            // Create Div transaction header
        const divTransHeader = document.createElement("div");
        divTransHeader.classList.add("transaction-header","row","d-flex","align-items-center","justify-content-between");

            // Create Div description
        const divDescription = document.createElement("div");
        divDescription.classList.add("description","col-9");
        divDescription.textContent = expense.description;

            // Create Div Action
        const divAction = document.createElement("div");
        divAction.classList.add("action","d-flex","justify-content-end","col-2");

            // Create Buttons
        const btnDelete = document.createElement("button");
        const btnEdit = document.createElement("button");
        btnEdit.setAttribute("type","button");
        btnEdit.classList.add("btn-edite");
        btnEdit.dataset.id = expense.id;
        btnEdit.innerHTML = `<i class="fa-solid fa-pen me-1"></i>`;

        btnDelete.setAttribute("type","button");
        btnDelete.classList.add("btn-delete");
        btnDelete.dataset.id = expense.id;
        btnDelete.innerHTML = `<i class="fa-solid fa-x"></i>`;

            // Insert Buttons in Action
        divAction.append(btnEdit,btnDelete);

            // Insert divDescription and divAction in Div transaction header
        divTransHeader.append(divDescription,divAction);
        // End transaction header

        // Start transaction details
            // Create Div transaction details
        const divTransDetails = document.createElement("div");
        divTransDetails.classList.add("transaction-details","d-flex","align-items-center","justify-content-between");
            // Create Div Container Category and Amount
        const divContCatgryAmt = document.createElement("div");
        divContCatgryAmt.classList.add("mt-2","d-flex","align-items-center");
        divContCatgryAmt.style.cssText = "column-gap: 0.5rem;";
            // Create Div Category
        const divCategory = document.createElement("div");
        divCategory.classList.add("category",expense.category,"d-inline-block","px-2","py-1","rounded-1");
        divCategory.textContent = expense.category;
            // Create Div Amount
        const divAmount = document.createElement("div");
        divAmount.classList.add("amount");
        divAmount.textContent = `$${expense.amount}`;

            // Insert Category and Amount in divContCatgryAmt
        divContCatgryAmt.append(divCategory,divAmount);

            // Create Element Time
        const time = document.createElement("time");
        time.classList.add("date","mt-2");
        time.textContent = date;

            // Insert divContCatgryAmt and time in divTransDetails
        divTransDetails.append(divContCatgryAmt,time);
        // End transaction details

        // Insert transaction-header and transaction-details in divExpense
        divExpense.append(divTransHeader,divTransDetails);

        // Insert Expense in Container Expense
        containerExpense.append(divExpense);
    });
};
    // Display Box Expense
function displayExpenseDashboard() {
    boxExpense = JSON.parse(localStorage.getItem("boxExpense")) ?? [];

    let copySave = [];
    let resultSearch = JSON.parse(localStorage.getItem("resultSearch"));

    // Check if is not found Expense Stop this Function
    if(!boxExpense) {
        emptyStateBoxExpense.hidden = false;
        emptyStateBoxExpense.textContent = "No expenses yet. Add your first one above.";
        ctx.hidden = true;
        return;
    };

    // Swap between boxExpense and resultSearch
    if(searching === true) {
        copySave = boxExpense;
        boxExpense = resultSearch;
    };

    // filter Category
    const foodExpense = boxExpense.filter(expense=> expense.category === "food");
    const funExpense = boxExpense.filter(expense=> expense.category === "fun");
    const transportExpense = boxExpense.filter(expense=> expense.category === "transport");
    const billsExpense = boxExpense.filter(expense=> expense.category === "bills");
    const otherExpense = boxExpense.filter(expense=> expense.category === "other");
    // Display Box Expense based on filter and Handel Empty State Expense
    if(filterExpense === "all") {
        renderFilteredExpenses(boxExpense,filterExpense);
    }
    else if(filterExpense === "food") {
        renderFilteredExpenses(foodExpense,filterExpense);
    }
    else if(filterExpense === "fun") {
        renderFilteredExpenses(funExpense,filterExpense);
    }
    else if(filterExpense === "transport") {
        renderFilteredExpenses(transportExpense,filterExpense);
    }
    else if(filterExpense === "bills") {
        renderFilteredExpenses(billsExpense,filterExpense);
    }
    else if(filterExpense === "other") {
        renderFilteredExpenses(otherExpense,filterExpense);
    };
    // Reset data is Swaping
    if(searching === true) localStorage.setItem("boxExpense",JSON.stringify(copySave));
};
    // render Filtered Expenses
function renderFilteredExpenses(expenseFilter,filter){
    sortingExpense(expenseFilter);
    renderExpense(expenseFilter);
    if(expenseFilter.length === 0) {
        emptyStateBoxExpense.hidden = false;

        emptyStateBoxExpense.textContent = 
            filter === "all" 
            ? "No expenses yet. Add your first one above."
            :"No expenses match your filters.";
    } else emptyStateBoxExpense.hidden = true;
};
    // Sorting Expense
function sortingExpense(sorting) {
    // const sort = localStorage.getItem("sortingExpense");
    if(sortingFilter === "Newest first") sorting.sort((newest,old)=> old.date.localeCompare(newest.date) || old.amount - newest.amount);
    else if(sortingFilter === "Oldest first") sorting.sort((newest,old)=> newest.date.localeCompare(old.date) || old.amount - newest.amount);
    else if(sortingFilter === "Highest amount") sorting.sort((newest,old)=> old.amount - newest.amount);
    else if(sortingFilter === "Lowest amount") sorting.sort((newest,old)=> newest.amount - old.amount);
};
    // get category and amount 
function calculateExpenses() {
    const expenses = JSON.parse(localStorage.getItem("boxExpense"));

    if(!expenses) return;

    return expenses.reduce((acc, expense) => {

        acc[expense.category] =
            (acc[expense.category] || 0) + expense.amount;

        return acc;

    }, {});
};
    // update Chart
function updateChart(){
    let result = calculateExpenses();
    result =  Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
    expenseChart.data.labels = Object.keys(result).map(category => category.charAt(0).toUpperCase() + category.slice(1));
    expenseChart.data.datasets[0].data = Object.values(result);

    expenseChart.update();
};
    // Display Chart Expense
function displayChart() {
    let result = calculateExpenses();

    if(!result) return;
    result =  Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));

    const labels = Object.keys(result).map(category => category.charAt(0).toUpperCase() + category.slice(1));
    const values = Object.values(result);

    // if not found Expense Show Message emptyState and hidden Chart
    if(labels.length === 0) {
        emptyStateChart.hidden = false;
        ctx.hidden = true;
        return;
    } else {
        emptyStateChart.hidden = true;
        ctx.hidden = false;
        expenseChart = new Chart(ctx,{
            type: "doughnut",
            data: {
                labels: labels,
                datasets:[
                    {
                        label: "Expenses",
                        data: values,
                        backgroundColor: [
                            "#f59e0b",
                            "#ef4444",
                            "#64748b",
                            "#3b82f6",
                            "#a855f7"
                        ],
                        borderColor: "#2563eb",
                        borderWidth: 1,
                        borderRadius: 2,
                        hoverBorderColor: "#fff",
                        hoverOffset: 15,
                    }
                ]
            },
            options:{
                radius: "90%",
                responsive: true,
                maintainAspectRatio: false,
    
                plugins:{
                    legend: {
    
                        labels: {
                            usePointStyle: true,
                            pointStyle: "rectRounded",
                            pointStyleWidth: 30,
                        }
                    },
                    title:{
                        display: true,
                        text: "Expense Tracker",
                    },
                    tooltip:{
                        callbacks:{
                            label: function (context){
                                return `${context.label}: $${context.raw}`
                            }
                        }
                    },
                },
            }
        });
    }
};