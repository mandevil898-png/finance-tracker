
import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { currency } from "../utils/finance";
import "./SavingsGoals.css";

function SavingsGoals() {
  const {
    goals = [],
    addGoal,
    updateGoal,
    deleteGoal,
  } = useFinance();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [addAmounts, setAddAmounts] = useState({});

  const totalTarget = goals.reduce(
    (total, goal) => total + Number(goal.targetAmount || 0),
    0
  );

  const totalSaved = goals.reduce(
    (total, goal) => total + Number(goal.currentAmount || 0),
    0
  );

  const totalRemaining = Math.max(totalTarget - totalSaved, 0);

  function resetForm() {
    setName("");
    setTargetAmount("");
    setCurrentAmount("");
    setDeadline("");
    setEditingId(null);
    setShowForm(false);
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || Number(targetAmount) <= 0) {
      alert("Enter a goal name and a valid target amount.");
      return;
    }

    const goal = {
      name: name.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount) || 0,
      deadline,
    };

    if (editingId) {
      updateGoal({ ...goal, id: editingId });
    } else {
      addGoal(goal);
    }

    resetForm();
  }

  function handleEdit(goal) {
    setName(goal.name || "");
    setTargetAmount(goal.targetAmount || "");
    setCurrentAmount(goal.currentAmount || 0);
    setDeadline(goal.deadline || "");
    setEditingId(goal.id);
    setShowForm(true);
  }

  function handleAddMoney(goal) {
    const amount = Number(addAmounts[goal.id]);

    if (!amount || amount <= 0) {
      alert("Enter a valid amount.");
      return;
    }

    updateGoal({
      ...goal,
      currentAmount: Number(goal.currentAmount || 0) + amount,
    });

    setAddAmounts((previous) => ({
      ...previous,
      [goal.id]: "",
    }));
  }

  function handleDelete(id) {
    if (window.confirm("Delete this savings goal?")) {
      deleteGoal(id);
    }
  }

  return (
    <div className="savings-page">
      <div className="savings-header">
        <div>
          <h1>Savings Goals</h1>
          <p>Plan your savings and track your progress.</p>
        </div>

        <button
          className="savings-add-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Create Goal
        </button>
      </div>

      <div className="savings-summary">
        <div className="savings-summary-card">
          <p>Total Target</p>
          <h2>{currency(totalTarget)}</h2>
        </div>

        <div className="savings-summary-card">
          <p>Total Saved</p>
          <h2>{currency(totalSaved)}</h2>
        </div>

        <div className="savings-summary-card">
          <p>Remaining Amount</p>
          <h2>{currency(totalRemaining)}</h2>
        </div>
      </div>

      {showForm && (
        <div className="savings-form-card">
          <h2>{editingId ? "Edit Goal" : "Create New Goal"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="savings-form-grid">
              <div className="savings-field">
                <label>Goal Name</label>
                <input
                  type="text"
                  placeholder="e.g. Buy a laptop"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="savings-field">
                <label>Target Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                />
              </div>

              <div className="savings-field">
                <label>Already Saved (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                />
              </div>

              <div className="savings-field">
                <label>Target Date</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            </div>

            <div className="savings-form-actions">
              <button type="button" onClick={resetForm}>
                Cancel
              </button>

              <button type="submit" className="savings-submit-btn">
                {editingId ? "Save Changes" : "Create Goal"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="savings-goals-heading">
        <h2>Your Goals</h2>
        <span>{goals.length} goals</span>
      </div>

      {goals.length === 0 ? (
        <div className="savings-empty">
          <h3>No savings goals yet</h3>
          <p>Create your first goal to start tracking your savings.</p>
        </div>
      ) : (
        <div className="savings-goals-grid">
          {goals.map((goal) => {
            const target = Number(goal.targetAmount || 0);
            const saved = Number(goal.currentAmount || 0);

            const percentage =
              target > 0
                ? Math.min((saved / target) * 100, 100)
                : 0;

            const remaining = Math.max(target - saved, 0);

            return (
              <div className="savings-goal-card" key={goal.id}>
                <div className="savings-goal-top">
                  <h3>{goal.name}</h3>

                  <div className="savings-goal-actions">
                    <button onClick={() => handleEdit(goal)}>
                      Edit
                    </button>

                    <button onClick={() => handleDelete(goal.id)}>
                      Delete
                    </button>
                  </div>
                </div>

                <div className="savings-progress-info">
                  <span>{currency(saved)} saved</span>
                  <span>{percentage.toFixed(0)}%</span>
                </div>

                <div className="savings-progress-track">
                  <div
                    className="savings-progress-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="savings-goal-amounts">
                  <div>
                    <p>Target</p>
                    <strong>{currency(target)}</strong>
                  </div>

                  <div>
                    <p>Remaining</p>
                    <strong>{currency(remaining)}</strong>
                  </div>
                </div>

                {goal.deadline && (
                  <p className="savings-deadline">
                    Target date: {goal.deadline}
                  </p>
                )}

                {percentage >= 100 ? (
                  <p className="savings-completed">
                    Goal completed!
                  </p>
                ) : (
                  <div className="savings-add-money">
                    <input
                      type="number"
                      min="1"
                      placeholder="Amount to add (₹)"
                      value={addAmounts[goal.id] || ""}
                      onChange={(e) =>
                        setAddAmounts((previous) => ({
                          ...previous,
                          [goal.id]: e.target.value,
                        }))
                      }
                    />

                    <button onClick={() => handleAddMoney(goal)}>
                      Add Money
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SavingsGoals;
