import React from 'react';
import { AlertCircle, AlertTriangle, Info, ShieldAlert } from 'lucide-react';

export const DEFAULT_DISCLAIMER_TEXT =
  'Miễn trừ trách nhiệm y khoa: Kết quả phân tích do trợ lý AI mô phỏng vai trò Dược sĩ lâm sàng cung cấp, chỉ phục vụ mục đích học tập, tra cứu và tham khảo chuyên môn cho sinh viên Dược. Thông tin này không thay thế chẩn đoán y khoa, quyết định kê đơn của bác sĩ hoặc hướng dẫn điều trị chính thức tại cơ sở y tế (Dược thư Quốc gia Việt Nam, Uptodate, Lexicomp, Micromedex). Luôn đối chiếu tài liệu chính thống và tham vấn bác sĩ/dược sĩ phụ trách trước khi áp dụng trên lâm sàng.';

export const SeverityGuide: React.FC = () => {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <p className="text-xs font-mono text-cyan-800 mb-2">
          Hỗ trợ thực hành Dược lâm sàng
        </p>
        <h2 className="font-display text-2xl font-bold text-slate-900 text-balance">
          Sẵn sàng kiểm tra tương tác thuốc tiềm ẩn
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
          Nhập danh sách các thuốc bệnh nhân đang sử dụng ở cột bên trái (hoặc chọn một ca lâm sàng mẫu) rồi nhấn{' '}
          <strong className="font-semibold text-slate-900">Phân tích</strong>. Hệ thống đóng vai trò Dược sĩ lâm sàng sẽ rà soát các cặp tương tác, phân loại mức độ nghiêm trọng và giải thích cơ chế dược động học / dược lực học ngắn gọn.
        </p>
      </section>

      <section
        id="thang-phan-loai"
        aria-labelledby="severity-scale-heading"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
      >
        <h3
          id="severity-scale-heading"
          className="font-display text-lg font-semibold text-slate-900 mb-5"
        >
          Thang phân loại mức độ nghiêm trọng tương tác thuốc
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-red-200 bg-red-50/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-700 font-semibold text-sm mb-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Nghiêm trọng</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Chống chỉ định phối hợp hoặc nguy cơ gây độc tính nặng, đe dọa tính mạng. Cần tránh dùng đồng thời hoặc thay thế phác đồ ngay.
            </p>
          </div>

          <div className="border border-amber-200 bg-amber-50/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm mb-2">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Trung bình</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Có ý nghĩa lâm sàng rõ rệt, có thể làm thay đổi hiệu lực điều trị hoặc tăng tác dụng phụ. Cần theo dõi sát, hiệu chỉnh liều hoặc giãn cách thời điểm uống.
            </p>
          </div>

          <div className="border border-sky-200 bg-sky-50/50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-sky-800 font-semibold text-sm mb-2">
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Nhẹ</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Ảnh hưởng lâm sàng hạn chế, ít có nguy cơ gây biến cố đáng kể trên đa số bệnh nhân. Thường không cần thay đổi phác đồ, chỉ theo dõi thường quy.
            </p>
          </div>
        </div>
      </section>

      <section
        id="mien-tru-y-khoa"
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="bg-slate-100/80 border border-slate-300 rounded-xl p-5 flex items-start gap-3.5"
      >
        <ShieldAlert className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          {DEFAULT_DISCLAIMER_TEXT}
        </p>
      </section>
    </div>
  );
};
