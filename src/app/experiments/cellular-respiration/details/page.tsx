"use client";

import Link from "next/link";

export default function CellularRespirationDetails() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-rose-950/40 text-gray-100">
      <div className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-rose-500/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-rose-400">
              🔥 Hô Hấp Tế Bào (Sinh Học 10)
            </h1>
            <p className="text-sm text-gray-400 mt-1">Cơ sở lý thuyết &amp; Quy trình mô phỏng SGK</p>
          </div>
          <Link
            href="/experiments/cellular-respiration"
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-medium rounded-lg transition-all"
          >
            ← Quay lại mô phỏng 3D
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-rose-400 mb-3">1. Khái niệm hô hấp tế bào</h2>
          <p className="text-gray-300 leading-relaxed">
            Hô hấp tế bào là quá trình phân giải các phân tử chất hữu cơ (chủ yếu là glucose) thành CO₂ và H₂O,
            đồng thời giải phóng năng lượng tích lũy trong các phân tử <code className="text-amber-300">ATP</code> cung cấp cho mọi hoạt động sống của tế bào.
          </p>
          <div className="mt-3 bg-gray-800/70 rounded-lg p-4 font-mono text-sm text-amber-300">
            C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + Năng lượng (ATP + Nhiệt)
          </div>
        </section>

        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-rose-400 mb-3">2. Các giai đoạn chính theo SGK Sinh học 10</h2>
          <div className="space-y-3">
            <div className="bg-gray-800/60 rounded-lg p-4">
              <div className="font-semibold text-sky-300">Giai đoạn 1: Đường phân (Tế bào chất)</div>
              <p className="text-sm text-gray-300 mt-1">
                Phân giải 1 phân tử glucose (6C) thành 2 phân tử axit pyruvic (3C), thu được <strong>2 ATP</strong> và <strong>2 NADH</strong> (không cần O₂).
              </p>
            </div>
            <div className="bg-gray-800/60 rounded-lg p-4">
              <div className="font-semibold text-amber-300">Giai đoạn 2: Oxy hóa pyruvate &amp; Chu trình Krebs (Chất nền ti thể)</div>
              <p className="text-sm text-gray-300 mt-1">
                Axit pyruvic chuyển thành Acetyl-CoA đi vào chu trình Krebs, giải phóng CO₂ và tạo ra <strong>2 ATP</strong>, <strong>6 NADH</strong>, <strong>2 FADH₂</strong> (cùng 2 NADH từ bước trung gian).
              </p>
            </div>
            <div className="bg-gray-800/60 rounded-lg p-4">
              <div className="font-semibold text-emerald-300">Giai đoạn 3: Chuỗi truyền electron hô hấp (Màng trong ti thể)</div>
              <p className="text-sm text-gray-300 mt-1">
                NADH và FADH₂ truyền electron tới O₂ (chất nhận cuối cùng tạo H₂O), tổng hợp khoảng <strong>26–28 ATP</strong> (tổng cộng ~30–32 ATP theo chương trình mới hoặc ~38 ATP theo tính toán lý thuyết).
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
