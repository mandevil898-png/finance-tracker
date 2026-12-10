
import { useState } from "react";
import { Plus, Trash2, Pencil, Wallet, X } from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import "./Budgets.css";

const categories = [
  "Food",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Education",
  "Healthcare",
  "Bills",
  "Others",
];

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function Budgets() {
  const { budgets, addBudget, updateBudget, deleteBudget, transactions } =
    useFinance();

  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}`;

  const emptyForm = {
    category: "Food",
    amount: "",
    month: currentMonth,
  };

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.amount || Number(form.amount) <= 0) {
      alert("Please enter a valid budget amount.");
      return;
    }

    const existingBudget = budgets.find(
      (budget) =>
        budget.category === form.category &&
        budget.month === form.month &&
        budget.id !== editingId
    );

    if (existingBudget) {
      alert("A budget for this category and month already exists.");
      return;
    }

    const budgetData = {
      ...form,
      amount: Number(form.amount),
    };

    if (editingId) {
      updateBudget({
        ...budgetData,
        id: editingId,
      });
    } else {
      addBudget(budgetData);
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(budget) {
    setForm({
      category: budget.category,
      amount: String(budget.amount),
      month: budget.month,
    });

    setEditingId(budget.id);
    setShowForm(true);
  }

  function handleDelete(id) {
    if (window.confirm("Delete this budget?")) {
      deleteBudget(id);
    }
  }

  function getSpent(category, month) {
    return transactions
      .filter(
        (transaction) =>
          transaction.type === "expense" &&
          transaction.category === category &&
          transaction.date?.slice(0, 7) === month
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0
      );
  }

  const visibleBudgets = budgets.filter(
    (budget) => budget.month === selectedMonth
  );

  const totalBudget = visibleBudgets.reduce(
    (total, budget) => total + Number(budget.amount || 0),
    0
  );

  const totalSpent = visibleBudgets.reduce(
    (total, budget) =>
      total + getSpent(budget.category, budget.month),
    0
  );

  const remaining = totalBudget - totalSpent;

  return (
    <div className="budgets-page">
      <div className="budgets-heading">
        <div>
          <p className="budgets-eyebrow">FINANCIAL PLANNING</p>
          <h1>Budget Management</h1>
          <p className="budgets-subtitle">
            Set spending limits and stay in control of your money.
          </p>
        </div>

        <button
          className="budget-add-btn"
          onClick={() => {
            setForm({ ...emptyForm, month: selectedMonth });
            setEditingId(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Budget
        </button>
      </div>

      <div className="budget-filter">
        <label>Select Month</label>
        <input
          type="month"
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(event.target.value)}
        />
      </div>

      <div className="budget-summary">
        <div className="budget-summary-card">
          <div className="budget-icon purple">
            <Wallet size={21} />
          </div>
          <p>Total Budget</p>
          <h2>{currency(totalBudget)}</h2>
        </div>

        <div className="budget-summary-card">
          <div className="budget-icon orange">
            <Wallet size={21} />
          </div>
          <p>Total Spent</p>
          <h2>{currency(totalSpent)}</h2>
        </div>

        <div className="budget-summary-card">
          <div className="budget-icon green">
            <Wallet size={21} />
          </div>
          <p>Remaining Budget</p>
          <h2>{currency(remaining)}</h2>
        </div>
      </div>

      {showForm && (
        <div className="budget-form-panel">
          <div className="budget-form-heading">
            <div>
              <h2>{editingId ? "Edit Budget" : "Create New Budget"}</h2>
              <p>Enter your spending limit for a category.</p>
            </div>

            <button
              className="budget-close-btn"
              onClick={() => setShowForm(false)}
              type="button"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="budget-form-grid">
              <div className="budget-field">
                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="budget-field">
                <label>Monthly Budget (₹)</label>
                <input
                  type="number"
                  name="amount"
                  placeholder="Enter amount"
                  min="1"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="budget-field">
                <label>Month</label>
                <input
                  type="month"
                  name="month"
                  value={form.month}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="budget-form-actions">
              <button
                type="button"
                className="budget-cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </button>

              <button type="submit" className="budget-save-btn">
                {editingId ? "Save Changes" : "Create Budget"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="budget-list-panel">
        <div className="budget-list-heading">
          <div>
            <h2>Your Budgets</h2>
            <p>Monitor your category-wise spending.</p>
          </div>
        </div>

        {visibleBudgets.length > 0 ? (
          <div className="budget-list">
            {visibleBudgets.map((budget) => {
              const spent = getSpent(budget.category, budget.month);
              const percentage =
                budget.amount > 0
                  ? (spent / budget.amount) * 100
                  : 0;

              const exceeded = spent > budget.amount;

              return (
                <div className="budget-item" key={budget.id}>
                  <div className="budget-item-top">
                    <div>
                      <h3>{budget.category}</h3>
                      <p>
                        {currency(spent)} spent of{" "}
                        {currency(budget.amount)}
                      </p>
                    </div>

                    <div className="budget-item-actions">
                      <button
                        onClick={() => handleEdit(budget)}
                        title="Edit budget"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(budget.id)}
                        title="Delete budget"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="budget-progress-track">
                    <div
                      className={`budget-progress-fill ${
                        exceeded ? "budget-exceeded" : ""
                      }`}
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                      }}
                    />
                  </div>

                  <div className="budget-item-bottom">
                    <span>{percentage.toFixed(1)}% used</span>
                    <span className={exceeded ? "over-budget" : ""}>
                      {exceeded
                        ? `${currency(spent - budget.amount)} over budget`
                        : `${currency(budget.amount - spent)} remaining`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="budget-empty">
            <Wallet size={35} />
            <h3>No budgets for this month</h3>
            <p>
              Create a budget to start tracking your spending.
            </p>
            <button
              className="budget-add-btn"
              onClick={() => {
                setForm({ ...emptyForm, month: selectedMonth });
                setEditingId(null);
                setShowForm(true);
              }}
            >
              <Plus size={17} />
              Create Your First Budget
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Budgets;
