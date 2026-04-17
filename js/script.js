const itemData = {
    Food: { "Groceries": 50, "Dining Out": 25, "Coffee": 5, "Snacks": 10, "Fast Food": 12 },
    Transport: { "Gas": 40, "Bus Fare": 2.5, "Taxi/Uber": 15, "Parking": 8, "Train Ticket": 10 },
    Fun: { "Movies": 15, "Gaming": 60, "Concert": 80, "Hobby Supplies": 30, "Streaming Sub": 14 },
    Utilities: { "Electricity": 100, "Water Bill": 40, "Internet": 60, "Phone Plan": 50, "Trash Pickup": 20 }
};

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let myChart = null;

// Select Elements
const form = document.getElementById('expense-form');
const categorySelect = document.getElementById('category');
const itemSelect = document.getElementById('item-name');
const amountInput = document.getElementById('amount');
const list = document.getElementById('transaction-list');
const balanceDisplay = document.getElementById('total-balance');
const themeToggle = document.getElementById('theme-toggle');

// 1. Theme Toggle Logic
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// Load Saved Theme
if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark-mode');

// 2. Dynamic Dropdown & Automatic Price
categorySelect.addEventListener('change', () => {
    const selectedCat = categorySelect.value;
    itemSelect.disabled = false;
    itemSelect.innerHTML = '<option value="" disabled selected>Select Item</option>';
    
    Object.keys(itemData[selectedCat]).forEach(item => {
        const opt = document.createElement('option');
        opt.value = item;
        opt.textContent = item;
        itemSelect.appendChild(opt);
    });
});

itemSelect.addEventListener('change', () => {
    const category = categorySelect.value;
    const item = itemSelect.value;
    amountInput.value = itemData[category][item]; // Sets the price automatically
});

// 3. UI Update Logic
function updateUI() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
    list.innerHTML = '';
    let total = 0;
    const categoryTotals = { Food: 0, Transport: 0, Fun: 0, Utilities: 0 };

    transactions.forEach((t, index) => {
        total += t.amount;
        categoryTotals[t.category] += t.amount;

        const li = document.createElement('li');
        li.className = 'item';
        li.innerHTML = `
            <div><strong>${t.name}</strong><br><small>${t.category}</small></div>
            <div>$${t.amount.toFixed(2)} <button class="delete-btn" onclick="deleteItem(${index})">✕</button></div>
        `;
        list.appendChild(li);
    });

    balanceDisplay.textContent = `$${total.toFixed(2)}`;
    updateChart(categoryTotals);
}

function updateChart(dataValues) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    if (myChart) myChart.destroy();
    myChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(dataValues),
            datasets: [{
                data: Object.values(dataValues),
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0']
            }]
        }
    });
}

// 4. Form Submission
form.addEventListener('submit', (e) => {
    e.preventDefault();
    transactions.push({
        category: categorySelect.value,
        name: itemSelect.value,
        amount: parseFloat(amountInput.value)
    });
    form.reset();
    itemSelect.disabled = true;
    updateUI();
});

window.deleteItem = (index) => {
    transactions.splice(index, 1);
    updateUI();
};

updateUI(); // Initial Run