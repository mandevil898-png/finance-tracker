
import { useState } from "react";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Tags,
  Wallet,
  PiggyBank,
  ChartNoAxesCombined,
  UserRound,
  Moon,
  Sun,
  CircleHelp,
  Bell,
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Categories from "./pages/Categories";
import Budgets from "./pages/Budgets";
import SavingsGoals from "./pages/SavingsGoals";
import Reports from "./pages/Reports";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [darkMode, setDarkMode] = useState(true);

  const navigation = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Transactions",
      icon: ArrowLeftRight,
    },
    {
      name: "Categories",
      icon: Tags,
    },
    {
      name: "Budgets",
      icon: Wallet,
    },
    {
      name: "Savings Goals",
      icon: PiggyBank,
    },
    {
      name: "Reports",
      icon: ChartNoAxesCombined,
    },
  ];

  function renderPage() {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "Transactions":
        return <Transactions />;

      case "Categories":
        return <Categories />;

      case "Budgets":
        return <Budgets />;

      case "Savings Goals":
        return <SavingsGoals />;

      case "Reports":
        return <Reports />;

      default:
        return <Dashboard />;
    }
  }

  const pageBackground = darkMode
    ? "#171622"
    : "#f2f3fa";

  const sidebarBackground = darkMode
    ? "#211f2d"
    : "#ffffff";

  const textColor = darkMode
    ? "#ffffff"
    : "#252338";

  return (
    <div
      style={{
        ...styles.app,
        background: pageBackground,
        color: textColor,
      }}
    >
      {/* SIDEBAR */}

      <aside
        style={{
          ...styles.sidebar,
          background: sidebarBackground,
          border: darkMode
            ? "1px solid #353143"
            : "1px solid #e6e5ef",
        }}
      >
        <div style={styles.logo}>
          <div style={styles.logoIcon}>
            <Wallet size={23} color="#ffffff" />
          </div>
        </div>

        <div style={styles.navigation}>
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActivePage(item.name)}
                title={item.name}
                style={{
                  ...styles.navButton,
                  background: isActive
                    ? "linear-gradient(135deg, #7165e8, #8b5cf6)"
                    : "transparent",
                  color: isActive
                    ? "#ffffff"
                    : darkMode
                    ? "#aaa6bd"
                    : "#77738b",
                }}
              >
                <Icon size={21} strokeWidth={2} />
              </button>
            );
          })}
        </div>

        <div style={styles.sidebarBottom}>
          <button
            style={{
              ...styles.navButton,
              color: darkMode ? "#aaa6bd" : "#77738b",
            }}
            title="Help"
          >
            <CircleHelp size={21} />
          </button>

          <button
            style={{
              ...styles.navButton,
              color: darkMode ? "#aaa6bd" : "#77738b",
            }}
            title="Profile"
          >
            <UserRound size={21} />
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main style={styles.main}>

        {/* TOP BAR */}

        <header
          style={{
            ...styles.topbar,
            borderBottom: darkMode
              ? "1px solid #302d3d"
              : "1px solid #e1dfeb",
          }}
        >
          <div style={styles.brand}>
            <h2
              style={{
                ...styles.brandName,
                color: textColor,
              }}
            >
              FINORA
            </h2>

            <span style={styles.brandDot}>.</span>
          </div>

          <div style={styles.topbarRight}>
            <span
              style={{
                ...styles.pageName,
                color: darkMode ? "#aaa6bd" : "#77738b",
              }}
            >
              {activePage}
            </span>

            <button
              style={{
                ...styles.topIcon,
                color: textColor,
                background: darkMode ? "#292737" : "#ffffff",
              }}
              title="Notifications"
            >
              <Bell size={19} />
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              style={{
                ...styles.topIcon,
                color: textColor,
                background: darkMode ? "#292737" : "#ffffff",
              }}
              title="Toggle theme"
            >
              {darkMode ? (
                <Sun size={19} />
              ) : (
                <Moon size={19} />
              )}
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <div style={styles.pageContent}>
          {renderPage()}
        </div>

      </main>
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    display: "flex",
    fontFamily: "Inter, Arial, sans-serif",
    transition: "background 0.3s ease, color 0.3s ease",
  },

  sidebar: {
    width: "76px",
    minWidth: "76px",
    height: "calc(100vh - 32px)",
    margin: "16px 0 16px 16px",
    borderRadius: "22px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "20px 0",
    position: "sticky",
    top: "16px",
    boxSizing: "border-box",
  },

  logo: {
    marginBottom: "38px",
  },

  logoIcon: {
    width: "43px",
    height: "43px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #7165e8, #a855f7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  navigation: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    alignItems: "center",
  },

  navButton: {
    width: "46px",
    height: "46px",
    border: "none",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },

  sidebarBottom: {
    marginTop: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  main: {
    flex: 1,
    minWidth: 0,
    padding: "0 24px 24px",
  },

  topbar: {
    height: "76px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "24px",
  },

  brand: {
    display: "flex",
    alignItems: "center",
  },

  brandName: {
    fontSize: "21px",
    fontWeight: "800",
    letterSpacing: "2px",
    margin: 0,
  },

  brandDot: {
    color: "#8b5cf6",
    fontSize: "27px",
    fontWeight: "bold",
  },

  topbarRight: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },

  pageName: {
    fontSize: "13px",
    marginRight: "8px",
  },

  topIcon: {
    width: "40px",
    height: "40px",
    border: "none",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  pageContent: {
    width: "100%",
    maxWidth: "1600px",
    margin: "0 auto",
  },
};

export default App;
