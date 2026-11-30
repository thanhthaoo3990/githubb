import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Info,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import {
  DrugAnalysisResult,
  DrugInteractionItem,
  InteractionSeverity,
} from '../types/pharma';
import { DEFAULT_DISCLAIMER_TEXT } from './SeverityGuide';

interface AnalysisResultsPanelProps {
  result: DrugAnalysisResult;
}

type FilterOption = 'Tất cả' | InteractionSeverity;

const SEVERITY_ORDER: Record<InteractionSeverity, number> = {
  'Nghiêm trọng': 0,
  'Trung bình': 1,
  'Nhẹ': 2,
};

function SeverityIndicator({ severity }: { severity: InteractionSeverity }) {
  if (severity === 'Nghiêm trọng') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 border border-red-200 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Nghiêm trọng</span>
      </span>
    );
  }
  if (severity === 'Trung bình') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800 whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Trung bình</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-800 whitespace-nowrap shrink-0">
      <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Nhẹ</span>
    </span>
  );
}

function formatPlainTextReport(result: DrugAnalysisResult): string {
  const lines: string[] = [
    'BÁO CÁO PHÂN TÍCH TƯƠNG TÁC THUỐC (DƯỢC SĨ LÂM SÀNG)',
    `Thuốc đã phân tích: ${result.normalizedDrugs.join(' · ')}`,
    '',
    `Nhận định tổng quan: ${result.overallAssessment}`,
    '',
  ];

  if (result.interactions.length === 0) {
    lines.push('Không ghi nhận tương tác thuốc đáng kể giữa các thuốc đã nhập.');
  } else {
    lines.push(`Chi tiết tương tác (${result.interactions.length} cặp):`);
    result.interactions.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. ${item.drugA} ↔ ${item.drugB} [${item.severity} · ${item.mechanismType}]`,
        `   - Cơ chế: ${item.mechanismSummary}`,
        `   - Hậu quả lâm sàng: ${item.clinicalEffect}`,
        `   - Khuyến nghị xử trí: ${item.managementRecommendation}`,
        ''
      );
    });
  }

  if (result.clinicalNotes.length > 0) {
    lines.push('Lưu ý thực hành lâm sàng:');
    result.clinicalNotes.forEach((note) => lines.push(`- ${note}`));
    lines.push('');
  }

  lines.push(result.medicalDisclaimer || DEFAULT_DISCLAIMER_TEXT);
  return lines.join('\n');
}

export const AnalysisResultsPanel: React.FC<AnalysisResultsPanelProps> = ({ result }) => {
  const [severityFilter, setSeverityFilter] = useState<FilterOption>('Tất cả');
  const [copied, setCopied] = useState(false);

  const counts = useMemo(() => {
    const major = result.interactions.filter((i) => i.severity === 'Nghiêm trọng').length;
    const moderate = result.interactions.filter((i) => i.severity === 'Trung bình').length;
    const minor = result.interactions.filter((i) => i.severity === 'Nhẹ').length;
    return {
      drugs: result.normalizedDrugs.length,
      total: result.interactions.length,
      major,
      moderate,
      minor,
    };
  }, [result]);

  const sortedInteractions = useMemo(() => {
    const list = [...result.interactions].sort(
      (a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9)
    );
    if (severityFilter === 'Tất cả') return list;
    return list.filter((item) => item.severity === severityFilter);
  }, [result.interactions, severityFilter]);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(formatPlainTextReport(result));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly if blocked by browser permissions
    }
  };

  const disclaimerText = result.medicalDisclaimer?.trim() || DEFAULT_DISCLAIMER_TEXT;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="analysis-summary-heading"
        className="bg-white border border-slate-200 rounded-xl p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-cyan-800 text-xs font-mono mb-1.5">
              <Stethoscope className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Đánh giá từ Dược sĩ lâm sàng</span>
            </div>
            <h2
              id="analysis-summary-heading"
              className="font-display text-xl font-bold text-slate-900"
            >
              Kết quả phân tích tương tác thuốc
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>Đã sao chép báo cáo</span>
              </>
            ) : (
              <>
                <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sao chép kết quả</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200">
          <div className="py-4 sm:pr-4">
            <div className="text-xs text-slate-500">Hoạt chất rà soát</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-slate-900">
              {counts.drugs}
            </div>
          </div>
          <div className="py-4 sm:px-4">
            <div className="text-xs text-red-700 font-medium">✖ Nghiêm trọng</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-red-700">
              {counts.major}
            </div>
          </div>
          <div className="py-4 sm:px-4">
            <div className="text-xs text-amber-800 font-medium">▲ Trung bình</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-amber-700">
              {counts.moderate}
            </div>
          </div>
          <div className="py-4 sm:pl-4">
            <div className="text-xs text-sky-800 font-medium">● Nhẹ</div>
            <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-sky-700">
              {counts.minor}
            </div>
          </div>
        </div>

        <div className="pt-5 space-y-4">
          {result.normalizedDrugs.length > 0 && (
            <div className="text-sm text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900 mr-2">Danh mục chuẩn hóa:</span>
              <span className="font-mono text-xs sm:text-sm text-slate-700">
                {result.normalizedDrugs.join(' · ')}
              </span>
            </div>
          )}

          {result.unrecognizedEntries.length > 0 && (
            <div className="text-xs sm:text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
              <span className="font-semibold">Mục chưa nhận diện rõ: </span>
              <span>{result.unrecognizedEntries.join(', ')}</span>
            </div>
          )}

          {result.overallAssessment && (
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {result.overallAssessment}
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="interactions-list-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3
            id="interactions-list-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            Chi tiết tương tác thuốc ({sortedInteractions.length})
          </h3>

          {result.interactions.length > 0 && (
            <div
              role="tablist"
              aria-label="Lọc theo mức độ nghiêm trọng"
              className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto max-w-full"
            >
              {(
                [
                  { label: 'Tất cả', count: counts.total },
                  { label: 'Nghiêm trọng', count: counts.major },
                  { label: 'Trung bình', count: counts.moderate },
                  { label: 'Nhẹ', count: counts.minor },
                ] as const
              ).map((tab) => {
                const isActive = severityFilter === tab.label;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSeverityFilter(tab.label)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}{' '}
                    <span className="font-mono tabular-nums text-slate-400 ml-0.5">
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {result.interactions.length === 0 ? (
          <div className="bg-white border border-emerald-200 rounded-xl p-6 flex items-start gap-3.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h4 className="font-display text-base font-semibold text-slate-900">
                Không ghi nhận tương tác thuốc đáng kể
              </h4>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                Không phát hiện tương tác thuốc–thuốc có ý nghĩa lâm sàng giữa các hoạt chất trong danh sách đã nhập. Vẫn cần lưu ý liều dùng, thời điểm uống thuốc và chức năng thận/gan thực tế của người bệnh.
              </p>
            </div>
          </div>
        ) : sortedInteractions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
            Không có cặp tương tác nào ở mức độ <strong className="text-slate-900">{severityFilter}</strong>.
          </div>
        ) : (
          <div className="space-y-4">
            {sortedInteractions.map((item: DrugInteractionItem) => (
              <article
                key={item.id || `${item.drugA}-${item.drugB}`}
                className="bg-white border border-slate-200 rounded-xl p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="min-w-0">
                    <h4 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      {item.drugA} <span className="text-slate-400 font-normal mx-1">↔</span> {item.drugB}
                    </h4>
                    <div className="mt-1 text-xs text-slate-500">
                      Nhóm cơ chế: <span className="font-medium text-slate-700">{item.mechanismType}</span>
                    </div>
                  </div>
                  <SeverityIndicator severity={item.severity} />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 text-sm">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      Cơ chế tương tác
                    </div>
                    <p className="text-slate-800 leading-relaxed">{item.mechanismSummary}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      Hậu quả lâm sàng tiềm ẩn
                    </div>
                    <p className="text-slate-800 leading-relaxed">{item.clinicalEffect}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-semibold text-cyan-800 mb-1">
                      Khuyến nghị xử trí &amp; theo dõi
                    </div>
                    <p className="text-slate-800 leading-relaxed">
                      {item.managementRecommendation}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {result.clinicalNotes.length > 0 && (
        <section
          aria-labelledby="clinical-notes-heading"
          className="bg-white border border-slate-200 rounded-xl p-6"
        >
          <h3
            id="clinical-notes-heading"
            className="font-display text-base font-semibold text-slate-900 mb-3"
          >
            Lưu ý thực hành Dược lâm sàng bổ sung
          </h3>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5 leading-relaxed">
            {result.clinicalNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </section>
      )}

      <section
        id="mien-tru-y-khoa"
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="bg-slate-100 border border-slate-300 rounded-xl p-5 flex items-start gap-3.5"
      >
        <ShieldAlert className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-900">
            Cảnh báo miễn trừ trách nhiệm y khoa
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{disclaimerText}</p>
        </div>
      </section>
    </div>
  );
};
