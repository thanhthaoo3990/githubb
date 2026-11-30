export type InteractionSeverity = 'Nhẹ' | 'Trung bình' | 'Nghiêm trọng';

export type MechanismCategory = 'Dược động học' | 'Dược lực học' | 'Hỗn hợp';

export interface DrugInteractionItem {
  id: string;
  drugA: string;
  drugB: string;
  severity: InteractionSeverity;
  mechanismType: MechanismCategory;
  mechanismSummary: string;
  clinicalEffect: string;
  managementRecommendation: string;
}

export interface DrugAnalysisResult {
  normalizedDrugs: string[];
  unrecognizedEntries: string[];
  overallAssessment: string;
  interactions: DrugInteractionItem[];
  clinicalNotes: string[];
  medicalDisclaimer: string;
}

export interface AnalyzeRequestPayload {
  medicationsText: string;
  patientAge?: string;
  patientContext?: string;
}

export interface SampleClinicalCase {
  id: string;
  title: string;
  specialty: string;
  medicationsText: string;
  patientAge: string;
  patientContext: string;
  learningObjective: string;
}
