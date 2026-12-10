import { useMemo, useState } from "react";
import { Search, Filter, Tags, TrendingUp, Wallet } from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import "./Categories.css";

const defaultCategories = [
  "Food",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Education",
  "Healthcare",
  "Bills",
  "Others",
];

const categoryColors = [
  "#8b5cf6",
  "#3b82f6",
  "#ec4899",
  "#f59e0b",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#94a3b8",
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function Categories() {
  const finance = useFinance();
  const transactions = finance?.transactions || [];

  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("all");

  // Only expense transactions are included in category spending.
  const expenses = transactions.filter(
    (transaction) =>
      String(transaction.type || "").toLowerCase() === "expense"
  );

  const months = [
    ...new Set(
      expenses
        .map((transaction) => transaction.date?.slice(0, 7))
        .filter(Boolean)
    ),
  ].sort().reverse();

  const filteredExpenses = expenses.filter((transaction) => {
    const matchesSearch =
      (transaction.category || "Others")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (transaction.description || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesMonth =
      selectedMonth === "all" ||
      transaction.date?.slice(0, 7) === selectedMonth;

    return matchesSearch && matchesMonth;
  });

  const categoryTotals = useMemo(() => {
    return defaultCategories.map((category, index) => {
      const categoryExpenses = filteredExpenses.filter(
        (transaction) =>
          (transaction.category || "Others").toLowerCase() ===
          category.toLowerCase()
      );

      const total = categoryExpenses.reduce(
        (sum, transaction) => sum + Number(transaction.amount || 0),
        0
      );

      return {
        name: category,
        total,
        count: categoryExpenses.length,
        color: categoryColors[index],
      };
    });
  }, [filteredExpenses]);

  const totalExpenses = filteredExpenses.reduce(
    (sum, transaction) => sum + Number(transaction.amount || 0),
    0
  );

  const activeCategories = categoryTotals.filter(
    (category) => category.total > 0
  ).length;

  return (
    <div className="categories-page">
      <div className="categories-heading">
        <div>
          <p className="categories-eyebrow">YOUR FINANCES</p>
          <h1>Categories</h1>
          <p className="categories-subtitle">
            Understand where your money goes.
          </p>
        </div>

        <div className="categories-date">
          <Filter size={16} />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="all">All months</option>
            {months.map((month) => (
              <option key={month} value={month}>
                {new Date(`${month}-01`).toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="category-summary">
        <div className="category-summary-card category-summary-main">
          <div className="summary-icon">
            <Wallet size={21} />
          </div>
          <p>Total Expenses</p>
          <h2>{formatCurrency(totalExpenses)}</h2>
          <span>Based on your recorded transactions</span>
        </div>

        <div className="category-summary-card">
          <div className="summary-icon purple-icon">
            <Tags size={21} />
          </div>
          <p>Active Categories</p>
          <h2>{activeCategories}</h2>
          <span>Categories with recorded spending</span>
        </div>

        <div className="category-summary-card">
          <div className="summary-icon green-icon">
            <TrendingUp size={21} />
          </div>
          <p>Total Transactions</p>
          <h2>{filteredExpenses.length}</h2>
          <span>Expense records in this view</span>
        </div>
      </div>

      <div className="categories-content">
        <section className="categories-panel">
          <div className="categories-panel-heading">
            <div>
              <h2>Expense Categories</h2>
              <p>Your spending grouped by category</p>
            </div>
          </div>

          <div className="categories-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search categories or descriptions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="category-list">
            {categoryTotals
              .filter((category) =>
                category.name.toLowerCase().includes(search.toLowerCase())
              )
              .map((category) => {
                const percentage =
                  totalExpenses > 0
                    ? (category.total / totalExpenses) * 100
                    : 0;

                return (
                  <div className="category-item" key={category.name}>
                    <div
                      className="category-color-dot"
                      style={{ background: category.color }}
                    />

                    <div className="category-item-details">
                      <div className="category-item-top">
                        <strong>{category.name}</strong>
                        <strong>{formatCurrency(category.total)}</strong>
                      </div>

                      <div className="category-progress-track">
                        <div
                          className="category-progress-fill"
                          style={{
                            width: `${percentage}%`,
                            background: category.color,
                          }}
                        />
                      </div>

                      <div className="category-item-bottom">
                        <span>{category.count} transactions</span>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>

        <section className="categories-panel category-insights">
          <h2>Spending Insights</h2>
          <p className="panel-description">
            A quick look at your spending habits.
          </p>

          {totalExpenses > 0 ? (
            <>
              <div className="insight-total">
                <span>Total spending</span>
                <strong>{formatCurrency(totalExpenses)}</strong>
              </div>

              {categoryTotals
                .filter((category) => category.total > 0)
                .sort((a, b) => b.total - a.total)
                .slice(0, 4)
                .map((category, index) => (
                  <div className="insight-row" key={category.name}>
                    <span>
                      <i style={{ background: category.color }} />
                      {category.name}
                    </span>
                    <strong>{formatCurrency(category.total)}</strong>
                  </div>
                ))}

              <p className="insight-note">
                Your highest spending category is{" "}
                <strong>
                  {
                    categoryTotals
                      .filter((category) => category.total > 0)
                      .sort((a, b) => b.total - a.total)[0]?.name
                  }
                </strong>.
              </p>
            </>
          ) : (
            <div className="categories-empty">
              <div className="empty-category-icon">
                <Tags size={27} />
              </div>
              <h3>No expense data yet</h3>
              <p>
                Add expense transactions to see your category-wise spending
                breakdown here.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Categories;