import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Pill, Plus, Search, Trash2 } from 'lucide-react';
import { SAMPLE_CLINICAL_CASES } from '../data/clinicalCases';
import { SampleClinicalCase } from '../types/pharma';

interface MedicationInputPanelProps {
  medicationsText: string;
  patientAge: string;
  patientContext: string;
  isLoading: boolean;
  onMedicationsChange: (val: string) => void;
  onPatientAgeChange: (val: string) => void;
  onPatientContextChange: (val: string) => void;
  onAnalyze: () => void;
  onSelectSampleCase: (sample: SampleClinicalCase) => void;
  onClearInput: () => void;
}

export function countParsedDrugs(input: string): number {
  return input
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean).length;
}

export const MedicationInputPanel: React.FC<MedicationInputPanelProps> = ({
  medicationsText,
  patientAge,
  patientContext,
  isLoading,
  onMedicationsChange,
  onPatientAgeChange,
  onPatientContextChange,
  onAnalyze,
  onSelectSampleCase,
  onClearInput,
}) => {
  const [quickDrug, setQuickDrug] = useState('');
  const [showContextFields, setShowContextFields] = useState(false);

  const parsedCount = countParsedDrugs(medicationsText);

  const handleAddQuickDrug = () => {
    const trimmed = quickDrug.trim();
    if (!trimmed) return;
    const nextText = medicationsText.trim()
      ? `${medicationsText.trim()}\n${trimmed}`
      : trimmed;
    onMedicationsChange(nextText);
    setQuickDrug('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <aside className="w-full lg:w-[400px] xl:w-[430px] shrink-0 space-y-6">
      <section
        id="tra-cuu"
        aria-labelledby="medication-input-heading"
        className="bg-white border border-slate-200 rounded-xl p-6"
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Pill className="w-5 h-5 text-cyan-700 shrink-0" aria-hidden="true" />
            <h2
              id="medication-input-heading"
              className="font-display text-lg font-semibold text-slate-900 truncate"
            >
              Danh sách thuốc đang dùng
            </h2>
          </div>
          {medicationsText.trim().length > 0 && (
            <button
              type="button"
              onClick={onClearInput}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 rounded px-1.5 py-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xóa</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="medications-textarea"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Nhập tên hoạt chất hoặc biệt dược (mỗi thuốc một dòng hoặc cách nhau bằng dấu phẩy)
            </label>
            <textarea
              id="medications-textarea"
              rows={6}
              value={medicationsText}
              onChange={(e) => onMedicationsChange(e.target.value)}
              placeholder={'Ví dụ:\nWarfarin 5mg\nAspirin 81mg\nOmeprazole 20mg\nAmiodarone 200mg'}
              className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/15 transition-colors leading-relaxed"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono tabular-nums">
                Đã nhập: {parsedCount} mục thuốc
              </span>
              <span>Hỗ trợ tên INN &amp; biệt dược</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="quick-drug-input" className="sr-only">
              Thêm nhanh một thuốc vào danh sách
            </label>
            <input
              id="quick-drug-input"
              type="text"
              value={quickDrug}
              onChange={(e) => setQuickDrug(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddQuickDrug();
                }
              }}
              placeholder="Thêm nhanh 1 thuốc (VD: Metformin 500mg)"
              className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/15"
            />
            <button
              type="button"
              onClick={handleAddQuickDrug}
              disabled={!quickDrug.trim()}
              aria-label="Thêm thuốc vào danh sách"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Thêm</span>
            </button>
          </div>

          <div className="pt-1 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowContextFields((prev) => !prev)}
              aria-expanded={showContextFields}
              className="w-full flex items-center justify-between py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <span>
                Bối cảnh bệnh nhân (tùy chọn{(patientAge || patientContext) ? ' · Đã có thông tin' : ''})
              </span>
              {showContextFields ? (
                <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
              )}
            </button>

            {showContextFields && (
              <div className="mt-2 space-y-3 pt-2">
                <div>
                  <label
                    htmlFor="patient-age"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Tuổi bệnh nhân
                  </label>
                  <input
                    id="patient-age"
                    type="text"
                    value={patientAge}
                    onChange={(e) => onPatientAgeChange(e.target.value)}
                    placeholder="VD: 68 tuổi"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="patient-context"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Bệnh nền / chức năng thận, gan
                  </label>
                  <textarea
                    id="patient-context"
                    rows={2}
                    value={patientContext}
                    onChange={(e) => onPatientContextChange(e.target.value)}
                    placeholder="VD: Suy thận mạn (eGFR 45 mL/phút), tiền sử xuất huyết tiêu hóa..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/15"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !medicationsText.trim()}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-cyan-700 hover:bg-cyan-800 disabled:bg-slate-300 disabled:text-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 cursor-pointer disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Đang phân tích...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Phân tích</span>
              </>
            )}
          </button>
        </form>
      </section>

      <section
        id="ca-mau"
        aria-labelledby="sample-cases-heading"
        className="bg-white border border-slate-200 rounded-xl p-6"
      >
        <div className="mb-4">
          <h3
            id="sample-cases-heading"
            className="font-display text-base font-semibold text-slate-900"
          >
            Ca lâm sàng mẫu cho sinh viên Dược
          </h3>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Chọn nhanh một đơn thuốc mẫu để nạp vào ô nhập và thực hành phân tích tương tác.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border-t border-slate-200">
          {SAMPLE_CLINICAL_CASES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                onSelectSampleCase(sample);
                setShowContextFields(true);
              }}
              className="w-full text-left py-3.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 cursor-pointer group"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800 group-hover:text-cyan-800 transition-colors">
                  {sample.title}
                </span>
                <span className="text-xs font-mono text-slate-500 shrink-0">
                  {sample.specialty}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {sample.learningObjective}
              </p>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
};
