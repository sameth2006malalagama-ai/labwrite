import { LabReport, QualityCheckItem, ReportTemplate, SectionType } from '../../types/report';
import {
  BINDING_MARGIN_MM,
  COVER_BORDER_MARGIN_MM,
  INSIDE_HEADING_STYLE,
} from '../lettering/layout';

const STANDARD_ORDER: SectionType[] = [
  'front-page',
  'lab-sheets',
  'observation-sheet',
  'specimen-calculation',
  'tabulation',
  'graphs',
  'calculations',
  'results',
  'discussion',
  'references',
  'coursework-submission',
];

export const ACADEMIC_REMINDERS: string[] = [
  'Do not use correction liquid (Tipp-Ex) on any handwritten or printed laboratory sheets (Page 10).',
  'Avoid carbon stains, smudges, and overshooting border corners — use sticky notes to mask margin intersections cleanly (Pages 10, 12 & 13).',
  'Keep C and S open-ended without curling their tips inward into hooks (Page 11 marking warning).',
  'Draw continuous underlines 1 mm below each line and space slashes cleanly (e.g., DD/MM/YYYY with 3 mm slash & 1 mm gaps, Pages 8 & 12).',
  'Follow exact lettering dimensions: Title 10×8 mm (8 mm word gap, 6 mm line gap); Name 5×4 mm (4 mm word gap); Details 4×3 mm (3 mm word gap, 4 mm line gap).',
  'Position the 38 mm student block 15 mm above the bottom border and 10 mm left of the right border inside the 12 mm cover border (Pages 15–17).',
  'Center the title in the 220 mm × 186 mm upper cover zone using x = (220 − h)/2 from top border and y = (186 − w)/2 from left border (Page 17).',
  'Record the laboratory date and experimental observations during the actual laboratory class (Page 19).',
  'Write all inside subtopics at 5 mm height × 4 mm width underlined 1 mm below, with a 20 mm left binding margin (Page 19).',
  'Answer all laboratory-sheet questions in the Discussion section and conclude with academic References (Page 19).',
];

export function runAcademicQualityCheck(
  report: LabReport,
  template?: ReportTemplate
): QualityCheckItem[] {
  const checks: QualityCheckItem[] = [];
  const frontSec = report.sections.find((s) => s.type === 'front-page');

  // 1. Missing student information
  const missingStudentFields: string[] = [];
  if (!report.studentInfo.fullName.trim()) missingStudentFields.push('Full Name');
  if (!report.studentInfo.registrationNumber.trim()) missingStudentFields.push('Registration Number');
  if (!report.studentInfo.groupNumber.trim()) missingStudentFields.push('Group Number');
  if (!report.studentInfo.semester.trim()) missingStudentFields.push('Semester');
  if (!report.labDate.trim()) missingStudentFields.push('Laboratory Date');

  checks.push({
    id: 'student-info',
    category: 'Metadata',
    title: 'Student Academic Information',
    status: missingStudentFields.length === 0 ? 'passed' : 'needs-attention',
    explanation:
      missingStudentFields.length === 0
        ? 'All required student details and the laboratory date are present.'
        : `Missing required field(s): ${missingStudentFields.join(', ')}.`,
    suggestion:
      missingStudentFields.length === 0
        ? 'Verify spelling and registration number format before printing.'
        : 'Open the Front Page editor to complete all required student fields.',
    sectionId: frontSec?.id,
  });

  // 2. Missing experiment title
  const hasTitle = report.experimentTitle.trim().length >= 3;
  checks.push({
    id: 'experiment-title',
    category: 'Metadata',
    title: 'Experiment Title',
    status: hasTitle ? 'passed' : 'needs-attention',
    explanation: hasTitle
      ? `Experiment title "${report.experimentTitle.trim()}" is set for the cover page.`
      : 'Experiment title is missing or too short.',
    suggestion: hasTitle
      ? 'Confirm the title matches your laboratory instruction sheet.'
      : 'Enter the exact practical experiment title on the Front Page.',
    sectionId: frontSec?.id,
  });

  // 3. Report section order
  const corePresent = report.sections
    .map((s) => s.type)
    .filter((t) => STANDARD_ORDER.includes(t));
  let orderValid = true;
  let lastIdx = -1;
  for (const t of corePresent) {
    const idx = STANDARD_ORDER.indexOf(t);
    if (idx < lastIdx) {
      orderValid = false;
      break;
    }
    lastIdx = idx;
  }
  checks.push({
    id: 'section-order',
    category: 'Structure',
    title: 'Standard Report Section Order',
    status: orderValid ? 'passed' : 'warning',
    explanation: orderValid
      ? 'Core report sections follow the standard academic sequence (Front Page → References).'
      : 'One or more core sections appear out of the recommended Plane Truss / standard laboratory sequence.',
    suggestion: orderValid
      ? 'Section ordering complies with the standard practical format.'
      : 'Use the section sidebar controls to reorder sections into the standard sequence.',
  });

  // 4. Missing mandatory sections
  const requiredTypes: SectionType[] = template
    ? template.sections.filter((s) => s.mandatory).map((s) => s.type)
    : STANDARD_ORDER;
  const presentTypes = new Set(report.sections.map((s) => s.type));
  const missingMandatory = requiredTypes.filter((t) => !presentTypes.has(t));

  checks.push({
    id: 'mandatory-sections',
    category: 'Structure',
    title: 'Mandatory Sections Included',
    status: missingMandatory.length === 0 ? 'passed' : 'needs-attention',
    explanation:
      missingMandatory.length === 0
        ? 'All mandatory sections required by the report template are present.'
        : `Missing mandatory section(s): ${missingMandatory.join(', ')}.`,
    suggestion:
      missingMandatory.length === 0
        ? 'All required sections are accounted for.'
        : 'Add the missing mandatory section(s) from the section sidebar.',
  });

  // 5. A4 page size compliance
  checks.push({
    id: 'page-size',
    category: 'Formatting',
    title: 'A4 Page Dimensions (210 mm × 297 mm)',
    status: 'passed',
    explanation:
      'PDF export engine enforces physical A4 portrait dimensions (210 mm × 297 mm / 595.28 × 841.89 pt).',
    suggestion: 'Ensure your printer is set to "Actual Size / 100% Scale" on A4 paper.',
  });

  // 6. Cover border & inside binding margin compliance
  const frontLeftMm =
    frontSec && frontSec.type === 'front-page'
      ? frontSec.data.borderLeftMm
      : COVER_BORDER_MARGIN_MM;
  const marginOk = frontLeftMm >= COVER_BORDER_MARGIN_MM;
  checks.push({
    id: 'binding-margin',
    category: 'Formatting',
    title: 'Cover Border (12 mm) & Inside Binding Margin (20 mm)',
    status: marginOk ? 'passed' : 'warning',
    explanation: marginOk
      ? `Cover border left margin is ${frontLeftMm} mm (standard 12 mm -> 186×273 mm border), and inside sheets enforce the ${BINDING_MARGIN_MM} mm left binding margin.`
      : `Cover left margin (${frontLeftMm} mm) is narrower than the 12 mm guidance minimum.`,
    suggestion: marginOk
      ? 'Margins match the Guidance for Laboratory Report Writing specification.'
      : 'Set cover border margins to at least 12 mm on the Front Page.',
    sectionId: frontSec?.id,
  });

  // 7. Section heading dimensions
  checks.push({
    id: 'heading-dimensions',
    category: 'Formatting',
    title: 'Technical Lettering & Section Heading Dimensions',
    status: 'passed',
    explanation: `Vector single-stroke lettering renders inside headings at ${INSIDE_HEADING_STYLE.letterHeightMm} mm × ${INSIDE_HEADING_STYLE.letterWidthMm} mm starting at (20 mm, 15 mm) with a ${INSIDE_HEADING_STYLE.underlineOffsetMm} mm underline.`,
    suggestion:
      'Front page title uses 10×8 mm lettering; student name uses 5×4 mm; other details use 4×3 mm.',
  });

  // 8 & 9. Graph axis labels & measurement units
  const graphsSec = report.sections.find((s) => s.type === 'graphs');
  if (graphsSec && graphsSec.type === 'graphs') {
    const graphs = graphsSec.data.graphs;
    const missingLabels = graphs.filter(
      (g) => !g.xAxisLabel.trim() || !g.yAxisLabel.trim()
    );
    const missingUnits = graphs.filter(
      (g) => !g.xAxisUnit.trim() || !g.yAxisUnit.trim()
    );
    const hasAnyPoints = graphs.some((g) =>
      g.series.some((s) => s.points.some((p) => p.x.trim() !== '' && p.y.trim() !== ''))
    );

    checks.push({
      id: 'graph-axis-labels',
      category: 'Visuals',
      title: 'Graph Axis Labels',
      status:
        graphs.length === 0
          ? 'warning'
          : missingLabels.length > 0
            ? 'needs-attention'
            : hasAnyPoints
              ? 'passed'
              : 'warning',
      explanation:
        graphs.length === 0
          ? 'No graphs have been added yet.'
          : missingLabels.length > 0
            ? `${missingLabels.length} graph(s) are missing X-axis or Y-axis labels.`
            : hasAnyPoints
              ? 'All graphs have both X and Y axis labels and plotted data.'
              : 'Axis labels are present, but no experimental data points have been plotted yet.',
      suggestion:
        missingLabels.length > 0
          ? 'Add clear X-axis and Y-axis labels to every graph.'
          : !hasAnyPoints
            ? 'Enter experimental data points or import them from your Tabulation tables.'
            : 'Verify axis scales and legends in the Live A4 Preview.',
      sectionId: graphsSec.id,
    });

    checks.push({
      id: 'graph-units',
      category: 'Visuals',
      title: 'Graph Measurement Units',
      status:
        graphs.length === 0
          ? 'warning'
          : missingUnits.length > 0
            ? 'needs-attention'
            : 'passed',
      explanation:
        graphs.length === 0
          ? 'No graphs configured to check units.'
          : missingUnits.length > 0
            ? `${missingUnits.length} graph(s) are missing measurement units on the X or Y axis.`
            : 'All graphs specify measurement units on both axes.',
      suggestion:
        missingUnits.length > 0
          ? 'Specify SI measurement units (e.g., N, mm, kN, °C) for every graph axis.'
          : 'Units are displayed cleanly in parentheses next to each axis title.',
      sectionId: graphsSec.id,
    });
  } else {
    checks.push({
      id: 'graph-axis-labels',
      category: 'Visuals',
      title: 'Graph Axis Labels',
      status: 'warning',
      explanation: 'No Graphs section is present in this report.',
      suggestion: 'Add a Graphs section if your practical requires plotted curves.',
    });
    checks.push({
      id: 'graph-units',
      category: 'Visuals',
      title: 'Graph Measurement Units',
      status: 'warning',
      explanation: 'No Graphs section is present to validate units.',
      suggestion: 'Ensure any experimental plots include units on both axes.',
    });
  }

  // 10. Incomplete tables
  const allTables: { secId: string; title: string; emptyCells: number; totalCells: number }[] = [];
  for (const sec of report.sections) {
    if (
      sec.type === 'observation-sheet' ||
      sec.type === 'tabulation' ||
      sec.type === 'results'
    ) {
      for (const tbl of sec.data.tables) {
        let total = 0;
        let empty = 0;
        for (const row of tbl.rows) {
          for (const cell of row) {
            total++;
            if (!cell.trim()) empty++;
          }
        }
        allTables.push({ secId: sec.id, title: tbl.title, emptyCells: empty, totalCells: total });
      }
    }
  }
  const incompleteTables = allTables.filter(
    (t) => t.totalCells === 0 || t.emptyCells === t.totalCells || t.emptyCells > 0
  );
  const fullyEmptyTables = allTables.filter((t) => t.totalCells > 0 && t.emptyCells === t.totalCells);

  checks.push({
    id: 'incomplete-tables',
    category: 'Content',
    title: 'Data Tables Completeness',
    status:
      allTables.length === 0
        ? 'warning'
        : fullyEmptyTables.length > 0
          ? 'needs-attention'
          : incompleteTables.length > 0
            ? 'warning'
            : 'passed',
    explanation:
      allTables.length === 0
        ? 'No observation or tabulation tables found.'
        : fullyEmptyTables.length > 0
          ? `${fullyEmptyTables.length} table(s) have no experimental readings entered yet.`
          : incompleteTables.length > 0
            ? `${incompleteTables.length} table(s) contain blank cells.`
            : `All ${allTables.length} data table(s) are completely populated.`,
    suggestion:
      incompleteTables.length > 0
        ? 'Fill in missing readings or remove unused blank rows before exporting.'
        : 'Confirm column headings and units are accurate.',
    sectionId: incompleteTables[0]?.secId,
  });

  // 11. Missing references
  const refSec = report.sections.find((s) => s.type === 'references');
  const refCount =
    refSec && refSec.type === 'references'
      ? refSec.data.entries.filter((e) => e.title.trim().length > 0).length
      : 0;
  checks.push({
    id: 'references',
    category: 'Content',
    title: 'Academic References',
    status: refCount > 0 ? 'passed' : 'needs-attention',
    explanation:
      refCount > 0
        ? `${refCount} academic reference${refCount === 1 ? '' : 's'} included.`
        : 'No references have been added to the References section.',
    suggestion:
      refCount > 0
        ? 'Ensure every reference includes author, title, source, and year.'
        : 'Add at least your laboratory manual or textbook in the References section.',
    sectionId: refSec?.id,
  });

  // 12. Empty discussion section
  const discSec = report.sections.find((s) => s.type === 'discussion');
  const answeredCount =
    discSec && discSec.type === 'discussion'
      ? discSec.data.items.filter((i) => i.answer.trim().length > 0).length
      : 0;
  checks.push({
    id: 'discussion',
    category: 'Content',
    title: 'Discussion & Lab-Sheet Questions',
    status: answeredCount > 0 ? 'passed' : 'needs-attention',
    explanation:
      answeredCount > 0
        ? `${answeredCount} discussion question(s) answered.`
        : 'The Discussion section currently has no written answers.',
    suggestion:
      answeredCount > 0
        ? 'Review your error analysis and comparisons against your experimental results.'
        : 'Answer the questions from your laboratory sheet in the Discussion section.',
    sectionId: discSec?.id,
  });

  // 13. Consistent section formatting & observation session confirmation
  const untitledSections = report.sections.filter((s) => !s.title.trim());
  const obsSec = report.sections.find((s) => s.type === 'observation-sheet');
  const obsConfirmed =
    obsSec && obsSec.type === 'observation-sheet' ? obsSec.data.sessionConfirmed : true;

  checks.push({
    id: 'consistent-formatting',
    category: 'Formatting',
    title: 'Consistent Section Titles & Lab-Session Verification',
    status:
      untitledSections.length > 0
        ? 'needs-attention'
        : !obsConfirmed
          ? 'warning'
          : 'passed',
    explanation:
      untitledSections.length > 0
        ? `${untitledSections.length} section(s) have empty titles.`
        : !obsConfirmed
          ? 'All section titles are valid, but lab-session observation confirmation is unchecked.'
          : 'All sections have consistent headings and lab-session observations are confirmed.',
    suggestion:
      untitledSections.length > 0
        ? 'Provide a clear title for every section in the sidebar.'
        : !obsConfirmed
          ? 'Confirm on the Observation Sheet that readings & date were recorded during the lab session.'
          : 'Formatting is consistent across all report sections.',
    sectionId: untitledSections[0]?.id ?? obsSec?.id,
  });

  return checks;
}
