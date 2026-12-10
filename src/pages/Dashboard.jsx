
import { useMemo, useState } from "react";
import {
  Search,
  Bell,
  Headphones,
  CircleHelp,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingBag,
  Utensils,
  Car,
  GraduationCap,
  Receipt,
  Wallet
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

import { useFinance } from "../context/FinanceContext";
import { currency } from "../utils/finance";
import "./Dashboard.css";

const COLORS = [
  "#2639e9",
  "#c21848",
  "#b5a600",
  "#8500c9",
  "#19a47b",
  "#ed874e"
];

const categoryIcons = {
  Food: Utensils,
  Travel: Car,
  Shopping: ShoppingBag,
  Education: GraduationCap,
  Bills: Receipt,
  Salary: Wallet
};

function Dashboard({ onNavigate }) {
  const { transactions } = useFinance();
  const [search, setSearch] = useState("");

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const monthlyTransactions = transactions.filter(item => {
    const date = new Date(item.date + "T00:00:00");
    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    );
  });

  const income = monthlyTransactions
    .filter(item => item.type === "Income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const expenses = monthlyTransactions
    .filter(item => item.type === "Expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Overall balance using all transactions
  const totalIncome = transactions
    .filter(item => item.type === "Income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpenses = transactions
    .filter(item => item.type === "Expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const balance = totalIncome - totalExpenses;

  // Category-wise expenses for the current month
  const categoryData = useMemo(() => {
    const totals = {};

    monthlyTransactions
      .filter(item => item.type === "Expense")
      .forEach(item => {
        totals[item.category] =
          (totals[item.category] || 0) + Number(item.amount);
      });

    return Object.entries(totals).map(([name, value]) => ({
      name,
      value
    }));
  }, [monthlyTransactions]);

  // Daily spending for the current month
  const spendingData = useMemo(() => {
    const days = [];

    for (let day = 1; day <= today.getDate(); day++) {
      const amount = monthlyTransactions
        .filter(item => {
          const date = new Date(item.date + "T00:00:00");
          return (
            date.getDate() === day &&
            item.type === "Expense"
          );
        })
        .reduce((total, item) => total + Number(item.amount), 0);

      days.push({
        day: String(day),
        amount
      });
    }

    return days;
  }, [monthlyTransactions, today]);

  const recentTransactions = [...transactions]
    .filter(item => {
      const searchText = search.toLowerCase();

      return (
        item.description.toLowerCase().includes(searchText) ||
        item.category.toLowerCase().includes(searchText) ||
        item.type.toLowerCase().includes(searchText)
      );
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const formatAmount = value =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  return (
    <div className="dashboard">

      {/* TOP HEADER */}
      <header className="dashboard-topbar">
        <div className="dashboard-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="topbar-actions">
          <button title="Support"><Headphones size={20} /></button>
          <button title="Help"><CircleHelp size={20} /></button>
          <button title="Notifications"><Bell size={20} /></button>
        </div>
      </header>

      <div className="dashboard-content">

        {/* LEFT COLUMN */}
        <section className="dashboard-left">

          <div className="section-title">
            <h1>My Overview</h1>
            <span className="today-label">
              {today.toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric"
              })}
            </span>
          </div>

          {/* BALANCE CARD */}
          <div className="balance-card">
            <div className="balance-card-top">
              <span>Available Balance</span>
              <Wallet size={23} />
            </div>

            <h2>{currency(balance)}</h2>

            <div className="balance-card-bottom">
              <span>PERSONAL FINANCE ACCOUNT</span>
              <span>FINORA ✦</span>
            </div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="quick-actions">
            <button onClick={() => onNavigate("Transactions")}>
              <span><Plus size={20} /></span>
              Add Transaction
            </button>
            <button onClick={() => onNavigate("Budgets")}>
              <span><Wallet size={20} /></span>
              View Budgets
            </button>
            <button onClick={() => onNavigate("Savings Goals")}>
              <span><ArrowUpRight size={20} /></span>
              Savings Goals
            </button>
          </div>

          {/* MONTHLY STATISTICS */}
          <div className="monthly-heading">
            <h2>Statistics of Month</h2>
            <span>This month</span>
          </div>

          <div className="statistics-card">
            <div className="statistics-summary">
              <div>
                <p>Total spending</p>
                <h2>{currency(expenses)}</h2>
              </div>
              <div className="spending-indicator">
                <ArrowUpRight size={20} />
                <span>Monthly</span>
              </div>
            </div>

            {monthlyTransactions.some(item => item.type === "Expense") ? (
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={spendingData}>
                  <defs>
                    <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8500c9" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#8500c9" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>

                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "#85818d" }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />

                  <YAxis
                    tick={{ fontSize: 10, fill: "#85818d" }}
                    axisLine={false}
                    tickLine={false}
                    width={55}
                    tickFormatter={value =>
                      value >= 1000 ? `${value / 1000}k` : value
                    }
                  />

                  <Tooltip formatter={value => currency(value)} />

                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#8500c9"
                    strokeWidth={3}
                    fill="url(#spendingGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">
                <p>Your spending graph will appear here.</p>
                <span>Add expenses to see your monthly trend.</span>
              </div>
            )}
          </div>

        </section>

        {/* RIGHT COLUMN */}
        <section className="dashboard-right">

          {/* CATEGORY CHART */}
          <div className="category-card">
            <div className="section-title">
              <h2>Categorized Expenses</h2>
              <button onClick={() => onNavigate("Categories")}>
                All <ArrowUpRight size={17} />
              </button>
            </div>

            {categoryData.length > 0 ? (
              <div className="category-content">
                <div className="category-legend">
                  {categoryData.map((item, index) => (
                    <div className="legend-item" key={item.name}>
                      <span
                        className="legend-dot"
                        style={{ background: COLORS[index % COLORS.length] }}
                      />
                      <span>{item.name}</span>
                      <small>
                        {((item.value / expenses) * 100).toFixed(1)}%
                      </small>
                    </div>
                  ))}
                </div>

                <div className="donut-chart">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="57%"
                        outerRadius="90%"
                        paddingAngle={3}
                        stroke="none"
                      >
                        {categoryData.map((item, index) => (
                          <Cell
                            key={item.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={value => currency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="category-empty">
                <div className="empty-chart-circle">₹</div>
                <p>No expense categories yet.</p>
                <span>Add expenses to see the breakdown.</span>
              </div>
            )}
          </div>

          {/* RECENT TRANSACTIONS */}
          <div className="recent-card">
            <div className="section-title">
              <h2>Recent Transactions</h2>
              <button onClick={() => onNavigate("Transactions")}>
                All <ArrowUpRight size={17} />
              </button>
            </div>

            {recentTransactions.length > 0 ? (
              recentTransactions.map(item => {
                const Icon = categoryIcons[item.category] || Wallet;

                return (
                  <div className="recent-item" key={item.id}>
                    <div className={`recent-icon ${item.type.toLowerCase()}`}>
                      <Icon size={19} />
                    </div>

                    <div className="recent-info">
                      <strong>{item.description}</strong>
                      <small>
                        {item.category} · {item.date}
                      </small>
                    </div>

                    <div className={
                      item.type === "Income" ? "recent-income" : "recent-expense"
                    }>
                      {item.type === "Income" ? "+" : "-"}
                      {formatAmount(item.amount)}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="recent-empty">
                <p>No transactions available.</p>
                <button onClick={() => onNavigate("Transactions")}>
                  <Plus size={16} /> Add transaction
                </button>
              </div>
            )}
          </div>

        </section>
      </div>
    </div>
  );
}

export default Dashboard;
