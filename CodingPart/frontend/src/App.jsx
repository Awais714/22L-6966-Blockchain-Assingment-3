import { useState } from "react";
import { useContract } from "./hooks/useContract";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Transfer from "./pages/Transfer";
import Participants from "./pages/Participants";
import Tracker from "./pages/Tracker";
import { ROLES } from "./utils/constants";
import "./App.css";

const NAV = [
  { id: "dashboard",    label: "Dashboard",    icon: "◈" },
  { id: "products",     label: "Products",     icon: "⬡" },
  { id: "transfer",     label: "Transfer",     icon: "⇄" },
  { id: "tracker",      label: "Track",        icon: "◎" },
  { id: "participants", label: "Participants",  icon: "⬟" },
];

export default function App() {
  const ctx = useContract();
  const [page, setPage] = useState("dashboard");

  const roleInfo = ctx.myInfo ? ROLES[ctx.myInfo.role] : null;

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">⬡</div>
          <div>
            <div className="brand-title">ChainTrace</div>
            <div className="brand-sub">by Awais</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button
              key={n.id}
              className={`nav-item ${page === n.id ? "active" : ""}`}
              onClick={() => setPage(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              <span className="nav-label">{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {ctx.isConnected ? (
            <div className="wallet-info">
              <div className="wallet-dot connected" />
              <div>
                <div className="wallet-addr">{ctx.account?.slice(0,6)}…{ctx.account?.slice(-4)}</div>
                {roleInfo && (
                  <div className="wallet-role" style={{ color: roleInfo.color }}>
                    {roleInfo.label}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <button className="connect-btn" onClick={ctx.connect} disabled={ctx.loading}>
              {ctx.loading ? "Connecting…" : "Connect Wallet"}
            </button>
          )}
          <div className="network-badge">Polygon Amoy</div>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        <header className="top-bar">
          <div className="top-bar-left">
            <h1 className="page-title">
              {NAV.find(n => n.id === page)?.label}
            </h1>
            <span className="page-sub">Supply Chain Management DApp</span>
          </div>
          <div className="top-bar-right">
            <span className="author-tag">✦ Awais</span>
            {ctx.txPending && (
              <div className="tx-pending">
                <span className="spinner" />
                Tx Pending…
              </div>
            )}
          </div>
        </header>

        {ctx.error && (
          <div className="alert error">
            <span>⚠</span> {ctx.error}
          </div>
        )}

        {!ctx.isConnected && page !== "tracker" ? (
          <div className="connect-prompt">
            <div className="connect-hex">⬡</div>
            <h2>Connect Your Wallet</h2>
            <p>Connect MetaMask to interact with the Polygon Amoy supply chain contract.</p>
            <button className="connect-btn-lg" onClick={ctx.connect} disabled={ctx.loading}>
              {ctx.loading ? "Connecting…" : "Connect MetaMask"}
            </button>
            <p className="hint">Make sure you're on Polygon Amoy Testnet</p>
          </div>
        ) : (
          <div className="page-content">
            {page === "dashboard"    && <Dashboard    ctx={ctx} setPage={setPage} />}
            {page === "products"     && <Products     ctx={ctx} />}
            {page === "transfer"     && <Transfer     ctx={ctx} />}
            {page === "tracker"      && <Tracker      ctx={ctx} />}
            {page === "participants" && <Participants  ctx={ctx} />}
          </div>
        )}
      </main>
    </div>
  );
}
