export type SectionType =
  | 'front-page'
  | 'observation-sheet'
  | 'specimen-calculation'
  | 'tabulation'
  | 'graphs'
  | 'calculations'
  | 'results'
  | 'discussion'
  | 'references'
  | 'lab-sheets'
  | 'coursework-submission'
  | 'custom';

export interface StudentInfo {
  fullName: string;
  registrationNumber: string;
  groupNumber: string;
  semester: string;
  courseCode?: string;
  moduleName?: string;
  lecturer?: string;
  institution?: string;
  academicYear?: string;
}

export interface StudentProfile extends StudentInfo {
  id: string;
  updatedAt: string;
}

export interface TableColumn {
  id: string;
  label: string;
  unit: string;
  group?: 'none' | 'loading' | 'unloading';
  widthWeight: number; // relative width weight (1..5)
}

export interface DataTable {
  id: string;
  title: string;
  caption?: string;
  columns: TableColumn[];
  rows: string[][];
}

export interface ConditionItem {
  id: string;
  label: string;
  value: string;
  unit: string;
}

export interface ObservationSheetData {
  sessionConfirmed: boolean;
  conditions: ConditionItem[];
  tables: DataTable[];
  notes: string;
}

export interface VariableEntry {
  id: string;
  symbol: string;
  description: string;
  value: string;
  unit: string;
}

export interface CalculationStep {
  id: string;
  title: string;
  formulaLatex: string;
  variables: VariableEntry[];
  substitutionLatex: string;
  resultValue: string;
  resultUnit: string;
  notes: string;
}

export interface SpecimenCalculationData {
  description: string;
  steps: CalculationStep[];
}

export interface TabulationData {
  tables: DataTable[];
}

export type MarkerShape = 'circle' | 'square' | 'triangle' | 'diamond';

export interface GraphSeries {
  id: string;
  name: string;
  color: string;
  marker: MarkerShape;
  dashed: boolean;
  showLine: boolean;
  points: { x: string; y: string }[];
}

export interface GraphConfig {
  id: string;
  title: string;
  chartType: 'line-scatter' | 'scatter' | 'line';
  xAxisLabel: string;
  xAxisUnit: string;
  yAxisLabel: string;
  yAxisUnit: string;
  showGrid: boolean;
  showLegend: boolean;
  series: GraphSeries[];
  caption: string;
}

export interface GraphsData {
  graphs: GraphConfig[];
}

export interface CalculationsData {
  introduction: string;
  steps: CalculationStep[];
}

export interface ComparisonRow {
  id: string;
  parameter: string;
  experimental: string;
  theoretical: string;
  unit: string;
}

export interface ResultsData {
  summaryStatements: string[];
  comparisonRows: ComparisonRow[];
  tables: DataTable[];
}

export interface DiscussionItem {
  id: string;
  question: string;
  answer: string;
  errorAnalysis?: string;
}

export interface DiscussionData {
  items: DiscussionItem[];
  conclusion: string;
}

export type ReferenceType = 'book' | 'website' | 'paper' | 'manual' | 'other';

export interface ReferenceEntry {
  id: string;
  type: ReferenceType;
  authors: string;
  year: string;
  title: string;
  source: string; // publisher, journal, site name, or department
  url?: string;
  accessDate?: string;
  pages?: string;
}

export interface ReferencesData {
  style: 'ieee' | 'harvard';
  entries: ReferenceEntry[];
}

export interface FrontPageData {
  showOptionalCourseCode: boolean;
  borderLeftMm: number;
  borderTopMm: number;
  borderRightMm: number;
  borderBottomMm: number;
}

export interface OptionalSectionData {
  subtitle: string;
  notes: string;
  checklist: { id: string; label: string; checked: boolean }[];
}

export interface ReportSectionBase {
  id: string;
  type: SectionType;
  title: string;
  mandatory: boolean;
}

export type ReportSection =
  | (ReportSectionBase & { type: 'front-page'; data: FrontPageData })
  | (ReportSectionBase & { type: 'observation-sheet'; data: ObservationSheetData })
  | (ReportSectionBase & { type: 'specimen-calculation'; data: SpecimenCalculationData })
  | (ReportSectionBase & { type: 'tabulation'; data: TabulationData })
  | (ReportSectionBase & { type: 'graphs'; data: GraphsData })
  | (ReportSectionBase & { type: 'calculations'; data: CalculationsData })
  | (ReportSectionBase & { type: 'results'; data: ResultsData })
  | (ReportSectionBase & { type: 'discussion'; data: DiscussionData })
  | (ReportSectionBase & { type: 'references'; data: ReferencesData })
  | (ReportSectionBase & {
      type: 'lab-sheets' | 'coursework-submission' | 'custom';
      data: OptionalSectionData;
    });

export interface LabReport {
  id: string;
  experimentTitle: string;
  labDate: string; // YYYY-MM-DD
  studentInfo: StudentInfo;
  templateId: string;
  sections: ReportSection[];
  createdAt: string;
  updatedAt: string;
}

export interface TemplateSectionSpec {
  type: SectionType;
  title: string;
  mandatory: boolean;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  isBuiltIn: boolean;
  sections: TemplateSectionSpec[];
  createdAt: string;
}

export type QualityStatus = 'passed' | 'warning' | 'needs-attention';

export interface QualityCheckItem {
  id: string;
  category: 'Metadata' | 'Structure' | 'Formatting' | 'Content' | 'Visuals';
  title: string;
  status: QualityStatus;
  explanation: string;
  suggestion: string;
  sectionId?: string;
}

export type ExportScope = 'full' | 'front-page' | 'selected' | 'graphs-only';
export type GuideVisibilityMode = 'faint' | 'normal' | 'dark' | 'solid';

export interface GuideExportOptions {
  scope: ExportScope;
  visibilityMode?: GuideVisibilityMode;
  selectedSectionIds?: string[];
  showAnnotations?: boolean; // Optional construction & dimension annotations (removable while keeping essential layout guides)
  showReferencePrompts?: boolean; // Optional subtle column/axis reference labels
  includeTypedTopics?: boolean; // Print typed front-page title/details and inside section headings in the selected colour
}
