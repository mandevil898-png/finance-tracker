
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

const FinanceContext = createContext();

function loadData(key, defaultValue) {
  try {
    const savedData = localStorage.getItem(key);
    return savedData ? JSON.parse(savedData) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function FinanceProvider({ children }) {
  // Transactions
  const [transactions, setTransactions] = useState(() =>
    loadData("transactions", [])
  );

  // Savings Goals
  const [goals, setGoals] = useState(() =>
    loadData("savingsGoals", [])
  );

  // Monthly Budgets
  const [budgets, setBudgets] = useState(() =>
    loadData("budgets", [])
  );

  // Save all data whenever it changes
  useEffect(() => {
    localStorage.setItem(
      "transactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(
      "savingsGoals",
      JSON.stringify(goals)
    );
  }, [goals]);

  useEffect(() => {
    localStorage.setItem(
      "budgets",
      JSON.stringify(budgets)
    );
  }, [budgets]);

  // TRANSACTION FUNCTIONS

  function addTransaction(transaction) {
    setTransactions((previous) => [
      ...previous,
      {
        ...transaction,
        id: transaction.id || Date.now().toString(),
        amount: Number(transaction.amount),
      },
    ]);
  }

  function updateTransaction(updatedTransaction) {
    setTransactions((previous) =>
      previous.map((transaction) =>
        transaction.id === updatedTransaction.id
          ? {
              ...updatedTransaction,
              amount: Number(updatedTransaction.amount),
            }
          : transaction
      )
    );
  }

  function deleteTransaction(id) {
    setTransactions((previous) =>
      previous.filter((transaction) => transaction.id !== id)
    );
  }

  // SAVINGS GOAL FUNCTIONS

  function addGoal(goal) {
    setGoals((previous) => [
      ...previous,
      {
        ...goal,
        id: goal.id || Date.now().toString(),
        targetAmount: Number(goal.targetAmount) || 0,
        currentAmount: Number(goal.currentAmount) || 0,
      },
    ]);
  }

  function updateGoal(updatedGoal) {
    setGoals((previous) =>
      previous.map((goal) =>
        goal.id === updatedGoal.id ? updatedGoal : goal
      )
    );
  }

  function deleteGoal(id) {
    setGoals((previous) =>
      previous.filter((goal) => goal.id !== id)
    );
  }

  // BUDGET FUNCTIONS

  function addBudget(budget) {
    setBudgets((previous) => [
      ...previous,
      {
        ...budget,
        id: budget.id || Date.now().toString(),
        amount: Number(budget.amount) || 0,
      },
    ]);
  }

  function updateBudget(updatedBudget) {
    setBudgets((previous) =>
      previous.map((budget) =>
        budget.id === updatedBudget.id
          ? updatedBudget
          : budget
      )
    );
  }

  function deleteBudget(id) {
    setBudgets((previous) =>
      previous.filter((budget) => budget.id !== id)
    );
  }

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,

        goals,
        addGoal,
        updateGoal,
        deleteGoal,

        budgets,
        addBudget,
        updateBudget,
        deleteBudget,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);

  if (!context) {
    throw new Error(
      "useFinance must be used inside FinanceProvider"
    );
  }

  return context;
}
