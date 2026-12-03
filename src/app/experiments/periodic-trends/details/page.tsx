"use client";

import Link from "next/link";

export default function PeriodicTrendsDetails() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-indigo-950/40 text-gray-100">
      <div className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-indigo-500/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-indigo-400">
              ⚛️ Bảng Tuần Hoàn &amp; Định Luật Tuần Hoàn (Hóa Học 10)
            </h1>
            <p className="text-sm text-gray-400 mt-1">Cơ sở lý thuyết SGK Hóa học 10</p>
          </div>
          <Link
            href="/experiments/periodic-trends"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-all"
          >
            ← Quay lại mô phỏng 3D
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-indigo-400 mb-3">1. Nguyên tắc sắp xếp &amp; Định luật tuần hoàn</h2>
          <p className="text-gray-300 leading-relaxed">
            Các nguyên tố được sắp xếp theo chiều tăng dần của <strong>điện tích hạt nhân nguyên tử (Z)</strong>.
            Tính chất của các nguyên tố và đơn chất, cũng như thành phần và tính chất của các hợp chất tạo nên từ các nguyên tố đó <strong>biến đổi tuần hoàn</strong> theo chiều tăng của điện tích hạt nhân.
          </p>
        </section>

        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-indigo-400 mb-3">2. Quy luật biến đổi tuần hoàn (SGK Hóa học 10)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-300">
            <div className="bg-gray-800/60 rounded-lg p-4">
              <div className="font-semibold text-sky-300 mb-1">Trong một chu kì (từ trái sang phải):</div>
              <ul className="list-disc list-inside space-y-1">
                <li>Bán kính nguyên tử <strong>giảm dần</strong>.</li>
                <li>Độ âm điện và tính phi kim <strong>tăng dần</strong>.</li>
                <li>Tính kim loại <strong>giảm dần</strong>.</li>
              </ul>
            </div>
            <div className="bg-gray-800/60 rounded-lg p-4">
              <div className="font-semibold text-emerald-300 mb-1">Trong một nhóm A (từ trên xuống dưới):</div>
              <ul className="list-disc list-inside space-y-1">
                <li>Số lớp electron tăng → Bán kính nguyên tử <strong>tăng dần</strong>.</li>
                <li>Độ âm điện và tính phi kim <strong>giảm dần</strong>.</li>
                <li>Tính kim loại <strong>tăng dần</strong>.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
