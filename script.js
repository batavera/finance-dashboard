const transactionList = document.getElementById("transactionList");
const incomeAmount = document.getElementById("incomeAmount");
const expenseAmount = document.getElementById("expenseAmount");
const balanceAmount = document.getElementById("balanceAmount");

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeSelect = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const filterButtons = document.querySelectorAll(".filter-btn");
const submitButton = document.querySelector(".btn-submit");
const cancelButton = document.getElementById("cancelEdit");

let transactions = [];

let editingId = null;
let currentFilter = "todas";

function generateId() {
  if (transactions.length === 0) return 1;

  const maxId = Math.max(...transactions.map(t => t.id));
  return maxId + 1;
}

function formatCurrency(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function cancelEdit() {
  editingId = null;
  clearForm();
  submitButton.textContent = "Adicionar Transação";
  transactionForm.style.border = "none";
}

function clearForm() {
  transactionForm.reset();
}

function saveToLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function loadFromLocalStorage() {
  const data = localStorage.getItem("transactions");

  if (data) {
    transactions = JSON.parse(data);
  }
}

function renderTransactions() {
  transactionList.innerHTML = "";

  let filteredTransactions = transactions;

  if (currentFilter === "entrada") {
    filteredTransactions = transactions.filter(t => t.tipo === "entrada");
  } else if (currentFilter === "saida") {
    filteredTransactions = transactions.filter(t => t.tipo === "saida");
  }

  filteredTransactions.forEach((transaction) => {
    const li = document.createElement("li");
    li.classList.add("transaction-item");

    const sinal = transaction.tipo === "entrada" ? "+" : "-";
    
    li.innerHTML = `
      <div class="transaction-info">
        <h3>${transaction.descricao}</h3>
        <p>Categoria: ${transaction.categoria}</p>
        <p>Data: ${transaction.data}</p>
      </div>

      <div class="transaction-amount ${transaction.tipo}">
        ${sinal} ${formatCurrency(transaction.valor)}
      </div>

      <div class="transaction-actions">
        <button class="btn-edit" data-id="${transaction.id}">Editar</button>
        <button class="btn-delete" data-id="${transaction.id}">Excluir</button>
      </div>
    `;

    const editButton = li.querySelector(".btn-edit");
    const deleteButton = li.querySelector(".btn-delete");

    editButton.addEventListener("click", () => {
      const transactionId = Number(editButton.dataset.id);
      startEditTransaction(transactionId);
    });

    deleteButton.addEventListener("click", () => {
      const transactionId = Number(deleteButton.dataset.id);
      deleteTransaction(transactionId);
    });

    transactionList.appendChild(li);
  });
}

function updateSummary() {
  const income = transactions
    .filter((transaction) => transaction.tipo === "entrada")
    .reduce((total, transaction) => total + transaction.valor, 0);

  const expense = transactions
    .filter((transaction) => transaction.tipo === "saida")
    .reduce((total, transaction) => total + transaction.valor, 0);

  const balance = income - expense;

  incomeAmount.textContent = formatCurrency(income);
  expenseAmount.textContent = formatCurrency(expense);
  balanceAmount.textContent = formatCurrency(balance);
}

function addTransaction(event) {
  event.preventDefault();

  const descricao = descriptionInput.value.trim();
  const valor = parseFloat(amountInput.value);
  const tipo = typeSelect.value;
  const categoria = categoryInput.value.trim();
  const data = dateInput.value;

  if (!descricao || isNaN(valor) || !tipo || !categoria || !data) {
    alert("Por favor, preencha todos os campos corretamente.");
    return;
  }
  
  if (valor <= 0) {
    alert("O valor deve ser maior que zero.");
    return;
  }

  if (editingId !== null) {
    const index = transactions.findIndex((t) => t.id === editingId);

  if (index !== -1) {
    transactions[index] = {
      id: editingId,
      descricao,
      valor,
      tipo,
      categoria,
      data
    };
  }

  editingId = null;
  submitButton.textContent = "Adicionar Transação";
  transactionForm.style.border = "none"; 
  saveToLocalStorage();
}
   else {
    const newTransaction = {
      id: generateId(),
      descricao,
      valor,
      tipo,
      categoria,
      data
    };

    transactions.push(newTransaction);
    saveToLocalStorage();
  }

  clearForm();
  renderTransactions();
  updateSummary();
}

function deleteTransaction(id) {
  const confirmDelete = confirm("Tem certeza que deseja excluir esta transação?");

  if (!confirmDelete) return;

  transactions = transactions.filter((transaction) => transaction.id !== id);

  saveToLocalStorage();
  renderTransactions();
  updateSummary();
}

function startEditTransaction(id) {
  const transaction = transactions.find((t) => t.id === id);

  if (!transaction) return;

  descriptionInput.value = transaction.descricao;
  amountInput.value = transaction.valor;
  typeSelect.value = transaction.tipo;
  categoryInput.value = transaction.categoria;
  dateInput.value = transaction.data;
  submitButton.textContent = "Salvar edição";
  transactionForm.style.border = "2px solid #f59e0b";

  editingId = id;

  transactionForm.scrollIntoView({ behavior: "smooth" });
}

function handleFilter(filter) {
  currentFilter = filter;

  renderTransactions();
  updateActiveFilterButton();
}

function updateActiveFilterButton() {
  filterButtons.forEach((button) => {
    button.classList.remove("active");

    if (button.dataset.filter === currentFilter) {
      button.classList.add("active");
    }
  });
}

function init() {
  loadFromLocalStorage();

  renderTransactions();
  updateSummary();

  transactionForm.addEventListener("submit", addTransaction);

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      handleFilter(filter);
    });
  });

  cancelButton.addEventListener("click", cancelEdit);
}

init();