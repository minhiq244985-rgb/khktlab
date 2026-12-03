"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { FileDown, X, Loader2, Camera, CheckCircle2 } from "lucide-react";
import { experiments, categories, type Experiment } from "@/data/experiments";
import { EXPERIMENTS } from "@/lib/aiContext";

// Giữ lại nội dung khung WebGL sau khi vẽ để chụp ảnh sắc nét, không bị khung đen.
if (typeof window !== "undefined" && !(window as unknown as { __sl3dGl?: boolean }).__sl3dGl) {
  (window as unknown as { __sl3dGl?: boolean }).__sl3dGl = true;
  const orig = HTMLCanvasElement.prototype.getContext as (
    this: HTMLCanvasElement,
    id: string,
    attrs?: unknown
  ) => unknown;
  HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement,
    id: string,
    attrs?: unknown
  ) {
    if (id === "webgl" || id === "webgl2" || id === "experimental-webgl") {
      attrs = { ...((attrs as object) || {}), preserveDrawingBuffer: true };
    }
    return orig.call(this, id, attrs);
  } as typeof HTMLCanvasElement.prototype.getContext;
}

interface CapturedParam {
  label: string;
  value: string;
}

interface CapturedSnapshot {
  imageDataUrl: string | null;
  params: CapturedParam[];
  theoryFormula: string | null;
  timestamp: string;
}

const SUBJECT_NAMES: Record<string, string> = Object.fromEntries(
  categories.map((c) => [c.id, c.name])
);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function captureCanvasPng(): string | null {
  try {
    const canvases = Array.from(document.querySelectorAll("canvas")).filter(
      (c) => c.width > 50 && c.height > 50
    );
    if (!canvases.length) return null;
    canvases.sort((a, b) => b.width * b.height - a.width * a.height);
    const target = canvases[0];

    const maxW = 1200;
    const scale = Math.min(1, maxW / Math.max(target.width, target.height));
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(target.width * scale));
    out.height = Math.max(1, Math.round(target.height * scale));
    const ctx = out.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#0a0d1f";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(target, 0, 0, out.width, out.height);
    return out.toDataURL("image/png");
  } catch {
    return null;
  }
}

function collectLiveParameters(): { params: CapturedParam[]; theoryFormula: string | null } {
  const params: CapturedParam[] = [];
  const seenLabels = new Set<string>();

  const pushParam = (rawLabel: string, rawValue: string) => {
    const label = rawLabel.replace(/\s+/g, " ").trim();
    const value = rawValue.replace(/\s+/g, " ").trim();
    if (!label || !value || label.length > 90 || value.length > 90) return;
    const key = label.toLowerCase();
    if (seenLabels.has(key)) return;
    seenLabels.add(key);
    params.push({ label, value });
  };

  // 1. Đọc tất cả thanh trượt, ô nhập, lựa chọn đang hiển thị
  document.querySelectorAll("input, select, textarea").forEach((el) => {
    if (el.closest("[data-ai-ignore]") || el.closest("[data-pdf-ignore]")) return;
    const inp = el as HTMLInputElement;
    const type = inp.type;
    if (type === "hidden" || type === "password") return;

    // Kiểm tra cấu trúc ControlSlider / slider tiêu chuẩn (previousElementSibling có 2 span)
    const prev = el.previousElementSibling;
    if (prev && prev.children.length >= 2) {
      const lbl = prev.children[0]?.textContent || "";
      const val = prev.children[1]?.textContent || "";
      if (lbl.trim() && val.trim()) {
        pushParam(lbl, val);
        return;
      }
    }

    const label =
      el.getAttribute("aria-label") ||
      inp.labels?.[0]?.textContent ||
      el.closest("label")?.textContent ||
      prev?.textContent ||
      el.parentElement?.firstElementChild?.textContent ||
      "";

    let value = "";
    if (type === "checkbox" || type === "radio") {
      value = inp.checked ? "Bật" : "Tắt";
    } else if (el.tagName === "SELECT") {
      value = Array.from((el as HTMLSelectElement).selectedOptions || [])
        .map((o) => o.text)
        .join(", ");
    } else {
      value = inp.value;
    }

    if (label && value) {
      pushParam(label, value);
    }
  });

  // 2. Đọc các chỉ số kết quả đo / HUD dạng cặp nhãn - giá trị (.flex.justify-between)
  document.querySelectorAll(".flex.justify-between").forEach((row) => {
    if (
      row.closest("[data-ai-ignore]") ||
      row.closest("[data-pdf-ignore]") ||
      row.closest("header") ||
      row.closest("nav")
    ) {
      return;
    }
    if (row.children.length === 2 && params.length < 28) {
      const lbl = row.children[0]?.textContent || "";
      const val = row.children[1]?.textContent || "";
      if (lbl && val && !lbl.includes("Điều Khiển") && !val.includes("Reset")) {
        pushParam(lbl, val);
      }
    }
  });

  // 3. Đọc bảng dữ liệu thực nghiệm (<table>) nếu có
  document.querySelectorAll("table").forEach((table) => {
    if (table.closest("[data-ai-ignore]") || table.closest("[data-pdf-ignore]")) return;
    const rows = Array.from(table.querySelectorAll("tr")).slice(0, 8);
    const headers = Array.from(rows[0]?.querySelectorAll("th, td") || []).map((c) =>
      (c.textContent || "").trim()
    );
    rows.slice(1).forEach((tr, idx) => {
      if (params.length >= 30) return;
      const cells = Array.from(tr.querySelectorAll("td")).map((c) =>
        (c.textContent || "").trim()
      );
      if (cells.length >= 2) {
        const summary = cells
          .map((c, i) => (headers[i] ? `${headers[i]}: ${c}` : c))
          .join(" | ");
        pushParam(`Mẫu đo #${idx + 1}`, summary);
      }
    });
  });

  // 4. Tìm công thức / cơ sở lý thuyết đang hiển thị trên trang
  let theoryFormula: string | null = null;
  const formulaEl = document.querySelector("section .font-mono, [data-pdf-formula]");
  if (formulaEl && !formulaEl.closest("[data-ai-ignore]")) {
    const txt = (formulaEl.textContent || "").replace(/\s+/g, " ").trim();
    if (txt && txt.length <= 240) {
      theoryFormula = txt;
    }
  }

  return { params: params.slice(0, 30), theoryFormula };
}

function resolveExperimentMeta(slug: string): {
  title: string;
  subject: string;
  gradeLabel: string;
  description: string;
  topics: string[];
  phenomena: string[];
} {
  const exp: Experiment | undefined = experiments.find((e) => e.id === slug);
  const aiMeta = EXPERIMENTS[slug];

  const title = exp?.title || aiMeta?.title || slug;
  const subject = exp
    ? SUBJECT_NAMES[exp.category] || "Khoa học tự nhiên"
    : aiMeta?.subject || "Khoa học tự nhiên";
  const gradeLabel = exp?.grade ? `Lớp ${exp.grade}` : "Mở rộng / Liên môn";
  const description = exp?.description || "Mô phỏng thí nghiệm ảo tương tác 3D trên ScienceLab 3D.";
  const topics = exp?.topics || [];
  const phenomena = exp?.realWorldPhenomena || [];

  return { title, subject, gradeLabel, description, topics, phenomena };
}

export default function ExportLabPdfButton() {
  const pathname = usePathname() || "";
  const match = pathname.match(/^\/experiments\/([^/]+)/);
  const slug = match ? match[1] : null;

  const [modalOpen, setModalOpen] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [className, setClassName] = useState("");
  const [notes, setNotes] = useState("");
  const [exporting, setExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<CapturedSnapshot | null>(null);

  if (!slug) return null;

  const meta = resolveExperimentMeta(slug);

  const handleOpenModal = () => {
    setErrorMsg(null);
    const imageDataUrl = captureCanvasPng();
    const { params, theoryFormula } = collectLiveParameters();
    const timestamp = new Date().toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    setSnapshot({ imageDataUrl, params, theoryFormula, timestamp });
    setModalOpen(true);
  };

  const handleExportPdf = async () => {
    if (typeof window === "undefined" || !snapshot) return;
    setExporting(true);
    setErrorMsg(null);

    let reportContainer: HTMLDivElement | null = null;
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      reportContainer = document.createElement("div");
      reportContainer.setAttribute("data-pdf-ignore", "true");
      reportContainer.style.position = "fixed";
      reportContainer.style.left = "-10000px";
      reportContainer.style.top = "0";
      reportContainer.style.width = "794px";
      reportContainer.style.backgroundColor = "#ffffff";
      reportContainer.style.color = "#0f172a";
      reportContainer.style.fontFamily = "'Inter', 'Segoe UI', Arial, sans-serif";
      reportContainer.style.padding = "36px 40px";
      reportContainer.style.boxSizing = "border-box";
      reportContainer.style.lineHeight = "1.5";

      const displayStudent = studentName.trim() || "Học sinh thực hành";
      const displayClass = className.trim() || "—";
      const displayNotes =
        notes.trim() ||
        "Đã hoàn thành thao tác mô phỏng 3D và ghi nhận các thông số thực nghiệm theo hướng dẫn.";

      const paramsRowsHtml =
        snapshot.params.length > 0
          ? snapshot.params
              .map(
                (p, idx) => `
              <tr style="background:${idx % 2 === 0 ? "#f8fafc" : "#ffffff"};">
                <td style="padding:7px 10px;border:1px solid #cbd5e1;font-size:12.5px;color:#334155;width:55%;">${escapeHtml(
                  p.label
                )}</td>
                <td style="padding:7px 10px;border:1px solid #cbd5e1;font-size:12.5px;font-weight:600;color:#0f172a;font-family:monospace;">${escapeHtml(
                  p.value
                )}</td>
              </tr>`
              )
              .join("")
          : `<tr><td colspan="2" style="padding:10px;border:1px solid #cbd5e1;font-size:12.5px;color:#64748b;text-align:center;">Thí nghiệm đang ở trạng thái mặc định hoặc không có thanh trượt thông số.</td></tr>`;

      const topicsHtml =
        meta.topics.length > 0
          ? `<div style="margin-top:8px;font-size:12.5px;color:#334155;"><strong>Từ khóa / Trọng tâm:</strong> ${escapeHtml(
              meta.topics.join(" • ")
            )}</div>`
          : "";

      const formulaHtml = snapshot.theoryFormula
        ? `<div style="margin-top:8px;padding:8px 12px;background:#f1f5f9;border-left:4px solid #4f46e5;border-radius:4px;font-family:monospace;font-size:13px;color:#1e293b;">${escapeHtml(
            snapshot.theoryFormula
          )}</div>`
        : "";

      const phenomenaHtml =
        meta.phenomena.length > 0
          ? `<ul style="margin:8px 0 0 18px;padding:0;font-size:12.5px;color:#334155;">${meta.phenomena
              .slice(0, 3)
              .map((ph) => `<li style="margin-bottom:4px;">${escapeHtml(ph)}</li>`)
              .join("")}</ul>`
          : "";

      const imageSectionHtml = snapshot.imageDataUrl
        ? `<div style="margin-top:16px;">
            <div style="font-size:13.5px;font-weight:700;color:#1e293b;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:8px;border-bottom:1.5px solid #e2e8f0;padding-bottom:4px;">
              2. Hình ảnh kết quả mô phỏng 3D
            </div>
            <div style="text-align:center;background:#0a0d1f;border-radius:8px;padding:8px;border:1px solid #cbd5e1;">
              <img src="${snapshot.imageDataUrl}" style="max-width:100%;max-height:290px;object-fit:contain;border-radius:4px;display:inline-block;" />
            </div>
          </div>`
        : "";

      reportContainer.innerHTML = `
        <div style="border-bottom:2.5px solid #4f46e5;padding-bottom:12px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:flex-end;">
          <div>
            <div style="font-size:11px;font-weight:700;color:#4f46e5;letter-spacing:1px;text-transform:uppercase;">HỆ THỐNG PHÒNG THÍ NGHIỆM ẢO 3D</div>
            <h1 style="margin:4px 0 0;font-size:19px;font-weight:800;color:#0f172a;">PHIẾU BÁO CÁO KẾT QUẢ THÍ NGHIỆM ẢO — SCIENCELAB 3D</h1>
          </div>
          <div style="text-align:right;font-size:11px;color:#64748b;">
            <div>Mã bài: <strong>${escapeHtml(slug)}</strong></div>
            <div>Ngày xuất: ${escapeHtml(snapshot.timestamp)}</div>
          </div>
        </div>

        <div style="font-size:13.5px;font-weight:700;color:#1e293b;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:8px;border-bottom:1.5px solid #e2e8f0;padding-bottom:4px;">
          1. Thông tin chung
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:8px;">
          <tr>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;background:#f8fafc;width:22%;font-weight:600;color:#334155;">Họ và tên:</td>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;width:33%;font-weight:700;color:#0f172a;">${escapeHtml(displayStudent)}</td>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;background:#f8fafc;width:18%;font-weight:600;color:#334155;">Lớp:</td>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;width:27%;color:#0f172a;">${escapeHtml(displayClass)}</td>
          </tr>
          <tr>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#334155;">Môn học:</td>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;color:#0f172a;">${escapeHtml(meta.subject)}</td>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#334155;">Khối lớp:</td>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;color:#0f172a;">${escapeHtml(meta.gradeLabel)}</td>
          </tr>
          <tr>
            <td style="padding:6px 10px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:600;color:#334155;">Bài thí nghiệm:</td>
            <td colspan="3" style="padding:6px 10px;border:1px solid #cbd5e1;font-weight:700;color:#312e81;">${escapeHtml(meta.title)}</td>
          </tr>
        </table>

        ${imageSectionHtml}

        <div style="margin-top:16px;">
          <div style="font-size:13.5px;font-weight:700;color:#1e293b;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:8px;border-bottom:1.5px solid #e2e8f0;padding-bottom:4px;">
            ${snapshot.imageDataUrl ? "3" : "2"}. Thông số thiết lập &amp; Kết quả đo thực tế
          </div>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#e0e7ff;">
                <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;font-size:12.5px;color:#1e1b4b;">Thông số / Đại lượng</th>
                <th style="padding:7px 10px;border:1px solid #cbd5e1;text-align:left;font-size:12.5px;color:#1e1b4b;">Giá trị ghi nhận</th>
              </tr>
            </thead>
            <tbody>
              ${paramsRowsHtml}
            </tbody>
          </table>
        </div>

        <div style="margin-top:16px;">
          <div style="font-size:13.5px;font-weight:700;color:#1e293b;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:8px;border-bottom:1.5px solid #e2e8f0;padding-bottom:4px;">
            ${snapshot.imageDataUrl ? "4" : "3"}. Cơ sở lý thuyết &amp; Hiện tượng thực tế
          </div>
          <div style="font-size:12.5px;color:#334155;">${escapeHtml(meta.description)}</div>
          ${formulaHtml}
          ${topicsHtml}
          ${phenomenaHtml}
        </div>

        <div style="margin-top:16px;">
          <div style="font-size:13.5px;font-weight:700;color:#1e293b;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:8px;border-bottom:1.5px solid #e2e8f0;padding-bottom:4px;">
            ${snapshot.imageDataUrl ? "5" : "4"}. Nhận xét kết quả thực hành
          </div>
          <div style="padding:10px 12px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:12.5px;color:#0f172a;min-height:48px;">
            ${escapeHtml(displayNotes)}
          </div>
        </div>

        <div style="margin-top:20px;padding-top:10px;border-top:1px dashed #cbd5e1;display:flex;justify-content:space-between;font-size:11px;color:#64748b;">
          <span>Xuất trực tiếp từ trình duyệt (Hỗ trợ ngoại tuyến PWA)</span>
          <span>ScienceLab 3D • ${escapeHtml(snapshot.timestamp)}</span>
        </div>
      `;

      document.body.appendChild(reportContainer);

      const canvas = await html2canvas(reportContainer, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 2) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Phieu_bao_cao_${slug}.pdf`);
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Không thể tạo PDF: ${err.message}`
          : "Có lỗi xảy ra khi xuất phiếu PDF."
      );
    } finally {
      if (reportContainer && reportContainer.parentNode) {
        reportContainer.parentNode.removeChild(reportContainer);
      }
      setExporting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        data-ai-ignore="true"
        data-pdf-ignore="true"
        onClick={handleOpenModal}
        aria-label="Xuất phiếu PDF"
        title="Xuất phiếu báo cáo thực hành (PDF)"
        className="fixed right-4 bottom-[76px] sm:bottom-4 sm:right-[140px] z-[69] h-11 sm:h-[52px] px-3.5 sm:px-4 rounded-full border border-white/30 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm cursor-pointer shadow-[0_6px_20px_rgba(16,185,129,0.45)] flex items-center gap-2 transition-all active:scale-95"
      >
        <FileDown size={17} />
        <span>Xuất phiếu PDF</span>
      </button>

      {modalOpen && (
        <div
          data-ai-ignore="true"
          data-pdf-ignore="true"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4"
          onClick={() => !exporting && setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-slate-900 border border-emerald-500/40 text-slate-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-emerald-700/80 to-teal-700/80 border-b border-white/10">
              <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                <FileDown size={18} />
                <span>Xuất Phiếu Báo Cáo Thực Hành</span>
              </div>
              <button
                type="button"
                disabled={exporting}
                onClick={() => setModalOpen(false)}
                aria-label="Đóng"
                className="p-1 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 space-y-3.5 max-h-[82vh] overflow-y-auto">
              <div className="rounded-xl bg-slate-800/80 border border-white/10 p-3 space-y-2">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
                  {meta.subject} • {meta.gradeLabel}
                </div>
                <div className="text-sm font-bold text-white leading-snug">{meta.title}</div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Camera size={14} className={snapshot?.imageDataUrl ? "text-emerald-400" : "text-amber-400"} />
                    {snapshot?.imageDataUrl ? "Đã chụp khung 3D" : "Không có khung 3D"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 size={14} className="text-sky-400" />
                    {snapshot?.params.length ?? 0} thông số ghi nhận
                  </span>
                </div>
                {snapshot?.imageDataUrl && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-white/10 bg-[#0a0d1f]">
                    <img
                      src={snapshot.imageDataUrl}
                      alt="Xem trước khung hình 3D"
                      className="w-full h-28 object-contain"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Họ và tên học sinh
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Có thể để trống"
                    maxLength={80}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Lớp
                  </label>
                  <input
                    type="text"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="VD: 10A1"
                    maxLength={30}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Ghi chú / Nhận xét kết quả
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Nhận xét hiện tượng, sai số hoặc kết luận thực hành (có thể để trống)..."
                  maxLength={600}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {errorMsg && (
                <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg px-3 py-2">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportPdf}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white text-sm font-bold flex items-center gap-2 shadow-lg transition-all"
                >
                  {exporting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Đang tạo PDF...</span>
                    </>
                  ) : (
                    <>
                      <FileDown size={16} />
                      <span>Tải xuống file PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
