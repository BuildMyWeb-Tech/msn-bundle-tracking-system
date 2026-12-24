import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import BundleTopBar from "../../components/BundleTopBar";
import { Eye, ScanLine } from "lucide-react";
import BundleBottomNav from "../../components/BundleBottomNav";
import { getPono, getPonoProcess } from "../../services/bundleService";
import axios from "axios";

function todayDt() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}

const RECEIPT_GRID_API = "https://msnpayroll.in/edison/get_bundle_receipt_frontgrid.php";

export default function BundleReceiptSearch() {
  const navigate = useNavigate();
  const [poNo, setPoNo]             = useState("");
  const [process, setProcess]       = useState("Combo");
  const [party, setParty]           = useState("Combo");
  const [processOptions, setProcessOptions] = useState(["Combo"]);
  const [partyOptions, setPartyOptions]     = useState(["Combo"]);
  const [processRows, setProcessRows]       = useState([]);
  const [rows, setRows]             = useState([]);
  const [shown, setShown]           = useState(false);
  const [loading, setLoading]       = useState(false);
  const [gridLoading, setGridLoading] = useState(false);
  const [error, setError]           = useState("");

  const fetchGrid = async (proc, po) => {
    if (!proc || proc === "Combo") { setRows([]); return; }
    setGridLoading(true);
    try {
      const { data } = await axios.get(RECEIPT_GRID_API, {
        params: { dt: todayDt(), receiptfrom: proc },
      });
      if (data.responsecode === 101 && Array.isArray(data.Data)) {
        const filtered = data.Data.filter(
          r => String(r.styleno).trim().toLowerCase() === String(po).trim().toLowerCase()
        );
        setRows(filtered.map(r => ({ styleNo: r.styleno, size: r.size, received: r.bundles })));
      } else {
        setRows([]);
      }
    } catch {
      setRows([]);
    } finally {
      setGridLoading(false);
    }
  };

  const runShow = async (value) => {
    const po = (value ?? poNo).trim();
    if (!po) return;

    setLoading(true);
    setError("");
    try {
      await getPono(po);
      const { data: procRows } = await getPonoProcess(po);

      const distinctProcess = [...new Set((procRows || []).map(r => r.Process))];
      const distinctParty   = [...new Set((procRows || []).map(r => r.Party))];
      setProcessRows(procRows || []);
      setProcessOptions(["Combo", ...distinctProcess]);
      setPartyOptions(["Combo", ...distinctParty]);
      setProcess("Combo");
      setParty("Combo");
      setPoNo(po);
      setRows([]);
      setShown(true);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "PO No not found");
      setProcessOptions(["Combo"]);
      setPartyOptions(["Combo"]);
      setProcessRows([]);
      setParty("Combo");
      setRows([]);
      setShown(false);
    } finally {
      setLoading(false);
    }
  };

  const onProcessChange = async (value) => {
    setProcess(value);
    const match = processRows.find(r => r.Process === value);
    setParty(match ? match.Party : "Combo");
    await fetchGrid(value, poNo);
  };

  const onScan = () => {
    navigate("/bundle-receipt/entry", { state:{ poNo, process, party } });
  };

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)" }}>
      <BundleTopBar title="Bundle Tracking" subtitle="Bundle Receipt" />

      <div style={{ padding:"16px 16px 84px" }}>
        <div className="form-group" style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
          <div style={{ flex:1 }}>
            <label className="form-label" htmlFor="receipt-poNo">Po No</label>
            <input id="receipt-poNo" className="form-input" value={poNo} onChange={e => setPoNo(e.target.value)}
              placeholder="Enter PO No" onKeyDown={e => e.key === "Enter" && runShow()} />
          </div>
          <button className="btn btn-primary" disabled={loading} onClick={() => runShow()}>
            <Eye size={14} />Show
          </button>
        </div>

        {error && <div className="login-error">{error}</div>}

        <div className="form-group">
          <label className="form-label">Process</label>
          <select className="form-input" value={process} onChange={e => onProcessChange(e.target.value)}>
            {processOptions.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Party</label>
          <select className="form-input" value={party} onChange={e => setParty(e.target.value)}>
            {partyOptions.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div style={{ border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", overflow:"hidden", marginTop:8 }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:"var(--accent)", color:"#000" }}>
                <th style={{ padding:8, textAlign:"left" }}>Style No</th>
                <th style={{ padding:8, textAlign:"left" }}>Size</th>
                <th style={{ padding:8, textAlign:"right" }}>Bundles Received</th>
              </tr>
            </thead>
            <tbody>
              {gridLoading ? (
                <tr><td colSpan={3} style={{ padding:16, textAlign:"center", color:"var(--text3)" }}>Loading...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={3} style={{ padding:16, textAlign:"center", color:"var(--text3)" }}>
                  {!shown ? "Show a PO to view receipt summary"
                    : process === "Combo" ? "Select a process to view receipt summary"
                    : "No receipts found for today"}
                </td></tr>
              ) : rows.map((r, i) => (
                <tr key={i} style={{ borderTop:"1px solid var(--border)" }}>
                  <td style={{ padding:8 }}>{r.styleNo}</td>
                  <td style={{ padding:8 }}>{r.size}</td>
                  <td style={{ padding:8, textAlign:"right" }}>{r.received}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button className="btn btn-primary" style={{ width:"100%", marginTop:16 }}
          disabled={!shown || process === "Combo"} onClick={onScan}>
          <ScanLine size={15} /> Scan
        </button>
      </div>

      <BundleBottomNav />
    </div>
  );
}
