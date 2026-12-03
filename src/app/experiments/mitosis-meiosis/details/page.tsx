"use client";

import Link from "next/link";

export default function MitosisMeiosisDetails() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-purple-950/40 text-gray-100">
      <div className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-purple-500/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-purple-400">
              🧬 Nguyên Phân &amp; Giảm Phân (Sinh Học 10)
            </h1>
            <p className="text-sm text-gray-400 mt-1">Cơ sở lý thuyết phân bào SGK Sinh học 10</p>
          </div>
          <Link
            href="/experiments/mitosis-meiosis"
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-lg transition-all"
          >
            ← Quay lại mô phỏng 3D
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-purple-400 mb-3">1. Nguyên phân (Phân bào nguyên nhiễm)</h2>
          <p className="text-gray-300 leading-relaxed">
            Xảy ra ở tế bào sinh dưỡng và tế bào sinh dục sơ khai. Từ 1 tế bào mẹ (2n) qua 1 lần nhân đôi và 1 lần phân chia tạo ra <strong>2 tế bào con có bộ NST giống hệt nhau và giống tế bào mẹ (2n)</strong>.
          </p>
          <ul className="list-disc list-inside text-sm text-gray-300 mt-3 space-y-1">
            <li><strong>Kì đầu:</strong> NST kép dần co xoắn, màng nhân tiêu biến, thoi phân bào hình thành.</li>
            <li><strong>Kì giữa:</strong> Các NST kép co xoắn cực đại và xếp thành 1 hàng trên mặt phẳng xích đạo.</li>
            <li><strong>Kì sau:</strong> Các nhiễm sắc tử chị em tách nhau ở tâm động, di chuyển về hai cực tế bào.</li>
            <li><strong>Kì cuối:</strong> NST dãn xoắn, màng nhân tái lập, phân chia tế bào chất tạo 2 tế bào con.</li>
          </ul>
        </section>

        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-purple-400 mb-3">2. Giảm phân (Phân bào giảm nhiễm)</h2>
          <p className="text-gray-300 leading-relaxed">
            Xảy ra ở tế bào sinh dục chín khi tạo giao tử. Gồm 2 lần phân bào liên tiếp (Giảm phân I và Giảm phân II) nhưng chỉ có 1 lần nhân đôi NST, từ 1 tế bào (2n) tạo ra <strong>4 tế bào con có bộ NST đơn bội (n)</strong>.
          </p>
          <div className="mt-3 bg-gray-800/60 rounded-lg p-4 text-sm text-amber-300">
            Điểm đặc trưng: Ở kì đầu I xảy ra tiếp hợp và <strong>trao đổi chéo</strong> giữa các NST kép tương đồng; ở kì giữa I các cặp NST kép tương đồng xếp thành <strong>2 hàng</strong> trên mặt phẳng xích đạo, tạo nguồn biến dị tổ hợp phong phú.
          </div>
        </section>
      </div>
    </div>
  );
}
