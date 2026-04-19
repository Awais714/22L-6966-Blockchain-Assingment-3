import { useState } from "react";
import { ROLES, STATUSES } from "../utils/constants";

export default function Transfer({ ctx }) {
  const [productId, setProductId] = useState("");
  const [targetAddr, setTargetAddr] = useState("");
  const [product, setProduct] = useState(null);
  const [loadingProd, setLoadingProd] = useState(false);
  const [txLoading, setTxLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const role = ctx.myInfo?.role || 0;

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 5000);
  };

  const lookupProduct = async () => {
    if (!productId) return;
    setLoadingProd(true);
    const p = await ctx.getProduct(Number(productId));
    setProduct(p);
    setLoadingProd(false);
    if (!p) showToast("Product not found", "error");
  };

  const isMyProduct = product && product.currentOwner.toLowerCase() === ctx.account?.toLowerCase();

  const getAction = () => {
    if (!product || !isMyProduct) return null;
    switch (role) {
      case 1: return { label: "Transfer to Distributor", fn: () => ctx.transferToDistributor(product.id, targetAddr), needsTarget: true };
      case 2: {
        if (product.status === 1) return { label: "Receive as Distributor", fn: () => ctx.receiveAsDistributor(product.id), needsTarget: false };
        if (product.status === 2) return { label: "Transfer to Retailer", fn: () => ctx.transferToRetailer(product.id, targetAddr), needsTarget: true };
        return null;
      }
      case 3: {
        if (product.status === 1) return { label: "Receive as Retailer", fn: () => ctx.receiveAsRetailer(product.id), needsTarget: false };
        if (product.status === 3) return { label: "Sell to Customer", fn: () => ctx.sellToCustomer(product.id, targetAddr), needsTarget: true };
        return null;
      }
      default: return null;
    }
  };

  const handleAction = async () => {
    const action = getAction();
    if (!action) return;
    if (action.needsTarget && !targetAddr.startsWith("0x")) {
      return showToast("Enter a valid target address", "error");
    }
    setTxLoading(true);
    const res = await action.fn();
    setTxLoading(false);
    if (res.success) {
      showToast(`✅ Transaction confirmed! Hash: ${res.hash.slice(0,12)}…`);
      const updated = await ctx.getProduct(product.id);
      setProduct(updated);
      setTargetAddr("");
    } else {
      showToast(res.error, "error");
    }
  };

  const action = getAction();
  const st = product ? STATUSES[product.status] : null;

  const ROLE_ACTIONS = {
    1: [{ desc: "You can register products and transfer them to Distributors." }],
    2: [{ desc: "Receive products from Manufacturers, then transfer them to Retailers." }],
    3: [{ desc: "Receive products from Distributors, then sell them to Customers." }],
    4: [{ desc: "You are a Customer. You receive final delivered products." }],
    0: [{ desc: "You are not yet registered as a participant." }],
  };

  return (
    <div className="gap-24">

      {/* Role Info */}
      <div className="card" style={{ borderColor: ROLES[role]?.color + "44" }}>
        <div className="card-title">Your Role</div>
        <div className="row">
          <div className="badge" style={{
            background: ROLES[role]?.bg + "22",
            color: ROLES[role]?.color,
            fontSize: 14, padding: "6px 14px"
          }}>
            {role === 1 ? "🏭" : role === 2 ? "🚚" : role === 3 ? "🏪" : "👤"} {ROLES[role]?.label}
          </div>
          <span className="text-muted text-sm">{ROLE_ACTIONS[role]?.[0]?.desc}</span>
        </div>
      </div>

      {/* Look Up Product */}
      <div className="card">
        <div className="card-title">Lookup Product</div>
        <div className="row">
          <input className="form-input flex-1"
            type="number" placeholder="Enter Product ID"
            value={productId} onChange={e => setProductId(e.target.value)}
            onKeyDown={e => e.key === "Enter" && lookupProduct()} />
          <button className="btn btn-outline" onClick={lookupProduct} disabled={loadingProd || !productId}>
            {loadingProd ? "…" : "🔍 Lookup"}
          </button>
        </div>

        {product && (
          <div style={{ marginTop: 20, background: "var(--bg3)", borderRadius: 10, padding: 16, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{product.name}</div>
                <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 2 }}>{product.description}</div>
              </div>
              <span className="badge" style={{ background: st.color + "22", color: st.color }}>
                {st.icon} {st.label}
              </span>
            </div>
            <div className="grid-2" style={{ gap: 8, fontSize: 13 }}>
              <div>
                <span style={{ color: "var(--text3)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>Current Owner</span>
                <div style={{ fontWeight: 500, marginTop: 2 }}>{product.ownerName}</div>
                <div className="hash">{product.currentOwner}</div>
              </div>
              <div>
                <span style={{ color: "var(--text3)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>Product ID</span>
                <div className="mono" style={{ fontSize: 16, color: "var(--accent2)", marginTop: 2 }}>#{product.id}</div>
              </div>
            </div>
            {!isMyProduct && (
              <div className="alert" style={{ marginTop: 12, background: "#f59e0b15", borderColor: "#f59e0b40", color: "#fcd34d" }}>
                <span>⚠</span> You are not the current owner of this product.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action */}
      {product && isMyProduct && (
        <div className="card">
          <div className="card-title">Perform Action</div>

          {!action ? (
            <div className="alert" style={{ background: "#38bdf815", borderColor: "#38bdf840", color: "#7dd3fc" }}>
              <span>ℹ</span> No action available for this product at its current status ({st?.label}) with your role ({ROLES[role]?.label}).
            </div>
          ) : (
            <div className="gap-16">
              {action.needsTarget && (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    Target Address
                    {role === 1 && " (Distributor)"}
                    {role === 2 && " (Retailer)"}
                    {role === 3 && " (Customer)"}
                  </label>
                  <input className="form-input"
                    placeholder="0x…"
                    value={targetAddr}
                    onChange={e => setTargetAddr(e.target.value)} />
                </div>
              )}
              <button className="btn btn-primary btn-full"
                onClick={handleAction}
                disabled={txLoading || ctx.txPending || (action.needsTarget && !targetAddr)}>
                {txLoading ? "Processing…" : action.label}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Transfer Rules */}
      <div className="card">
        <div className="card-title">Transfer Rules</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            { from: "🏭 Manufacturer", arrow: "→", to: "🚚 Distributor",  color: "#8b5cf6" },
            { from: "🚚 Distributor",  arrow: "→", to: "🏪 Retailer",     color: "#38bdf8" },
            { from: "🏪 Retailer",     arrow: "→", to: "👤 Customer",     color: "#34d399" },
          ].map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
              background: "var(--bg3)", borderRadius: 8, border: `1px solid ${r.color}30` }}>
              <span style={{ fontSize: 14, color: "var(--text2)" }}>{r.from}</span>
              <span style={{ color: r.color, fontWeight: 700, fontSize: 16 }}>{r.arrow}</span>
              <span style={{ fontSize: 14, color: "var(--text2)" }}>{r.to}</span>
            </div>
          ))}
        </div>
      </div>

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
        </div>
      )}
    </div>
  );
}
