import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Header } from './components/Header';
import { MedicationInputPanel } from './components/MedicationInputPanel';
import { SeverityGuide } from './components/SeverityGuide';
import { AnalysisResultsPanel } from './components/AnalysisResultsPanel';
import { DrugAnalysisResult, SampleClinicalCase } from './types/pharma';

export default function App() {
  const [medicationsText, setMedicationsText] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientContext, setPatientContext] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<DrugAnalysisResult | null>(null);

  const hasContent =
    medicationsText.trim().length > 0 ||
    patientAge.trim().length > 0 ||
    patientContext.trim().length > 0 ||
    analysisResult !== null;

  const handleReset = () => {
    setMedicationsText('');
    setPatientAge('');
    setPatientContext('');
    setAnalysisResult(null);
    setErrorMessage(null);
  };

  const handleSelectSampleCase = (sample: SampleClinicalCase) => {
    setMedicationsText(sample.medicationsText);
    setPatientAge(sample.patientAge);
    setPatientContext(sample.patientContext);
    setErrorMessage(null);
  };

  const handleAnalyze = async () => {
    if (!medicationsText.trim() || isLoading) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/analyze-interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          medicationsText,
          patientAge,
          patientContext,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Không thể phân tích đơn thuốc. Vui lòng thử lại.'
        );
      }

      setAnalysisResult(data as DrugAnalysisResult);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi kết nối máy chủ. Vui lòng thử lại.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onReset={handleReset} hasContent={hasContent} />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 max-w-3xl">
          <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-cyan-800">
            <span>Họ tên: Vũ Thị Thanh Thảo</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums">MSSV: 26250012</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Công cụ học tập dành cho sinh viên Dược: kiểm tra tương tác thuốc tiềm ẩn, phân loại mức độ nghiêm trọng (Nhẹ, Trung bình, Nghiêm trọng) và giải thích cơ chế dược lý lâm sàng.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-8">
          <MedicationInputPanel
            medicationsText={medicationsText}
            patientAge={patientAge}
            patientContext={patientContext}
            isLoading={isLoading}
            onMedicationsChange={setMedicationsText}
            onPatientAgeChange={setPatientAge}
            onPatientContextChange={setPatientContext}
            onAnalyze={handleAnalyze}
            onSelectSampleCase={handleSelectSampleCase}
            onClearInput={() => setMedicationsText('')}
          />

          <div className="flex-1 min-w-0 w-full space-y-6">
            {errorMessage && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-3.5"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex-1">
                  <h2 className="text-sm font-semibold text-red-900">
                    Không thể hoàn tất phân tích
                  </h2>
                  <p className="mt-1 text-sm text-red-800 leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}

            {isLoading ? (
              <div
                aria-busy="true"
                aria-live="polite"
                className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-2">
                  <div className="text-sm font-semibold text-cyan-800">
                    Dược sĩ lâm sàng AI đang phân tích đơn thuốc...
                  </div>
                  <p className="text-xs text-slate-500">
                    Đang chuẩn hóa hoạt chất, đối chiếu tương tác dược động học / dược lực học và phân loại mức độ nghiêm trọng.
                  </p>
                </div>
                <div className="space-y-4 animate-pulse">
                  <div className="h-20 bg-slate-100 rounded-lg" />
                  <div className="h-32 bg-slate-100 rounded-lg" />
                  <div className="h-32 bg-slate-100 rounded-lg" />
                </div>
              </div>
            ) : analysisResult ? (
              <AnalysisResultsPanel result={analysisResult} />
            ) : (
              <SeverityGuide />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <span>PharmaCheck Lâm sàng · Học liệu tra cứu tương tác thuốc cho sinh viên Dược</span>
          <span>Chỉ phục vụ mục đích học tập &amp; tham khảo chuyên môn</span>
        </div>
      </footer>
    </div>
  );
}
