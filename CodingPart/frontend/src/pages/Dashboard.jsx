import { useState, useEffect } from "react";
import { ROLES, STATUSES } from "../utils/constants";

export default function Dashboard({ ctx, setPage }) {
  const [total,        setTotal]        = useState(0);
  const [participants, setParticipants] = useState([]);
  const [recentProds,  setRecentProds]  = useState([]);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    if (!ctx.contract) return;
    (async () => {
      setLoading(true);
      try {
        const t  = await ctx.getTotalProducts();
        const ps = await ctx.getParticipants();
        setTotal(t);
        setParticipants(ps);

        // Load last 5 products
        const ids = [];
        for (let i = t; i >= Math.max(1, t - 4); i--) ids.push(i);
        const prods = await Promise.all(ids.map(id => ctx.getProduct(id)));
        setRecentProds(prods.filter(Boolean));
      } finally {
        setLoading(false);
      }
    })();
  }, [ctx.contract]);

  const roleCount = (role) => participants.filter(p => p.role === role && p.active).length;
  const myRole = ctx.myInfo ? ROLES[ctx.myInfo.role] : null;

  const STATS = [
    { icon: "⬡", value: total,           label: "Total Products",  color: "#8b5cf6" },
    { icon: "⬟", value: participants.length, label: "Participants", color: "#38bdf8" },
    { icon: "🏭", value: roleCount(1),    label: "Manufacturers",   color: "#8b5cf6" },
    { icon: "🚚", value: roleCount(2),    label: "Distributors",    color: "#38bdf8" },
    { icon: "🏪", value: roleCount(3),    label: "Retailers",       color: "#34d399" },
    { icon: "👤", value: roleCount(4),    label: "Customers",       color: "#fbbf24" },
  ];

  return (
    <div className="gap-24">

      {/* Welcome */}
      <div className="card" style={{ background: "linear-gradient(135deg, #1a1d28, #1f1535)", borderColor: "#3a2d6e" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 13, color: "#9b7de8", fontWeight: 700, letterSpacing: "0.08em", marginBottom: 6 }}>
              SUPPLY CHAIN MANAGEMENT DAPP
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#e8eaf6", marginBottom: 4 }}>
              Welcome, {ctx.myInfo?.name || "Awais"}
            </h2>
            <p style={{ color: "#9499b7", fontSize: 14 }}>
              Transparent. Traceable. Tamper-proof — on Polygon Amoy.
            </p>
          </div>
          {myRole && (
            <div style={{
              background: myRole.bg + "22",
              border: `1px solid ${myRole.color}44`,
              borderRadius: 12,
              padding: "12px 20px",
              textAlign: "center"
            }}>
              <div style={{ fontSize: 28 }}>
                {ctx.myInfo.role === 1 ? "🏭" : ctx.myInfo.role === 2 ? "🚚" : ctx.myInfo.role === 3 ? "🏪" : "👤"}
              </div>
              <div style={{ fontSize: 12, color: myRole.color, fontWeight: 700, marginTop: 4 }}>
                {myRole.label}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div>
        <div className="section-header">
          <div className="section-title">Overview</div>
        </div>
        <div className="grid-3" style={{ marginBottom: 0 }}>
          {STATS.map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div>
                <div className="stat-value" style={{ color: s.color }}>
                  {loading ? "—" : s.value}
                </div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Supply Chain Flow Diagram */}
      <div className="card">
        <div className="card-title">Supply Chain Flow</div>
        <div className="chain-progress">
          {[
            { icon: "🏭", label: "Manufacturer", step: 0 },
            { icon: "🚚", label: "In Transit",   step: 1 },
            { icon: "🏢", label: "Distributor",  step: 2 },
            { icon: "🏪", label: "Retailer",     step: 3 },
            { icon: "✅", label: "Customer",     step: 4 },
          ].map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <div className="chain-step done" style={{ flex: "0 0 auto" }}>
                <div className="chain-step-dot">{s.icon}</div>
                <div className="chain-step-label">{s.label}</div>
              </div>
              {i < 4 && <div className="chain-connector done" />}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Products */}
      <div className="card">
        <div className="section-header" style={{ marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>Recent Products</div>
          <button className="btn btn-outline" style={{ padding: "6px 14px", fontSize: 13 }}
            onClick={() => setPage("products")}>
            View All
          </button>
        </div>

        {loading ? (
          <div className="empty-state"><div className="empty-icon">⬡</div><p>Loading…</p></div>
        ) : recentProds.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⬡</div>
            <p>No products registered yet. Register your first product!</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#ID</th>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Owner</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {recentProds.map(p => {
                  const st = STATUSES[p.status];
                  return (
                    <tr key={p.id}>
                      <td><span className="mono">#{p.id}</span></td>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td>
                        <span className="badge" style={{ background: st.color + "22", color: st.color }}>
                          {st.icon} {st.label}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: 13 }}>{p.ownerName || "—"}</div>
                        <div className="hash">{p.currentOwner.slice(0,8)}…</div>
                      </td>
                      <td className="text-sm text-muted">
                        {new Date(p.updatedAt * 1000).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-title">Quick Actions</div>
        <div className="grid-4">
          {[
            { label: "Register Product", icon: "➕", page: "products", role: 1 },
            { label: "Transfer Product", icon: "⇄",  page: "transfer", role: null },
            { label: "Track Product",    icon: "◎",  page: "tracker",  role: null },
            { label: "Add Participant",  icon: "⬟",  page: "participants", role: 0 },
          ].map((a, i) => (
            <button key={i} className="btn btn-outline btn-full"
              style={{ padding: "14px", flexDirection: "column", gap: "6px", height: "auto" }}
              onClick={() => setPage(a.page)}>
              <span style={{ fontSize: 20 }}>{a.icon}</span>
              <span style={{ fontSize: 12 }}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ textAlign: "center", color: "var(--text3)", fontSize: 12, paddingBottom: 8 }}>
        Supply Chain DApp — Developed by <strong style={{ color: "var(--accent2)" }}>Awais</strong> · Polygon Amoy Testnet
      </div>
    </div>
  );
}
