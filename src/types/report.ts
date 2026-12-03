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
  | 'scratch'
  | 'custom';

export interface PageBorderEdges {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

export type SheetPattern = 'default' | 'squares' | 'ruled' | 'blank' | 'dots' | 'boxes';

export type PageBorderStyle = 'solid' | 'dashed' | 'double';

export interface PageLayoutConfig {
  showHeading: boolean;
  borders: PageBorderEdges;
  borderTopMm?: number;
  borderRightMm?: number;
  borderBottomMm?: number;
  borderLeftMm?: number;
  borderWidthMm?: number;
  borderStyle?: PageBorderStyle;
  sheetPattern: SheetPattern;
  squareSizeMm: number; // e.g., 5 or 10 mm
  gridRows: number; // 0 = auto-fit available height
  gridCols: number; // 0 = auto-fit available width
  ruledRows: number; // e.g., 28
  ruleSpacingMm: number; // e.g., 8.5
}

export type FreeformElementKind =
  | 'lettering-box'
  | 'graph'
  | 'square-grid'
  | 'table'
  | 'ruled-lines'
  | 'drawing';

export interface LetteringLineStyleOverride {
  heightMm: number;
  widthMm: number;
  underline?: boolean;
}

export type DrawingToolKind = 'pen' | 'line' | 'arrow' | 'rect' | 'ellipse';

export interface DrawingStroke {
  id: string;
  tool: DrawingToolKind;
  /** Normalized [0..1, 0..1] coordinates relative to the drawing element's widthMm × heightMm */
  points: [number, number][];
  strokeWidthMm: number;
  dashed?: boolean;
}

export interface FreeformElementBase {
  id: string;
  kind: FreeformElementKind;
  xMm: number;
  yMm: number;
  widthMm: number;
  heightMm: number;
  rotationDeg?: number;
  label?: string;
}

export interface FreeformLetteringBox extends FreeformElementBase {
  kind: 'lettering-box';
  text: string;
  letterHeightMm: number;
  letterWidthMm: number;
  letterSpacingMm: number;
  wordSpacingMm: number;
  lineSpacingMm: number;
  underline: boolean;
  align: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  lineStyles?: LetteringLineStyleOverride[];
  showLetterBoxes: boolean;
  showOuterBox: boolean;
  showTextInPdf: boolean;
}

export interface FreeformDrawingElement extends FreeformElementBase {
  kind: 'drawing';
  title: string;
  strokes: DrawingStroke[];
  showBorder: boolean;
  showGrid: boolean;
}

export interface FreeformGraphElement extends FreeformElementBase {
  kind: 'graph';
  title: string;
  xAxisLabel: string;
  yAxisLabel: string;
  gridConfig: GraphGridConfig;
}

export interface FreeformSquareGridElement extends FreeformElementBase {
  kind: 'square-grid';
  cols: number;
  rows: number;
  squareSizeMm: number;
  majorEvery: number;
}

export interface TableMergeRegion {
  id: string;
  /** 0 = header row; 1..N = 1-based data row index */
  row: number;
  /** 0-based column index */
  col: number;
  rowSpan: number;
  colSpan: number;
}

export interface FreeformTableElement extends FreeformElementBase {
  kind: 'table';
  title: string;
  headers: string[];
  rows: number;
  rowHeightMm: number;
  cells: string[][];
  merges?: TableMergeRegion[];
}

export interface FreeformRuledLinesElement extends FreeformElementBase {
  kind: 'ruled-lines';
  title: string;
  rows: number;
  lineSpacingMm: number;
  notes: string;
}

export type FreeformElement =
  | FreeformLetteringBox
  | FreeformGraphElement
  | FreeformSquareGridElement
  | FreeformTableElement
  | FreeformRuledLinesElement
  | FreeformDrawingElement;

export interface ScratchSheetData {
  subtitle: string;
  notes: string;
  showNotesOnPdf: boolean;
  canvasElements?: FreeformElement[];
}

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
  merges?: TableMergeRegion[];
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

export interface GraphGridConfig {
  squaresX: number; // major squares horizontally (e.g., 15)
  squaresY: number; // major squares vertically (e.g., 17)
  squareSizeMm: number; // mm per major square (e.g., 10)
  subdivisions: number; // minor subdivisions per major square (1, 2, 5, 10)
  showScaleBox: boolean;
  showLegendBox: boolean;
  showAxes: boolean;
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
  gridConfig?: GraphGridConfig;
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
  canvasElements?: FreeformElement[];
}

export interface ReportSectionBase {
  id: string;
  type: SectionType;
  title: string;
  mandatory: boolean;
  pageLayout?: PageLayoutConfig;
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
  | (ReportSectionBase & { type: 'scratch'; data: ScratchSheetData })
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
