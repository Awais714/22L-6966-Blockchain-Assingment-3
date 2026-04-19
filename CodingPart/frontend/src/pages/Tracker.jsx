import { useState } from "react";
import { STATUSES, ROLES, ROLE_NAMES } from "../utils/constants";

const CHAIN_STEPS = [
  { status: 0, label: "Manufactured",   icon: "🏭", role: "Manufacturer" },
  { status: 1, label: "In Transit",     icon: "🚚", role: "Distributor"  },
  { status: 2, label: "At Distributor", icon: "🏢", role: "Distributor"  },
  { status: 3, label: "At Retailer",    icon: "🏪", role: "Retailer"     },
  { status: 4, label: "Delivered",      icon: "✅", role: "Customer"     },
];

export default function Tracker({ ctx }) {
  const [productId, setProductId] = useState("");
  const [product, setProduct] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const track = async () => {
    if (!productId || !ctx.contract) return;
    setLoading(true);
    setError("");
    try {
      const [p, h] = await Promise.all([
        ctx.getProduct(Number(productId)),
        ctx.getProductHistory(Number(productId)),
      ]);
      if (!p) { setError("Product not found."); setProduct(null); setHistory([]); }
      else { setProduct(p); setHistory(h); }
    } catch { setError("Failed to fetch product."); }
    finally { setLoading(false); }
  };

  const st = product ? STATUSES[product.status] : null;

  return (
    <div className="gap-24">

      {/* Search */}
      <div className="card">
        <div className="card-title">Track Product</div>
        <p style={{ fontSize: 14, color: "var(--text2)", marginBottom: 16 }}>
          Enter a Product ID to view its full supply chain journey and audit trail.
          {!ctx.isConnected && " (Read-only — wallet not required)"}
        </p>
        <div className="row">
          <input className="form-input flex-1"
            type="number" min="1" placeholder="Enter Product ID (e.g. 1)"
            value={productId} onChange={e => setProductId(e.target.value)}
            onKeyDown={e => e.key === "Enter" && track()} />
          <button className="btn btn-primary" onClick={track} disabled={loading || !productId}>
            {loading ? "Searching…" : "◎ Track"}
          </button>
        </div>
        {error && (
          <div className="alert error" style={{ marginTop: 12 }}>
            <span>⚠</span> {error}
          </div>
        )}
      </div>

      {product && (
        <>
          {/* Product Overview */}
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                  Product #{String(product.id).padStart(3, "0")}
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 800 }}>{product.name}</h2>
                <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>{product.description}</p>
              </div>
              <span className="badge" style={{ background: st.color + "22", color: st.color, fontSize: 13, padding: "6px 14px" }}>
                {st.icon} {st.label}
              </span>
            </div>

            <div className="divider" />

            <div className="grid-3" style={{ gap: 16, fontSize: 13 }}>
              <div>
                <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", marginBottom: 4 }}>Current Owner</div>
                <div style={{ fontWeight: 600 }}>{product.ownerName}</div>
                <div className="hash">{product.currentOwner}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", marginBottom: 4 }}>Created</div>
                <div style={{ fontWeight: 600 }}>{new Date(product.createdAt * 1000).toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", marginBottom: 4 }}>Last Updated</div>
                <div style={{ fontWeight: 600 }}>{new Date(product.updatedAt * 1000).toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Chain Progress */}
          <div className="card">
            <div className="card-title">Journey Progress</div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 0, paddingTop: 8 }}>
              {CHAIN_STEPS.map((step, i) => {
                const done = product.status >= step.status;
                const current = product.status === step.status;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flex: "0 0 auto" }}>
                      <div style={{
                        width: 48, height: 48, borderRadius: "50%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 20,
                        background: done ? "var(--accent)" : "var(--surface)",
                        border: `2px solid ${done ? "var(--accent2)" : "var(--border2)"}`,
                        boxShadow: current ? "0 0 20px var(--accentglow)" : "none",
                        transition: "all 0.3s",
                      }}>
                        {step.icon}
                      </div>
                      <div style={{
                        fontSize: 10, fontWeight: 700, textAlign: "center",
                        color: done ? "var(--accent2)" : "var(--text3)",
                        textTransform: "uppercase", letterSpacing: "0.05em",
                        width: 64,
                      }}>
                        {step.label}
                      </div>
                    </div>
                    {i < CHAIN_STEPS.length - 1 && (
                      <div style={{
                        height: 2, flex: 1,
                        background: product.status > step.status ? "var(--accent)" : "var(--border)",
                        marginBottom: 22, transition: "background 0.3s",
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Audit Trail */}
          <div className="card">
            <div className="card-title">Audit Trail ({history.length} events)</div>

            {history.length === 0 ? (
              <div className="empty-state"><p>No history found.</p></div>
            ) : (
              <div className="timeline">
                {history.map((h, i) => {
                  const hSt = STATUSES[h.status];
                  const isLast = i === history.length - 1;
                  return (
                    <div key={i} className="timeline-item">
                      {!isLast && <div className="timeline-line" />}
                      <div className="timeline-dot"
                        style={{ background: hSt.color + "22", borderColor: hSt.color, color: hSt.color }}>
                        {hSt.icon}
                      </div>
                      <div className="timeline-body">
                        <div className="timeline-note">{h.note}</div>
                        <div className="timeline-meta">
                          <span className="badge" style={{ background: ROLES[h.actorRole]?.color + "22", color: ROLES[h.actorRole]?.color, fontSize: 10, marginRight: 8 }}>
                            {ROLE_NAMES[h.actorRole]}
                          </span>
                          <span className="mono" style={{ fontSize: 11, marginRight: 8 }}>{h.actor.slice(0,10)}…</span>
                          <span style={{ fontSize: 12, color: "var(--text3)" }}>
                            {new Date(h.timestamp * 1000).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      <div style={{ textAlign: "center", color: "var(--text3)", fontSize: 12, paddingBottom: 8 }}>
        ChainTrace — Supply Chain Tracker · Developed by <strong style={{ color: "var(--accent2)" }}>Awais</strong>
      </div>
    </div>
  );
}
