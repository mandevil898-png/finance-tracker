
import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { useFinance } from "../context/FinanceContext";
import { currency } from "../utils/finance";
import "./Reports.css";

function Reports() {
  const { transactions = [] } = useFinance();

  const incomeTransactions = transactions.filter(
    (t) => t.type === "income"
  );

  const expenseTransactions = transactions.filter(
    (t) => t.type === "expense"
  );

  const totalIncome = incomeTransactions.reduce(
    (total, t) => total + Number(t.amount || 0),
    0
  );

  const totalExpenses = expenseTransactions.reduce(
    (total, t) => total + Number(t.amount || 0),
    0
  );

  const netSavings = totalIncome - totalExpenses;

  const savingsRate =
    totalIncome > 0
      ? ((netSavings / totalIncome) * 100).toFixed(1)
      : 0;

  // Monthly income and expense data
  const monthlyData = {};

  transactions.forEach((t) => {
    if (!t.date) return;

    const date = new Date(t.date);
    if (Number.isNaN(date.getTime())) return;

    const month = date.toLocaleString("en-IN", {
      month: "short",
      year: "2-digit",
    });

    if (!monthlyData[month]) {
      monthlyData[month] = {
        month,
        income: 0,
        expenses: 0,
      };
    }

    if (t.type === "income") {
      monthlyData[month].income += Number(t.amount || 0);
    } else if (t.type === "expense") {
      monthlyData[month].expenses += Number(t.amount || 0);
    }
  });

  const monthlyChartData = Object.values(monthlyData).slice(-6);

  // Expense category breakdown
  const categoryData = {};

  expenseTransactions.forEach((t) => {
    const category = t.category || "Others";

    categoryData[category] =
      (categoryData[category] || 0) + Number(t.amount || 0);
  });

  const expenseChartData = Object.entries(categoryData).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  const COLORS = [
    "#8065e9",
    "#45b7d1",
    "#f4a261",
    "#e76f91",
    "#64c9a6",
    "#e9c46a",
    "#9b8afb",
    "#718096",
  ];

  // Recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="reports-page">

      {/* Page Header */}
      <div className="reports-header">
        <div>
          <h1>Financial Reports</h1>
          <p>
            Understand your financial activity and spending habits.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="reports-summary">

        <div className="reports-card">
          <p>Total Income</p>
          <h2>{currency(totalIncome)}</h2>
          <span className="report-positive">
            Your total earnings
          </span>
        </div>

        <div className="reports-card">
          <p>Total Expenses</p>
          <h2>{currency(totalExpenses)}</h2>
          <span className="report-negative">
            Your total spending
          </span>
        </div>

        <div className="reports-card">
          <p>Net Savings</p>
          <h2>{currency(netSavings)}</h2>
          <span className="report-neutral">
            Income minus expenses
          </span>
        </div>

        <div className="reports-card">
          <p>Savings Rate</p>
          <h2>{savingsRate}%</h2>
          <span className="report-neutral">
            Percentage of income saved
          </span>
        </div>

      </div>

      {/* Charts Section */}
      <div className="reports-charts">

        {/* Income vs Expenses */}
        <div className="reports-chart-card">
          <div className="reports-section-heading">
            <div>
              <h2>Income vs Expenses</h2>
              <p>Monthly comparison of your finances</p>
            </div>
          </div>

          {monthlyChartData.length === 0 ? (
            <div className="reports-no-data">
              No transaction data available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={monthlyChartData}
                margin={{
                  top: 15,
                  right: 10,
                  left: 5,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#39354f"
                />

                <XAxis
                  dataKey="month"
                  stroke="#aaa5bd"
                />

                <YAxis
                  stroke="#aaa5bd"
                />

                <Tooltip
                  formatter={(value) => currency(value)}
                  contentStyle={{
                    backgroundColor: "#242238",
                    border: "1px solid #39354f",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />

                <Legend />

                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#64c9a6"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#e76f91"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Expense Breakdown */}
        <div className="reports-chart-card">
          <div className="reports-section-heading">
            <div>
              <h2>Expense Breakdown</h2>
              <p>Spending across different categories</p>
            </div>
          </div>

          {expenseChartData.length === 0 ? (
            <div className="reports-no-data">
              No expense data available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={95}
                  innerRadius={48}
                  paddingAngle={3}
                  label
                >
                  {expenseChartData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => currency(value)}
                  contentStyle={{
                    backgroundColor: "#242238",
                    border: "1px solid #39354f",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

      {/* Recent Transactions */}
      <div className="reports-transactions-card">

        <div className="reports-section-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Your latest financial activities</p>
          </div>

          <span className="reports-count">
            {recentTransactions.length} Transactions
          </span>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="reports-no-data">
            No transactions available yet.
          </div>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map((t) => (
                  <tr key={t.id}>
                    <td>
                      {t.description || "Transaction"}
                    </td>

                    <td>
                      {t.category || "Others"}
                    </td>

                    <td>
                      {t.date || "-"}
                    </td>

                    <td>
                      <span
                        className={
                          t.type === "income"
                            ? "report-type-income"
                            : "report-type-expense"
                        }
                      >
                        {t.type}
                      </span>
                    </td>

                    <td
                      className={
                        t.type === "income"
                          ? "report-amount-income"
                          : "report-amount-expense"
                      }
                    >
                      {t.type === "income" ? "+" : "-"}
                      {currency(Number(t.amount || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
}

export default Reports;
