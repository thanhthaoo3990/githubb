import { SampleClinicalCase } from '../types/pharma';

export const SAMPLE_CLINICAL_CASES: SampleClinicalCase[] = [
  {
    id: 'case-anticoag',
    title: 'Đơn thuốc Tim mạch & Chống đông',
    specialty: 'Tim mạch',
    medicationsText: 'Warfarin 5mg\nAspirin 81mg\nOmeprazole 20mg\nAmiodarone 200mg',
    patientAge: '68 tuổi',
    patientContext: 'Rung nhĩ mạn tính, đặt stent mạch vành, tiền sử đau thượng vị.',
    learningObjective: 'Nhận diện cộng gộp nguy cơ xuất huyết và ức chế chuyển hóa CYP2C9/CYP2C19.',
  },
  {
    id: 'case-statin',
    title: 'Rối loạn lipid máu & Kháng sinh Macrolid',
    specialty: 'Nội tổng quát',
    medicationsText: 'Simvastatin 40mg\nClarithromycin 500mg\nAmlodipine 5mg',
    patientAge: '59 tuổi',
    patientContext: 'Tăng huyết áp, rối loạn lipid máu, đang điều trị viêm phế quản cấp.',
    learningObjective: 'Phân tích ức chế mạnh CYP3A4 gây tăng nồng độ statin và nguy cơ tiêu cơ vân.',
  },
  {
    id: 'case-triple-whammy',
    title: 'Phối hợp "Triple Whammy" & Đái tháo đường',
    specialty: 'Nội tiết - Thận',
    medicationsText: 'Metformin 850mg\nLisinopril 10mg\nFurosemide 40mg\nIbuprofen 400mg',
    patientAge: '64 tuổi',
    patientContext: 'Đái tháo đường type 2, tăng huyết áp, đau khớp gối; eGFR 52 mL/phút.',
    learningObjective: 'Cảnh báo tổn thương thận cấp (ACEi + lợi tiểu + NSAID) và nguy cơ nhiễm toan lactic.',
  },
  {
    id: 'case-chelation',
    title: 'Kháng sinh Quinolon & Tạo phức hấp thu',
    specialty: 'Hô hấp - Tiêu hóa',
    medicationsText: 'Ciprofloxacin 500mg\nSucralfate 1g\nTheophylline 200mg\nParacetamol 500mg',
    patientAge: '54 tuổi',
    patientContext: 'Đợt cấp COPD bội nhiễm, kèm viêm loét dạ dày tá tràng.',
    learningObjective: 'Phân biệt tương tác tạo phức chelat tại ruột và ức chế CYP1A2 làm tăng độc tính.',
  },
];
