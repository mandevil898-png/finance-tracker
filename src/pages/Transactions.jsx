
import { useState } from "react";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  ArrowDownCircle,
  ArrowUpCircle,
  Receipt,
} from "lucide-react";

import { useFinance } from "../context/FinanceContext";
import "./Transactions.css";

const categories = [
  "Food",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Education",
  "Healthcare",
  "Bills",
  "Salary",
  "Freelance",
  "Others",
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function Transactions() {
  const {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useFinance();

  const today = new Date().toISOString().slice(0, 10);

  const emptyForm = {
    type: "expense",
    amount: "",
    category: "Food",
    description: "",
    date: today,
  };

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.amount ||
      Number(form.amount) <= 0 ||
      !form.date ||
      !form.category
    ) {
      alert("Please enter a valid amount, category and date.");
      return;
    }

    const transactionData = {
      ...form,
      amount: Number(form.amount),
    };

    if (editingId) {
      updateTransaction({
        ...transactionData,
        id: editingId,
      });
    } else {
      addTransaction(transactionData);
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(transaction) {
    setForm({
      type: transaction.type,
      amount: String(transaction.amount),
      category: transaction.category,
      description: transaction.description || "",
      date: transaction.date,
    });

    setEditingId(transaction.id);
    setShowForm(true);
  }

  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (confirmed) {
      deleteTransaction(id);
    }
  }

  function cancelForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  const filteredTransactions = transactions
    .filter((item) => {
      const matchesSearch =
        (item.description || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (item.category || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" || item.type === filter;

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="transactions-page">
      <div className="transactions-heading">
        <div>
          <p className="transactions-eyebrow">YOUR FINANCES</p>
          <h1>Transactions</h1>
          <p className="transactions-subtitle">
            Keep track of your income and expenses.
          </p>
        </div>

        <button
          className="add-transaction-btn"
          onClick={() => {
            cancelForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="transaction-summary">
        <div className="transaction-summary-card">
          <div className="transaction-summary-icon income-icon">
            <ArrowUpCircle size={22} />
          </div>
          <p>Total Income</p>
          <h2>{formatCurrency(income)}</h2>
        </div>

        <div className="transaction-summary-card">
          <div className="transaction-summary-icon expense-icon">
            <ArrowDownCircle size={22} />
          </div>
          <p>Total Expenses</p>
          <h2>{formatCurrency(expenses)}</h2>
        </div>

        <div className="transaction-summary-card">
          <div className="transaction-summary-icon balance-icon">
            <Receipt size={22} />
          </div>
          <p>Net Balance</p>
          <h2>{formatCurrency(income - expenses)}</h2>
        </div>
      </div>

      {/* ADD / EDIT FORM */}

      {showForm && (
        <div className="transaction-form-panel">
          <div className="transaction-form-heading">
            <div>
              <h2>
                {editingId ? "Edit Transaction" : "Add New Transaction"}
              </h2>
              <p>Enter the details of your transaction.</p>
            </div>

            <button
              className="close-form-btn"
              onClick={cancelForm}
              type="button"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="transaction-type-selector">
              <button
                type="button"
                className={
                  form.type === "expense"
                    ? "type-option active-expense"
                    : "type-option"
                }
                onClick={() =>
                  setForm((previous) => ({
                    ...previous,
                    type: "expense",
                    category: "Food",
                  }))
                }
              >
                <ArrowDownCircle size={18} />
                Expense
              </button>

              <button
                type="button"
                className={
                  form.type === "income"
                    ? "type-option active-income"
                    : "type-option"
                }
                onClick={() =>
                  setForm((previous) => ({
                    ...previous,
                    type: "income",
                    category: "Salary",
                  }))
                }
              >
                <ArrowUpCircle size={18} />
                Income
              </button>
            </div>

            <div className="transaction-form-grid">
              <div className="form-field">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  name="amount"
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  {categories
                    .filter((category) =>
                      form.type === "income"
                        ? ["Salary", "Freelance", "Others"].includes(category)
                        : category !== "Salary" &&
                          category !== "Freelance"
                    )
                    .map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-field">
                <label>Description</label>
                <input
                  type="text"
                  name="description"
                  placeholder="e.g. Monthly groceries"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="transaction-form-actions">
              <button
                type="button"
                className="cancel-transaction-btn"
                onClick={cancelForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-transaction-btn"
              >
                {editingId ? "Save Changes" : "Add Transaction"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TRANSACTION HISTORY */}

      <div className="transactions-table-panel">
        <div className="transactions-table-heading">
          <div>
            <h2>Transaction History</h2>
            <p>View and manage your recorded transactions.</p>
          </div>

          <div className="transaction-filters">
            <div className="transaction-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="transaction-filter-select"
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
        </div>

        <div className="transactions-table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((item) => (
                  <tr key={item.id}>
                    <td className="transaction-description">
                      {item.description || "No description"}
                    </td>

                    <td>{item.category}</td>

                    <td>{item.date}</td>

                    <td>
                      <span
                        className={
                          item.type === "income"
                            ? "transaction-type income-label"
                            : "transaction-type expense-label"
                        }
                      >
                        {item.type}
                      </span>
                    </td>

                    <td
                      className={
                        item.type === "income"
                          ? "amount-income"
                          : "amount-expense"
                      }
                    >
                      {item.type === "income" ? "+" : "-"}
                      {formatCurrency(item.amount)}
                    </td>

                    <td>
                      <div className="transaction-actions">
                        <button
                          onClick={() => handleEdit(item)}
                          title="Edit transaction"
                          className="edit-transaction-btn"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(item.id)}
                          title="Delete transaction"
                          className="delete-transaction-btn"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="transactions-empty">
                      <Receipt size={32} />
                      <h3>No transactions found</h3>
                      <p>
                        Add your first income or expense to get started.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Transactions;
