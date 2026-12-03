"use client";

import Link from "next/link";

export default function EcosystemDetails() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-teal-950/40 text-gray-100">
      <div className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-teal-500/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-teal-400">
              🌿 Hệ Sinh Thái &amp; Dòng Năng Lượng (Sinh Học 12)
            </h1>
            <p className="text-sm text-gray-400 mt-1">Cơ sở lý thuyết &amp; Quy luật sinh thái SGK</p>
          </div>
          <Link
            href="/experiments/ecosystem"
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-medium rounded-lg transition-all"
          >
            ← Quay lại mô phỏng 3D
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-teal-400 mb-3">1. Chuỗi thức ăn &amp; Lưới thức ăn</h2>
          <p className="text-gray-300 leading-relaxed">
            Chuỗi thức ăn là một dãy các loài sinh vật có mối quan hệ dinh dưỡng với nhau, mỗi loài là một mắt xích
            vừa tiêu thụ mắt xích phía trước vừa bị mắt xích phía sau tiêu thụ. Nhiều chuỗi thức ăn có các mắt xích chung tạo thành lưới thức ăn.
          </p>
        </section>

        <section className="bg-gray-900/60 rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-teal-400 mb-3">2. Bậc dinh dưỡng &amp; Quy tắc 10% (Hiệu suất sinh thái)</h2>
          <div className="space-y-3">
            <div className="bg-gray-800/60 rounded-lg p-4">
              <div className="font-semibold text-emerald-300">Các bậc dinh dưỡng:</div>
              <p className="text-sm text-gray-300 mt-1">
                Sinh vật sản xuất (bậc 1) → Sinh vật tiêu thụ bậc 1 (động vật ăn thực vật) → Sinh vật tiêu thụ bậc 2 → Sinh vật tiêu thụ bậc cao.
              </p>
            </div>
            <div className="bg-gray-800/60 rounded-lg p-4">
              <div className="font-semibold text-amber-300">Dòng năng lượng &amp; Quy tắc 10%:</div>
              <p className="text-sm text-gray-300 mt-1">
                Khi chuyển từ bậc dinh dưỡng thấp lên bậc dinh dưỡng cao liền kề, phần lớn năng lượng bị thất thoát qua hô hấp và chất thải; chỉ khoảng <strong>10%</strong> năng lượng được tích lũy chuyển lên bậc tiếp theo.
              </p>
              <code className="block mt-2 text-amber-300 font-mono text-sm">
                H = (Năng lượng bậc sau / Năng lượng bậc trước) × 100% ≈ 10%
              </code>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
