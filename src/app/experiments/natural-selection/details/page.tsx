"use client";

import Link from "next/link";

export default function NaturalSelectionDetails() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-emerald-950/40 text-gray-100">
      <div className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-emerald-500/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-emerald-400">
              🦋 Chọn Lọc Tự Nhiên &amp; Tiến Hóa (Sinh Học 12)
            </h1>
            <p className="text-sm text-gray-400 mt-1">Cơ sở lý thuyết tiến hóa theo SGK Sinh học 12</p>
          </div>
          <Link
            href="/experiments/natural-selection"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition-all"
          >
            ← Quay lại mô phỏng 3D
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-emerald-400 mb-3">1. Khái niệm chọn lọc tự nhiên (CLTN)</h2>
          <p className="text-gray-300 leading-relaxed">
            Theo thuyết tiến hóa tổng hợp hiện đại, chọn lọc tự nhiên là quá trình phân hóa khả năng sống sót và sinh sản của các cá thể có kiểu gen khác nhau trong quần thể dưới tác động của điều kiện môi trường.
          </p>
        </section>

        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-emerald-400 mb-3">2. Vai trò của CLTN trong tiến hóa</h2>
          <ul className="list-disc list-inside text-sm text-gray-300 space-y-2">
            <li><strong>Đột biến</strong> tạo ra các alen mới (nguồn nguyên liệu sơ cấp), giao phối tạo biến dị tổ hợp (thứ cấp).</li>
            <li><strong>CLTN tác động trực tiếp lên kiểu hình</strong> và gián tiếp làm thay đổi tần số alen, thành phần kiểu gen của quần thể theo một hướng xác định.</li>
            <li>CLTN là nhân tố tiến hóa duy nhất <strong>quy định chiều hướng tiến hóa</strong> và hình thành các đặc điểm thích nghi của sinh vật với môi trường sống.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
