import { useState, useEffect } from "react";
import { ROLES } from "../utils/constants";

export default function Participants({ ctx }) {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addr, setAddr] = useState("");
  const [role, setRole] = useState("1");
  const [name, setName] = useState("");
  const [toast, setToast] = useState(null);
  const [regLoading, setRegLoading] = useState(false);

  const isAdmin = ctx.myInfo?.role === 1 &&
    ctx.account?.toLowerCase() === ctx.myInfo?.addr?.toLowerCase();

  // Actually check if deployer
  const [isOwner, setIsOwner] = useState(false);
  useEffect(() => {
    if (ctx.contract && ctx.account) {
      ctx.contract.owner().then(o => {
        setIsOwner(o.toLowerCase() === ctx.account.toLowerCase());
      }).catch(() => {});
    }
  }, [ctx.contract, ctx.account]);

  const loadParticipants = async () => {
    setLoading(true);
    const ps = await ctx.getParticipants();
    setParticipants(ps);
    setLoading(false);
  };

  useEffect(() => { if (ctx.contract) loadParticipants(); }, [ctx.contract]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleRegister = async () => {
    if (!addr.startsWith("0x") || !name.trim()) {
      return showToast("Enter valid address and name", "error");
    }
    setRegLoading(true);
    const res = await ctx.registerParticipant(addr.trim(), Number(role), name.trim());
    setRegLoading(false);
    if (res.success) {
      showToast(`✅ Participant registered! Tx: ${res.hash.slice(0,10)}…`);
      setAddr(""); setName("");
      loadParticipants();
    } else {
      showToast(res.error, "error");
    }
  };

  const roleGroups = {
    1: participants.filter(p => p.role === 1),
    2: participants.filter(p => p.role === 2),
    3: participants.filter(p => p.role === 3),
    4: participants.filter(p => p.role === 4),
  };

  return (
    <div className="gap-24">

      {/* Register */}
      {isOwner && (
        <div className="card">
          <div className="card-title">Register Participant (Admin Only)</div>
          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Wallet Address</label>
              <input className="form-input" placeholder="0x…"
                value={addr} onChange={e => setAddr(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={role} onChange={e => setRole(e.target.value)}>
                <option value="1">Manufacturer</option>
                <option value="2">Distributor</option>
                <option value="3">Retailer</option>
                <option value="4">Customer</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Display Name</label>
              <input className="form-input" placeholder="e.g. ABC Distributors"
                value={name} onChange={e => setName(e.target.value)} />
            </div>
          </div>
          <button className="btn btn-primary"
            onClick={handleRegister}
            disabled={regLoading || ctx.txPending || !addr || !name}>
            {regLoading ? "Registering…" : "⬟ Register Participant"}
          </button>
        </div>
      )}

      {!isOwner && (
        <div className="alert" style={{ background: "#38bdf815", borderColor: "#38bdf840", color: "#7dd3fc" }}>
          <span>ℹ</span> Only the contract owner (Awais) can register new participants.
        </div>
      )}

      {/* Participants by Role */}
      {[1, 2, 3, 4].map(r => (
        <div key={r} className="card">
          <div className="section-header" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>
                {r === 1 ? "🏭" : r === 2 ? "🚚" : r === 3 ? "🏪" : "👤"}
              </span>
              <div>
                <div className="card-title" style={{ marginBottom: 0 }}>{ROLES[r]?.label}s</div>
              </div>
              <span className="badge" style={{
                background: ROLES[r]?.color + "22",
                color: ROLES[r]?.color, fontSize: 11
              }}>
                {roleGroups[r]?.length || 0}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="empty-state" style={{ padding: "20px 0" }}><p>Loading…</p></div>
          ) : roleGroups[r].length === 0 ? (
            <div className="empty-state" style={{ padding: "20px 0" }}>
              <p>No {ROLES[r]?.label}s registered yet.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Address</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {roleGroups[r].map(p => (
                    <tr key={p.addr}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        {p.addr.toLowerCase() === ctx.account?.toLowerCase() && (
                          <span style={{ fontSize: 11, color: "var(--accent2)" }}>◈ You</span>
                        )}
                      </td>
                      <td className="hash">{p.addr}</td>
                      <td>
                        {p.active ? (
                          <span className="badge" style={{ background: "#22c55e22", color: "#22c55e" }}>
                            ● Active
                          </span>
                        ) : (
                          <span className="badge" style={{ background: "#ef444422", color: "#ef4444" }}>
                            ● Inactive
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}

      <div style={{ textAlign: "center", color: "var(--text3)", fontSize: 12, paddingBottom: 8 }}>
        Participant Management · Developed by <strong style={{ color: "var(--accent2)" }}>Awais</strong>
      </div>

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
        </div>
      )}
    </div>
  );
}
