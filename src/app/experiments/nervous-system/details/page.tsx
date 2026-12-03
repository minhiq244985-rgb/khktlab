"use client";

import Link from "next/link";

export default function NervousSystemDetails() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-pink-950/40 text-gray-100">
      <div className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-pink-500/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-pink-400">
              ⚡ Điện Thế Hoạt Động &amp; Truyền Tin Qua Xináp (Sinh Học 11)
            </h1>
            <p className="text-sm text-gray-400 mt-1">Cơ sở lý thuyết Cảm ứng ở động vật SGK Sinh học 11</p>
          </div>
          <Link
            href="/experiments/nervous-system"
            className="px-4 py-2 bg-pink-600 hover:bg-pink-500 text-white font-medium rounded-lg transition-all"
          >
            ← Quay lại mô phỏng 3D
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-pink-400 mb-3">1. Điện thế nghỉ &amp; Điện thế hoạt động</h2>
          <div className="space-y-3 text-sm text-gray-300">
            <p>
              <strong>Điện thế nghỉ (khoảng −70 mV):</strong> Ở trạng thái không bị kích thích, mặt trong màng nơron tích điện âm, mặt ngoài tích điện dương.
            </p>
            <p>
              <strong>Điện thế hoạt động:</strong> Khi bị kích thích đạt ngưỡng, kênh <code className="text-sky-300">Na⁺</code> mở ra làm Na⁺ ồ ạt vào trong gây <strong>mất phân cực → đảo cực</strong> (+30 mV), sau đó kênh <code className="text-emerald-300">K⁺</code> mở để tái phân cực về trạng thái nghỉ.
            </p>
            <p>
              Trên sợi thần kinh có bao <strong>myelin</strong>, xung thần kinh lan truyền theo cách <strong>nhảy cóc</strong> qua các eo Ranvier với tốc độ rất nhanh và tiết kiệm năng lượng.
            </p>
          </div>
        </section>

        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-pink-400 mb-3">2. Truyền tin qua xináp hóa học</h2>
          <ol className="list-decimal list-inside text-sm text-gray-300 space-y-1.5">
            <li>Xung thần kinh đến chùy xináp làm mở kênh <code className="text-amber-300">Ca²⁺</code>, Ca²⁺ đi vào trong chùy xináp.</li>
            <li>Ca²⁺ kích thích các bóng chứa chất trung gian hóa học gắn vào màng trước và giải phóng chất trung gian vào khe xináp.</li>
            <li>Chất trung gian gắn vào thụ thể ở màng sau xináp, làm xuất hiện điện thế hoạt động ở tế bào tiếp theo và truyền tin theo <strong>một chiều</strong>.</li>
          </ol>
        </section>
      </div>
    </div>
  );
}
