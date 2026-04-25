import { useState } from "react";

// ── Icons (inline SVG helpers) ───────────────────────────────────────────────
const icons = {
  dashboard: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
  upload: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M17 8l-5-5-5 5 M12 3v12",
  scan: "M5 3H3v2M3 19v2h2M21 3h-2v2M19 21h2v-2M9 3H15M9 21H15M3 9V15M21 9V15",
  docs: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
  kyc: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 7a4 4 0 100 8 4 4 0 000-8z M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75",
  risk: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01",
  reports: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M8 13h8 M8 17h8 M8 9h2",
  users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 7a4 4 0 100 8 4 4 0 000-8z M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
  bell: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 01-3.46 0",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  menu: "M3 12h18M3 6h18M3 18h18",
  check: "M20 6L9 17l-5-5",
  x: "M18 6L6 18M6 6l12 12",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  refresh: "M1 4v6h6 M23 20v-6h-6 M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15",
  chevronDown: "M6 9l6 6 6-6",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z",
  eyeOff: "M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24 M1 1l22 22",
};

// ── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart() {
  const data = [
    { label: "Verified", value: 60, color: "#22c55e" },
    { label: "Partial / Review", value: 20, color: "#3b82f6" },
    { label: "Pending", value: 14, color: "#f59e0b" },
    { label: "Failed", value: 7, color: "#ef4444" },
  ];
  const r = 70, cx = 90, cy = 90, stroke = 28;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const segments = data.map((d) => {
    const dash = (d.value / 100) * circ;
    const seg = { ...d, dash, offset };
    offset += dash;
    return seg;
  });

  return (
    <svg width={180} height={180} viewBox="0 0 180 180">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
      {segments.map((s, i) => (
        <circle
          key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={s.color} strokeWidth={stroke}
          strokeDasharray={`${s.dash} ${circ - s.dash}`}
          strokeDashoffset={-s.offset + circ / 4}
          style={{ transform: "rotate(-90deg)", transformOrigin: `${cx}px ${cy}px` }}
        />
      ))}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="22" fontWeight="700" fill="#1e293b">1,248</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="11" fill="#94a3b8">Total</text>
    </svg>
  );
}

// ── Gauge Chart ──────────────────────────────────────────────────────────────
function GaugeChart({ value = 23 }) {
  const r = 70, cx = 110, cy = 105;

  // normalize
  const pct = Math.max(0, Math.min(100, value)) / 100;

  // ✅ correct needle direction (left → right)
  const angle = Math.PI * (1 - pct);

  const needleX = cx + r * Math.cos(angle);
  const needleY = cy - r * Math.sin(angle);
  // arc generator (UNCHANGED)
  const arcPath = (start, end) => {
    const x1 = cx + r * Math.cos(Math.PI - start * Math.PI);
    const y1 = cy - r * Math.sin(Math.PI - start * Math.PI);
    const x2 = cx + r * Math.cos(Math.PI - end * Math.PI);
    const y2 = cy - r * Math.sin(Math.PI - end * Math.PI);
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
  };

  // ✅ dynamic label + color
  const riskLabel =
    value < 40 ? "Low Risk" :
    value < 70 ? "Medium Risk" : "High Risk";

  const riskColor =
    value < 40 ? "#22c55e" :
    value < 70 ? "#f59e0b" : "#ef4444";

  return (
    <svg width={220} height={130} viewBox="0 0 220 130">
      
      {/* Background arc */}
      <path
        d={arcPath(0, 1)}
        fill="none"
        stroke="#f1f5f9"
        strokeWidth={16}
        strokeLinecap="round"
      />

      {/* Green */}
      <path
        d={arcPath(0, 0.4)}
        fill="none"
        stroke="#22c55e"
        strokeWidth={16}
        strokeLinecap="round"
      />

      {/* Yellow */}
      <path
        d={arcPath(0.4, 0.7)}
        fill="none"
        stroke="#f59e0b"
        strokeWidth={16}
        strokeLinecap="round"
      />

      {/* Red */}
      <path
        d={arcPath(0.7, 1)}
        fill="none"
        stroke="#ef4444"
        strokeWidth={16}
        strokeLinecap="round"
      />

      {/* Needle */}
      <line
        x1={cx}
        y1={cy}
        x2={needleX}
        y2={needleY}
        stroke="#1e293b"
        strokeWidth={2.5}
        strokeLinecap="round"
        style={{ transition: "all 0.6s ease-in-out" }}
      />

      {/* Center dot */}
      <circle cx={cx} cy={cy} r={5} fill="#1e293b" />

      {/* Labels */}
      <text x={36} y={cy + 20} fontSize="10" fill="#94a3b8">0</text>
      <text x={188} y={cy + 20} fontSize="10" fill="#94a3b8">100</text>

      {/* Value */}
      <text
        x={cx}
        y={cy - 12}
        textAnchor="middle"
        fontSize="32"
        fontWeight="700"
        fill="#1e293b"
      >
        {value}
      </text>

      {/* Risk label */}
      <text
        x={cx}
        y={cy + 8}
        textAnchor="middle"
        fontSize="12"
        fill={riskColor}
        fontWeight="600"
      >
        {riskLabel}
      </text>
    </svg>
  );
}

// ── Status Badge ─────────────────────────────────────────────────────────────
function Badge({ status }) {
  const styles = {
    Verified: "bg-green-100 text-green-700",
    Pending: "bg-amber-100 text-amber-700",
    Failed: "bg-red-100 text-red-700",
    "Partial/Review": "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${styles[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

function RiskCell({ score }) {
  const color = score <= 20 ? "text-green-600" : score <= 50 ? "text-amber-500" : "text-red-500";
  return <span className={`font-bold text-sm ${color}`}>{score}</span>;
}

function StatCard({ icon, iconBg, label, value, change, changeColor, extra }) {
  return (
    <div className="bg-white rounded-2xl px-5 py-4 flex items-center gap-4 shadow-sm border border-slate-100 flex-1 min-w-0">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-800 leading-tight">{value}</p>
        {change && <p className={`text-xs mt-0.5 ${changeColor}`}>{change}</p>}
        {extra && <p className="text-xs font-semibold text-green-500 mt-0.5">{extra}</p>}
      </div>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
        active ? "bg-blue-600 text-white shadow-md" : "text-slate-300 hover:bg-slate-700 hover:text-white"
      }`}
    >
      <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={icon} />
      </svg>
      <span>{label}</span>
    </button>
  );
}

// ── Masked Output Panel (UPDATED) ─────────────────────────────────────────────
function MaskedOutputPanel({ maskedImage, maskStatus, onRunMask, canMask }) {
  const [downloading, setDownloading] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleDownload = async () => {
    if (!maskedImage || downloading) return;
    setDownloading(true);
    try {
      const url = `http://127.0.0.1:8000/${maskedImage}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch");
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = maskedImage.split("/").pop() || "masked_document.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
    } catch (e) {
      console.error("Download failed:", e);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-1">
        <span className="bg-slate-800 text-white text-xs font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
          🔐 4. Masked Output
        </span>
        {maskStatus === "done" && maskedImage && (
          <span className="flex items-center gap-1 text-xs font-semibold text-green-600">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block animate-pulse" />
            Ready
          </span>
        )}
      </div>
      <p className="text-xs text-slate-500 mb-3">
        PII auto-blurred — Aadhaar, VID, DOB, phone, pincode
      </p>

      {/* ── Empty: no file uploaded yet ── */}
      {!canMask && maskStatus === "idle" && (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 py-8 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-2xl">🔐</div>
          <p className="text-xs text-slate-400 leading-relaxed">Upload a document first,<br />then run masking</p>
        </div>
      )}

      {/* ── Ready to mask: file uploaded but not run yet ── */}
      {canMask && maskStatus === "idle" && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center text-2xl shadow-lg">🛡️</div>
          <div>
            <p className="text-xs font-semibold text-slate-700">Document ready</p>
            <p className="text-xs text-slate-400 mt-0.5">Click below to blur sensitive fields</p>
          </div>
          <button
            onClick={onRunMask}
            className="mt-1 w-full text-xs bg-slate-800 hover:bg-slate-700 text-white rounded-xl py-2.5 font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Run Masking
          </button>
        </div>
      )}

      {/* ── Loading ── */}
      {maskStatus === "masking" && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 py-8">
          <div className="relative w-12 h-12">
            <div style={{
              width: 48, height: 48,
              border: "3px solid #f1f5f9",
              borderTopColor: "#334155",
              borderRadius: "50%",
              animation: "spin 0.9s linear infinite",
              position: "absolute"
            }} />
            <div className="absolute inset-0 flex items-center justify-center text-lg">🔐</div>
          </div>
          <div className="text-center">
            <p className="text-xs font-semibold text-slate-700">Masking in progress…</p>
            <p className="text-xs text-slate-400 mt-0.5">Blurring sensitive fields</p>
          </div>
        </div>
      )}

      {/* ── Error ── */}
      {maskStatus === "error" && (
        <div className="flex-1 flex flex-col gap-3">
          <div className="bg-red-50 border border-red-200 rounded-xl px-3 py-3 text-xs text-red-600 flex items-start gap-2">
            <span className="text-base flex-shrink-0">❌</span>
            <div>
              <p className="font-semibold">Masking failed</p>
              <p className="text-red-400 mt-0.5">Ensure <code className="bg-red-100 px-1 rounded">/upload</code> is running on port 8000</p>
            </div>
          </div>
          {canMask && (
            <button
              onClick={onRunMask}
              className="w-full text-xs border border-slate-200 text-slate-600 rounded-xl py-2 font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5"
            >
              ↺ Retry Masking
            </button>
          )}
        </div>
      )}

      {/* ── Success: show masked image + download ── */}
      {maskStatus === "done" && maskedImage && (
        <div className="flex-1 flex flex-col gap-3">

          {/* Image preview */}
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center" style={{ minHeight: 150 }}>
            {!imgLoaded && !imgError && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div style={{
                  width: 24, height: 24,
                  border: "2px solid #e2e8f0",
                  borderTopColor: "#64748b",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite"
                }} />
              </div>
            )}
            {imgError ? (
              <div className="p-4 text-center">
                <p className="text-xs text-slate-400">Could not load image preview</p>
                <p className="text-xs text-slate-300 mt-1">File may still be available for download</p>
              </div>
            ) : (
              <img
                src={`http://127.0.0.1:8000/${maskedImage}`}
                alt="Masked document"
                className="w-full object-contain rounded-xl"
                style={{ maxHeight: 180, opacity: imgLoaded ? 1 : 0, transition: "opacity 0.3s" }}
                onLoad={() => setImgLoaded(true)}
                onError={() => { setImgError(true); setImgLoaded(true); }}
              />
            )}

            {/* Overlay badge */}
            {imgLoaded && !imgError && (
              <div className="absolute top-2 left-2 bg-slate-800 bg-opacity-80 text-white text-xs px-2 py-0.5 rounded-lg font-semibold flex items-center gap-1">
                🔐 PII Masked
              </div>
            )}
          </div>

          {/* Filename strip */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6" />
            </svg>
            <span className="text-xs text-slate-500 truncate flex-1 font-medium">
              {maskedImage.split("/").pop()}
            </span>
            <span className="text-xs text-green-500 font-semibold flex-shrink-0">✓ Ready</span>
          </div>

          {/* Download button */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold py-2.5 rounded-xl transition-colors shadow-sm"
          >
            {downloading ? (
              <>
                <div style={{ width: 12, height: 12, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                Downloading…
              </>
            ) : (
              <>
                <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                Download Masked Image
              </>
            )}
          </button>

          {/* Re-run link */}
          {canMask && (
            <button
              onClick={onRunMask}
              className="w-full text-xs text-slate-400 hover:text-slate-600 py-1 transition-colors flex items-center justify-center gap-1"
            >
              <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <path d={icons.refresh} />
              </svg>
              Re-run masking
            </button>
          )}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function NDPGDashboard() {
  const [activeNav, setActiveNav] = useState("Dashboard");

  const [uploadStatus, setUploadStatus] = useState("idle");
  const [uploadMessage, setUploadMessage] = useState("");
  const [convertedImages, setConvertedImages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedDocType, setSelectedDocType] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [riskScore, setRiskScore] = useState(0);
  const [maskedImage, setMaskedImage] = useState(null);
  const [maskedText, setMaskedText] = useState(null);
  const [maskStatus, setMaskStatus] = useState("idle");
  const [recentVerifications, setRecentVerifications] = useState([]);
  const [extractedData, setExtractedData] = useState(null);
  const triggerFilePicker = () => document.getElementById("ndpg-file-input").click();

  const processFile = async (file) => {
  if (!file) return;

  setSelectedFile(file);
  setUploadStatus("uploading");
  setUploadMessage(`Uploading ${file.name}…`);
  setConvertedImages([]);
  setMaskedImage(null);
  setMaskedText(null);
  setMaskStatus("idle");

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("http://127.0.0.1:8000/upload", {
      method: "POST",
      body: formData
    });

    if (!res.ok) throw new Error(`Server error: ${res.status}`);

    const data = await res.json();

    console.log("API RESPONSE:", data);

    // ✅ 1. Risk Score
    setRiskScore(data?.risk_score || 0);

    // ✅ 2. OCR DATA (THIS WAS MISSING)
    setExtractedData(data?.extracted_data || {});

    // ✅ 3. Table update
    setRecentVerifications(prev => [
      {
        name: data?.extracted_data?.name?.[0] || "Unknown",
        type: data?.document_type || "Unknown",
        status: "Verified",
        risk: data?.risk_score || 0,
        time: new Date().toLocaleTimeString()
      },
      ...prev
    ]);

    // ✅ 4. UI updates
    setUploadStatus("success");
    setUploadMessage(data.message || "File uploaded and converted successfully");
    setConvertedImages(data.images || []);

  } catch (err) {
    console.error(err);
    setUploadStatus("error");
    setUploadMessage("Upload failed — make sure backend is running on port 8000");
  }
  };

  const runMasking = async () => {
    if (!selectedFile) return;
    setMaskStatus("masking");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const res = await fetch("http://127.0.0.1:8000/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();

      //RISK SCORE - set risk score from response (default to 0 if not provided)
      setRiskScore(data?.risk_score || 0);      
      
      // Pick first masked image from the list
      const imgList = data.masked_images ?? data.maskedImages ?? [];
      const firstImg = Array.isArray(imgList) && imgList.length > 0
        ? imgList[0]
        : (data.masked_image ?? data.maskedImage ?? null);

      setMaskedImage(firstImg);
      setMaskedText(data.masked_text ?? data.maskedText ?? null);
      setMaskStatus("done");
    } catch (err) {
      console.error("Masking error:", err);
      setMaskStatus("error");
    }
  };

  const handleFileInputChange = (e) => processFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = () => setIsDragOver(false);

  const resetUpload = () => {
    setSelectedFile(null);
    setUploadStatus("idle");
    setUploadMessage("");
    setConvertedImages([]);
    setSelectedDocType(null);
    setMaskedImage(null);
    setMaskedText(null);
    setMaskStatus("idle");
  };

  const statusBar = {
    idle: null,
    uploading: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", dot: "bg-blue-500" },
    success:   { bg: "bg-green-50", border: "border-green-200", text: "text-green-700", dot: "bg-green-500" },
    error:     { bg: "bg-red-50",   border: "border-red-200",   text: "text-red-700",   dot: "bg-red-500" },
  };

  const navItems = [
    { label: "Dashboard", icon: icons.dashboard },
    { label: "Upload Document", icon: icons.upload },
    { label: "Scan & Verify", icon: icons.scan },
    { label: "All Documents", icon: icons.docs },
    { label: "KYC Verifications", icon: icons.kyc },
    { label: "Risk Analysis", icon: icons.risk },
    { label: "Reports", icon: icons.reports },
    { label: "Users", icon: icons.users },
    { label: "Settings", icon: icons.settings },
  ];

  

  const allDocuments = [
    { id: "#1001", name: "Ramesh Kumar", type: "Aadhaar", status: "Verified", risk: 15, date: "16 May 2024" },
    { id: "#1002", name: "Sana Khan", type: "PAN Card", status: "Verified", risk: 10, date: "16 May 2024" },
    { id: "#1003", name: "Arjun Patel", type: "DL", status: "Pending", risk: 25, date: "16 May 2024" },
    { id: "#1004", name: "Neha Singh", type: "Aadhaar", status: "Failed", risk: 85, date: "16 May 2024" },
    { id: "#1005", name: "Vikram Reddy", type: "PAN Card", status: "Verified", risk: 12, date: "16 May 2024" },
  ];

  const docTypes = [
    { label: "Aadhaar Card", icon: "🪪" },
    { label: "PAN Card", icon: "🗂️" },
    { label: "Driving License", icon: "🚗" },
    { label: "Passport", icon: "📕" },
    { label: "Other", icon: "📎" },
  ];

  const verificationChecks = [
    "Document Authenticity",
    "Data Consistency",
    "Format Validity",
    "Security Features",
    "Database Check",
  ];

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }} className="flex h-screen bg-slate-50 overflow-hidden text-slate-800">

      {/* ── Sidebar ── */}
      <aside className="w-52 flex-shrink-0 flex flex-col" style={{ background: "#0f172a" }}>
        <div className="px-5 py-5 border-b border-slate-700">
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <span className="text-white font-black text-xs">N</span>
            </div>
            <span className="text-white font-bold text-base">NDPG</span>
          </div>
          <p className="text-slate-400 text-xs pl-10">OCR & Document Verification</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavItem key={item.label} icon={item.icon} label={item.label} active={activeNav === item.label} onClick={() => setActiveNav(item.label)} />
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-slate-700">
          <div className="flex items-center gap-2 bg-slate-800 rounded-xl px-3 py-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d={icons.shield} />
              </svg>
            </div>
            <div>
              <p className="text-white text-xs font-semibold">NDPG System</p>
              <p className="text-slate-400 text-xs">v1.0.0</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Bar */}
        <header className="bg-white border-b border-slate-100 px-6 py-3 flex items-center gap-4 flex-shrink-0">
          <button className="text-slate-500 hover:text-slate-800 transition-colors">
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d={icons.menu} />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-slate-800">Dashboard</h1>
          <div className="flex-1" />
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d={icons.search} />
            </svg>
            <input type="text" placeholder="Search anything..." className="pl-9 pr-4 py-1.5 text-sm border border-slate-200 rounded-lg w-56 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-slate-50" />
          </div>
          <button className="relative text-slate-500 hover:text-slate-800">
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d={icons.bell} />
            </svg>
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">3</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">A</div>
            <span className="text-sm font-semibold text-slate-700">Admin</span>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d={icons.chevronDown} />
            </svg>
          </div>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* Stat Cards */}
          <div className="flex gap-3">
            <StatCard iconBg="bg-purple-100"
              icon={<svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>}
              label="Total Documents" value="1,248" change="+12% from last month" changeColor="text-green-500" />
            <StatCard iconBg="bg-green-100"
              icon={<svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>}
              label="Verified" value="986" change="+8% from last month" changeColor="text-green-500" />
            <StatCard iconBg="bg-amber-100"
              icon={<svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>}
              label="Pending" value="172" change="+5% from last month" changeColor="text-amber-500" />
            <StatCard iconBg="bg-red-100"
              icon={<svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>}
              label="Failed / Rejected" value="90" change="+3% from last month" changeColor="text-red-400" />
            <StatCard iconBg="bg-blue-100"
              icon={<svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
              label="Avg. Risk Score" value={riskScore} extra={
                                                                riskScore < 40
                                                                  ? "Low Risk"
                                                                  : riskScore < 70
                                                                  ? "Medium Risk"
                                                                  : "High Risk"
                                                              } />
          </div>

          {/* Middle Row */}
          <div className="grid grid-cols-3 gap-4">
            {/* Donut */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h2 className="font-bold text-slate-800 mb-4">Document Verification Overview</h2>
              <div className="flex items-center gap-4">
                <DonutChart />
                <div className="space-y-2 text-sm">
                  {[
                    { label: "Verified", val: "60% (986)", color: "#22c55e" },
                    { label: "Pending", val: "14% (172)", color: "#f59e0b" },
                    { label: "Failed", val: "7% (90)", color: "#ef4444" },
                    { label: "Partial / Review", val: "20% (250)", color: "#3b82f6" },
                  ].map((d) => (
                    <div key={d.label} className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-slate-600 text-xs">{d.label}</span>
                      <span className="text-slate-800 text-xs font-semibold ml-auto">{d.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Verifications */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-800">Recent Verifications</h2>
                <button className="text-blue-500 text-xs font-semibold hover:text-blue-700">View All</button>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-400 text-left">
                    <th className="pb-2 font-medium">Name</th>
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Risk</th>
                    <th className="pb-2 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentVerifications.map((r, i) => (
                    <tr key={i}>
                      <td className="py-2 font-medium text-slate-700">{r.name}</td>
                      <td className="py-2 text-slate-500">{r.type}</td>
                      <td className="py-2"><Badge status={r.status} /></td>
                      <td className="py-2"><RiskCell score={r.risk} /></td>
                      <td className="py-2 text-slate-400">{r.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Gauge */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-bold text-slate-800">Risk Score Distribution</h2>
                <select className="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-600 focus:outline-none">
                  <option>This Month</option>
                  <option>Last Month</option>
                </select>
              </div>
              <div className="flex justify-center mt-2">
                <GaugeChart value={riskScore} />
              </div>
              <div className="flex items-center gap-2 mt-1 bg-green-50 rounded-xl px-3 py-2">
                <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>
                <span className="text-xs text-green-700 font-medium">Most verifications are in the safe zone.</span>
              </div>
            </div>
          </div>

          {/* ── Workflow Row: 4 panels ── */}
          <div className="grid grid-cols-4 gap-4">

            {/* 1. Upload Document */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <span className="bg-slate-800 text-white text-xs font-bold px-2 py-0.5 rounded-lg">1. Upload Document</span>
                {uploadStatus !== "idle" && (
                  <button onClick={resetUpload} className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1">
                    <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d={icons.refresh}/></svg>
                    Reset
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 mb-3">Upload Document<br /><span className="text-slate-400">Dashboard › Upload Document</span></p>

              <input id="ndpg-file-input" type="file" accept=".jpg,.jpeg,.png,.pdf" style={{ display: "none" }} onChange={handleFileInputChange} />

              <div
                onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}
                onClick={uploadStatus === "idle" ? triggerFilePicker : undefined}
                className={[
                  "border-2 border-dashed rounded-xl p-4 flex flex-col items-center gap-2 mb-3 transition-all",
                  isDragOver ? "border-blue-400 bg-blue-50 cursor-copy" :
                  uploadStatus === "idle" ? "border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50 cursor-pointer" :
                  uploadStatus === "uploading" ? "border-blue-200 bg-blue-50 cursor-wait" :
                  uploadStatus === "success" ? "border-green-300 bg-green-50 cursor-default" :
                  "border-red-300 bg-red-50 cursor-default"
                ].join(" ")}
              >
                {uploadStatus === "idle" && (
                  <>
                    <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={isDragOver ? "#2563eb" : "#94a3b8"} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 16l-4-4-4 4M12 12v9"/><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
                    </svg>
                    <p className="text-xs text-slate-500 text-center">
                      {isDragOver ? <span className="text-blue-600 font-semibold">Drop to upload!</span> : <>Drag & drop your file here<br /><span className="text-slate-400">or</span></>}
                    </p>
                    <button onClick={(e) => { e.stopPropagation(); triggerFilePicker(); }} className="bg-blue-600 text-white text-xs px-4 py-1.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors">Browse Files</button>
                    <p className="text-xs text-slate-400">Supports: JPG, PNG, PDF (Max 10MB)</p>
                  </>
                )}
                {uploadStatus === "uploading" && (
                  <>
                    <div style={{ width: 28, height: 28, border: "2.5px solid #bfdbfe", borderTopColor: "#2563eb", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                    <p className="text-xs text-blue-700 font-semibold">Uploading…</p>
                    <p className="text-xs text-slate-400 truncate max-w-full px-2">{selectedFile?.name}</p>
                  </>
                )}
                {uploadStatus === "success" && (
                  <>
                    <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center">
                      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                    </div>
                    <p className="text-xs text-green-700 font-semibold">Upload Successful ✅</p>
                    <p className="text-xs text-slate-500 truncate max-w-full px-2">{selectedFile?.name}</p>
                  </>
                )}
                {uploadStatus === "error" && (
                  <>
                    <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center">
                      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d={icons.x}/></svg>
                    </div>
                    <p className="text-xs text-red-600 font-semibold">Upload Failed ❌</p>
                    <p className="text-xs text-slate-400 text-center px-2">{uploadMessage}</p>
                    <button onClick={(e) => { e.stopPropagation(); triggerFilePicker(); }} className="text-xs border border-red-300 text-red-600 px-3 py-1 rounded-lg hover:bg-red-50">Try Again</button>
                  </>
                )}
              </div>

              {statusBar[uploadStatus] && (
                <div className={`flex items-center gap-2 rounded-lg px-3 py-1.5 mb-3 border text-xs font-medium ${statusBar[uploadStatus].bg} ${statusBar[uploadStatus].border} ${statusBar[uploadStatus].text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusBar[uploadStatus].dot}`} />
                  {uploadStatus === "uploading" && "Sending to FastAPI on port 8000…"}
                  {uploadStatus === "success" && `Backend returned ${convertedImages.length} converted image(s)`}
                  {uploadStatus === "error" && "Ensure uvicorn is running: uvicorn app:app --reload"}
                </div>
              )}

              {convertedImages.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold text-slate-600 mb-1.5">Converted Pages ({convertedImages.length})</p>
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {convertedImages.map((img, i) => (
                      <img key={i} src={`http://127.0.0.1:8000/${img}`} alt={`Page ${i + 1}`}
                        className="h-16 w-auto rounded border border-slate-200 flex-shrink-0 object-cover"
                        onError={(e) => { e.target.style.display = "none"; }} />
                    ))}
                  </div>
                </div>
              )}

              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

              <p className="text-xs font-semibold text-slate-600 mb-2">Select Document Type</p>
              <div className="grid grid-cols-5 gap-1">
                {docTypes.map((d) => (
                  <button key={d.label} onClick={() => setSelectedDocType(d.label)}
                    className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg border transition-all ${selectedDocType === d.label ? "border-blue-400 bg-blue-50" : "border-slate-100 hover:border-blue-300 hover:bg-blue-50"}`}>
                    <span className="text-base">{d.icon}</span>
                    <span className={`text-center leading-tight ${selectedDocType === d.label ? "text-blue-600 font-semibold" : "text-slate-500"}`} style={{ fontSize: "8px" }}>{d.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. OCR & Extracted Data */}
            {/* 2. OCR & Extracted Data */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-slate-800 text-white text-xs font-bold px-2 py-0.5 rounded-lg">
                  2. OCR & Extracted Data
                </span>
              </div>

              <p className="text-xs text-slate-500 mb-3">
                OCR & Extracted Data
                <br />
                <span className="text-slate-400">
                  Dashboard › Scan & Verify › OCR Result
                </span>
              </p>

              <div className="flex gap-2 mb-3">

                {/* LEFT CARD (dynamic preview) */}
                <div className="w-28 flex-shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-gradient-to-b from-orange-50 to-white p-1.5">
                  <div className="flex items-center gap-1 mb-1">
                    <div className="w-2 h-2 rounded-full bg-orange-400" />
                    <span className="text-orange-500 font-bold" style={{ fontSize: "5px" }}>
                      GOVERNMENT OF INDIA
                    </span>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-slate-200 mx-auto mb-1 flex items-center justify-center">
                    <span className="text-slate-400 text-xs">👤</span>
                  </div>

                  {/* ✅ Dynamic name */}
                  <p className="text-center text-slate-700 font-semibold" style={{ fontSize: "6px" }}>
                    {extractedData?.name?.[0] || "—"}
                  </p>

                  <p className="text-center text-slate-500" style={{ fontSize: "5px" }}>
                    Aadhaar
                  </p>

                  {/* ✅ Dynamic Aadhaar */}
                  <p className="text-center text-blue-700 font-bold mt-1" style={{ fontSize: "6px" }}>
                    {extractedData?.aadhaar?.[0] || "—"}
                  </p>
                </div>

                {/* RIGHT SIDE (dynamic extracted fields) */}
                <div className="flex-1 text-xs space-y-1">
                  <p className="text-slate-400 font-medium text-xs mb-1">
                    Extracted Information
                  </p>

                  {[
                    ["Name", extractedData?.name?.[0]],
                    ["DOB", extractedData?.dob?.[0]],
                    ["Gender", extractedData?.gender?.[0]],
                    ["Aadhaar No.", extractedData?.aadhaar?.[0]],
                    ["Mobile", extractedData?.mobile?.[0]],
                    ["PIN", extractedData?.pin?.[0]],
                  ].map(([k, v]) => (
                    <div key={k} className="flex gap-1">
                      <span
                        className="text-slate-400 w-16 flex-shrink-0"
                        style={{ fontSize: "9px" }}
                      >
                        {k}
                      </span>
                      <span
                        className="text-slate-700 font-medium"
                        style={{ fontSize: "9px" }}
                      >
                        {v || "-"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 text-xs border border-slate-200 rounded-lg py-1.5 font-medium text-slate-600 hover:bg-slate-50">
                  Re-Scan
                </button>

                <button className="flex-1 text-xs border border-blue-200 text-blue-600 rounded-lg py-1.5 font-medium hover:bg-blue-50">
                  Download JSON
                </button>

                <button className="flex-1 text-xs bg-blue-600 text-white rounded-lg py-1.5 font-medium hover:bg-blue-700">
                  Verify Document
                </button>
              </div>
            </div>

            {/* 3. Verification & Risk Analysis */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-slate-800 text-white text-xs font-bold px-2 py-0.5 rounded-lg">3. Verification & Risk Analysis</span>
              </div>
              <p className="text-xs text-slate-500 mb-3">Verification & Risk Analysis<br /><span className="text-slate-400">Dashboard › KYC Verifications › Details</span></p>
              <div className="flex gap-3 mb-3">
                <div className="flex-1 text-center">
                  <p className="text-xs font-semibold text-slate-600 mb-2">Verification Status</p>
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-1">
                    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>
                  </div>
                  <p className="text-green-600 font-bold text-sm">Verified</p>
                  <p className="text-slate-400 text-xs mt-0.5">Document has been verified successfully.</p>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-600 mb-2">Verification Checks</p>
                  <div className="space-y-1.5">
                    {verificationChecks.map((c) => (
                      <div key={c} className="flex items-center gap-1.5">
                        <div className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                          <svg width={9} height={9} viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                        </div>
                        <span className="text-slate-600" style={{ fontSize: "9px" }}>{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-2 mb-3">
                <p className="text-xs font-semibold text-slate-600 mb-1">Risk Score</p>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full border-4 border-green-400 flex items-center justify-center">
                    <span className="text-green-600 font-bold text-sm">{riskScore}</span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">/100</p>
                    <p className="text-green-500 font-semibold text-xs">
                      {riskScore < 40 ? "Low Risk" : riskScore < 70 ? "Medium Risk" : "High Risk"}
                    </p>
                    <p className="text-slate-400" style={{ fontSize: "9px" }}>No significant risk detected</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 text-xs border border-slate-200 rounded-lg py-1.5 font-medium text-slate-600 hover:bg-slate-50">View Full Report</button>
                <button className="flex-1 text-xs bg-blue-600 text-white rounded-lg py-1.5 font-medium hover:bg-blue-700">Download Report</button>
              </div>
            </div>

            {/* 4. Masked Output — updated, image only + download */}
            <MaskedOutputPanel
              maskedImage={maskedImage}
              maskStatus={maskStatus}
              onRunMask={runMasking}
              canMask={uploadStatus === "success"}
            />
          </div>

          {/* All Documents Table */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <h2 className="font-bold text-slate-800 mb-3">All Documents</h2>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-slate-400 text-left border-b border-slate-100">
                  <th className="pb-1.5 font-medium">ID</th>
                  <th className="pb-1.5 font-medium">Name</th>
                  <th className="pb-1.5 font-medium">Type</th>
                  <th className="pb-1.5 font-medium">Status</th>
                  <th className="pb-1.5 font-medium">Risk</th>
                  <th className="pb-1.5 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {allDocuments.map((d, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="py-1.5 text-slate-500">{d.id}</td>
                    <td className="py-1.5 font-medium text-slate-700">{d.name}</td>
                    <td className="py-1.5 text-slate-500">{d.type}</td>
                    <td className="py-1.5"><Badge status={d.status} /></td>
                    <td className="py-1.5"><RiskCell score={d.risk} /></td>
                    <td className="py-1.5 text-slate-400">{d.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between mt-2">
              <button className="text-slate-400 hover:text-slate-600 text-xs">‹</button>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((p) => (
                  <button key={p} className={`w-5 h-5 rounded text-xs font-medium ${p === 1 ? "bg-blue-600 text-white" : "text-slate-500 hover:bg-slate-100"}`}>{p}</button>
                ))}
              </div>
              <button className="text-slate-400 hover:text-slate-600 text-xs">›</button>
            </div>
          </div>

          {/* Footer */}
          <div className="rounded-2xl px-6 py-4 flex items-center gap-8" style={{ background: "#0f172a" }}>
            <span className="text-white font-bold text-sm flex-shrink-0">NDPG Features</span>
            {[
              { icon: "🔍", title: "High Accuracy OCR", sub: "Extract data with AI power" },
              { icon: "📂", title: "Multi Document Support", sub: "Aadhaar, PAN, DL & more" },
              { icon: "⚠️", title: "Risk Analysis Engine", sub: "Detect fraud & anomalies" },
              { icon: "🔒", title: "Secure & Private", sub: "Data encryption & security" },
              { icon: "📊", title: "Reports & Export", sub: "Export PDF, JSON & CSV" },
            ].map((f) => (
              <div key={f.title} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-base flex-shrink-0">{f.icon}</div>
                <div>
                  <p className="text-white text-xs font-semibold">{f.title}</p>
                  <p className="text-slate-400 text-xs">{f.sub}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}