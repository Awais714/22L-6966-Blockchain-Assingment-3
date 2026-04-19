import { useState, useEffect } from "react";
import { STATUSES, ROLES } from "../utils/constants";

export default function Products({ ctx }) {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [name,     setName]     = useState("");
  const [desc,     setDesc]     = useState("");
  const [toast,    setToast]    = useState(null);
  const [regLoading, setRegLoading] = useState(false);

  const isManufacturer = ctx.myInfo?.role === 1;

  const loadProducts = async () => {
    setLoading(true);
    try {
      const total = await ctx.getTotalProducts();
      const prods = [];
      for (let i = 1; i <= total; i++) {
        const p = await ctx.getProduct(i);
        if (p) prods.push(p);
      }
      setProducts(prods.reverse());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (ctx.contract) loadProducts(); }, [ctx.contract]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleRegister = async () => {
    if (!name.trim() || !desc.trim()) return showToast("Fill in all fields", "error");
    setRegLoading(true);
    const res = await ctx.registerProduct(name.trim(), desc.trim());
    setRegLoading(false);
    if (res.success) {
      showToast(`✅ Product #${res.productId} registered! Tx: ${res.hash.slice(0,10)}…`);
      setName(""); setDesc("");
      loadProducts();
    } else {
      showToast(res.error, "error");
    }
  };

  return (
    <div className="gap-24">

      {/* Register */}
      {isManufacturer && (
        <div className="card">
          <div className="card-title">Register New Product</div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Product Name</label>
              <input className="form-input" placeholder="e.g. Electronic Component A"
                value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input className="form-input" placeholder="e.g. High-quality PCB board"
                value={desc} onChange={e => setDesc(e.target.value)} />
            </div>
          </div>
          <button className="btn btn-primary"
            onClick={handleRegister}
            disabled={regLoading || ctx.txPending || !name || !desc}>
            {regLoading ? "Registering…" : "➕ Register Product"}
          </button>
        </div>
      )}

      {!isManufacturer && (
        <div className="alert" style={{ background: "#7c5cbf15", borderColor: "#7c5cbf44", color: "#c4b5fd" }}>
          <span>ℹ</span> Only Manufacturers can register new products. Your role: <strong>{ROLES[ctx.myInfo?.role || 0]?.label}</strong>
        </div>
      )}

      {/* Products List */}
      <div className="card">
        <div className="section-header" style={{ marginBottom: 16 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>
            All Products ({loading ? "…" : products.length})
          </div>
          <button className="btn btn-outline" style={{ padding: "6px 14px", fontSize: 13 }}
            onClick={loadProducts} disabled={loading}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="empty-state"><div className="empty-icon">⬡</div><p>Loading products…</p></div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⬡</div>
            <p>No products found. Register the first product!</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#ID</th>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Current Owner</th>
                  <th>Created</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => {
                  const st = STATUSES[p.status];
                  return (
                    <tr key={p.id}>
                      <td>
                        <span className="mono" style={{ color: "var(--accent2)" }}>#{String(p.id).padStart(3, "0")}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>{p.description}</div>
                      </td>
                      <td>
                        <span className="badge" style={{ background: st.color + "22", color: st.color }}>
                          {st.icon} {st.label}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{p.ownerName || "Unknown"}</div>
                        <div className="hash">{p.currentOwner}</div>
                      </td>
                      <td className="text-sm text-muted">
                        {new Date(p.createdAt * 1000).toLocaleDateString()}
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

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
        </div>
      )}
    </div>
  );
}
