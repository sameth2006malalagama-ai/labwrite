import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Grid3X3,
  Maximize2,
  Ruler,
  Scan,
  ShieldCheck,
} from 'lucide-react';
import { ACADEMIC_REMINDERS } from '../../engine/checker/qualityChecker';

interface FormattingGuideModalProps {
  onClose?: () => void;
}

const REPORT_PARTS = [
  { num: '01', name: 'Front Page & Title Block', desc: '10×8 mm title, 5×4 mm name, 4×3 mm student details, 12 mm border', scale: '10×8 mm', pct: 85, mm: '273 mm' },
  { num: '02', name: 'Observation Sheet', desc: 'Raw experimental readings, lab date & apparatus conditions', scale: '5×4 mm', pct: 65, mm: '180 mm' },
  { num: '03', name: 'Specimen Calculation', desc: 'Step-by-step sample derivation with formula, substitution & units', scale: '5×4 mm', pct: 60, mm: '165 mm' },
  { num: '04', name: 'Tabulation', desc: 'Structured loading/unloading tables with units & merged headers', scale: '5×4 mm', pct: 70, mm: '190 mm' },
  { num: '05', name: 'Graphs', desc: 'Calibrated A4 square grid, axes, scale box & legend block', scale: '5×4 mm', pct: 90, mm: '230 mm' },
  { num: '06', name: 'Calculations', desc: 'Full numerical derivations on 5 mm engineering square or ruled sheet', scale: '5×4 mm', pct: 75, mm: '205 mm' },
  { num: '07', name: 'Results', desc: 'Summary statements & experimental vs theoretical comparison table', scale: '5×4 mm', pct: 50, mm: '140 mm' },
  { num: '08', name: 'Discussion', desc: 'Answers to lab sheet questions, error analysis & conclusion', scale: '5×4 mm', pct: 75, mm: '210 mm' },
  { num: '09', name: 'References', desc: 'Academic citations formatted in IEEE or Harvard style', scale: '5×4 mm', pct: 40, mm: '110 mm' },
];

const NAV_SECTIONS = [
  { id: 'sec-structure', num: '01', label: '9-Part Lab Report Structure' },
  { id: 'sec-margins', num: '02', label: 'A4 Margin & Grid Specs' },
  { id: 'sec-lettering', num: '03', label: 'Single-Stroke Lettering Rules' },
  { id: 'sec-print', num: '04', label: 'Print Calibration' },
];

export const FormattingGuideModal: React.FC<FormattingGuideModalProps> = () => {
  const [activeNav, setActiveNav] = useState<string>('sec-structure');
  const [selectedDensity, setSelectedDensity] = useState<'10' | '20' | '30'>('20');

  const scrollTo = (id: string) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8 flex-1">
      {/* Page Title & Spec Chips */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#006398]">
            ISO 5457 · ACADEMIC FORMATTING STANDARD / REV 2.4
          </div>
          <h1 className="font-display text-3xl sm:text-[34px] font-semibold tracking-[-0.02em] text-[#191c1e]">
            Academic Formatting Guide
          </h1>
          <p className="text-sm text-[#45464d] max-w-xl">
            Calibrated A4 drafting specifications, 9-part lab report hierarchy, and print density
            standards for engineering submissions.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#c6c6cd]/60 font-mono text-[11px] font-medium text-[#191c1e]">
            <Ruler className="w-3.5 h-3.5 text-[#006398]" />
            210 × 297 MM
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#c6c6cd]/60 font-mono text-[11px] font-medium text-[#191c1e]">
            <Grid3X3 className="w-3.5 h-3.5 text-[#006398]" />
            GRID: 5 MM
          </span>
        </div>
      </div>

      {/* Main 12-Col Layout: Sticky Sidebar (3) + Content (9) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-4">
          <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between font-mono text-[10px] font-medium uppercase tracking-[0.05em]">
              <span className="text-[#76777d]">Contents</span>
              <span className="text-[#006398]">4 Sections</span>
            </div>
            <div className="space-y-1">
              {NAV_SECTIONS.map((sec) => {
                const active = activeNav === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollTo(sec.id)}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                      active
                        ? 'bg-[#cce5ff]/70 text-[#004b73] font-semibold'
                        : 'text-[#45464d] hover:bg-[#f2f4f6] hover:text-[#191c1e]'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-75">{sec.num}</span>
                    <span className="truncate">{sec.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dark Quick Spec Card */}
          <div className="bg-[#131b2e] text-white rounded-xl p-4 shadow-md space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[#5bb8fe]">
              <ShieldCheck className="w-4 h-4" />
              Quick Spec
            </div>
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <dt className="text-[#bec6e0]">Sheet Format</dt>
                <dd className="font-mono font-medium">A4 (210×297mm)</dd>
              </div>
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <dt className="text-[#bec6e0]">Left Binding</dt>
                <dd className="font-mono font-medium">20.0 mm</dd>
              </div>
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <dt className="text-[#bec6e0]">Outer Margins</dt>
                <dd className="font-mono font-medium">15.0 mm</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#bec6e0]">Print Scale</dt>
                <dd className="font-mono font-semibold text-[#5bb8fe]">100% EXACT</dd>
              </div>
            </dl>
          </div>
        </aside>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-10">
          {/* SECTION 01: 9-Part Lab Report Structure */}
          <section id="sec-structure" className="scroll-mt-24 space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#006398]">
                  Section 01
                </div>
                <h2 className="font-display text-[22px] font-semibold text-[#191c1e]">
                  9-Part Lab Report Structure
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#76777d]">
                STANDARD ENGINEERING SEQUENCE · A4 PORTRAIT
              </span>
            </div>

            <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#c6c6cd]/50 bg-[#f7f9fb] font-mono text-[10px] uppercase tracking-[0.05em] text-[#76777d]">
                      <th className="px-4 py-3 w-12">#</th>
                      <th className="px-4 py-3">Report Section</th>
                      <th className="px-4 py-3 w-28">Heading Scale</th>
                      <th className="px-4 py-3 w-48 text-right">Sheet Allocation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#c6c6cd]/30">
                    {REPORT_PARTS.map((part) => (
                      <tr key={part.num} className="hover:bg-[#f7f9fb]/70 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-[#76777d]">{part.num}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-semibold text-[#191c1e]">{part.name}</div>
                          <div className="text-xs text-[#45464d]">{part.desc}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[#45464d]">{part.scale}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-3">
                            <div className="w-24 h-1.5 rounded-full bg-[#e6e8ea] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#006398]"
                                style={{ width: `${part.pct}%` }}
                              />
                            </div>
                            <span className="font-mono text-[11px] text-[#45464d] w-12 text-right">
                              {part.mm}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* SECTION 02: A4 Margin & Grid Specs */}
          <section id="sec-margins" className="scroll-mt-24 space-y-3">
            <div>
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#006398]">
                Section 02
              </div>
              <h2 className="font-display text-[22px] font-semibold text-[#191c1e]">
                A4 Margin &amp; Grid Specs
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Visual A4 Proportion Card */}
              <div className="md:col-span-6 bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-3">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                  <span className="text-[#45464d]">A4 Sheet Proportion</span>
                  <span className="text-[#006398]">210 × 297 MM</span>
                </div>
                <div className="flex justify-center py-2">
                  <div className="relative w-44 h-60 bg-[#f7f9fb] border border-[#131b2e]/30 rounded-[2px] shadow-xs flex">
                    {/* 20mm Binding Strip */}
                    <div className="w-6 h-full bg-[#cce5ff]/60 border-r border-dashed border-[#006398]/60 flex items-center justify-center">
                      <span className="font-mono text-[8px] text-[#004b73] -rotate-90 whitespace-nowrap">
                        20 MM BINDING
                      </span>
                    </div>
                    {/* Live Printable Grid */}
                    <div
                      className="flex-1 m-2.5 border border-[#0284c7]/35 flex flex-col items-center justify-center text-center p-2"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(2,132,199,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(2,132,199,0.12) 1px, transparent 1px)',
                        backgroundSize: '10px 10px',
                      }}
                    >
                      <span className="font-mono text-[9px] font-semibold text-[#191c1e]">
                        5 MM GRID
                      </span>
                      <span className="font-mono text-[8px] text-[#45464d]">175 × 267 MM</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Spec Metric Tiles */}
              <div className="md:col-span-6 grid grid-cols-2 gap-3">
                <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-4 flex flex-col justify-between">
                  <Maximize2 className="w-4 h-4 text-[#006398]" />
                  <div className="pt-4">
                    <div className="font-display text-2xl font-semibold text-[#191c1e]">
                      210 × 297
                    </div>
                    <div className="font-mono text-[10px] text-[#76777d] uppercase">
                      Trim Size (mm)
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-4 flex flex-col justify-between">
                  <Ruler className="w-4 h-4 text-[#006398]" />
                  <div className="pt-4">
                    <div className="font-display text-2xl font-semibold text-[#191c1e]">
                      20.0 mm
                    </div>
                    <div className="font-mono text-[10px] text-[#76777d] uppercase">
                      Left Binding Margin
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-4 flex flex-col justify-between">
                  <Scan className="w-4 h-4 text-[#006398]" />
                  <div className="pt-4">
                    <div className="font-display text-2xl font-semibold text-[#191c1e]">
                      15.0 mm
                    </div>
                    <div className="font-mono text-[10px] text-[#76777d] uppercase">
                      Top / Right / Bottom
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-4 flex flex-col justify-between">
                  <Grid3X3 className="w-4 h-4 text-[#006398]" />
                  <div className="pt-4">
                    <div className="font-display text-2xl font-semibold text-[#191c1e]">
                      175 × 267
                    </div>
                    <div className="font-mono text-[10px] text-[#76777d] uppercase">
                      Printable Live Area
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 03: Single-Stroke Lettering Rules */}
          <section id="sec-lettering" className="scroll-mt-24 space-y-3">
            <div>
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#006398]">
                Section 03
              </div>
              <h2 className="font-display text-[22px] font-semibold text-[#191c1e]">
                Single-Stroke Lettering Rules
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#cce5ff] text-[#004b73] font-mono text-xs font-semibold">
                    10×8
                  </span>
                  <h3 className="text-sm font-semibold text-[#191c1e]">Front Page Title</h3>
                </div>
                <p className="text-xs text-[#45464d] leading-relaxed">
                  <strong>10 mm</strong> height × up to <strong>8 mm</strong> width (proportional
                  for narrow letters like <span className="font-mono">I</span>), <strong>1 mm</strong>{' '}
                  letter gap, <strong>8 mm</strong> word gap, and <strong>1 mm</strong> underline.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#cce5ff] text-[#004b73] font-mono text-xs font-semibold">
                    5×4
                  </span>
                  <h3 className="text-sm font-semibold text-[#191c1e]">Headings &amp; Name</h3>
                </div>
                <p className="text-xs text-[#45464d] leading-relaxed">
                  Use <strong>5 mm × 4 mm</strong> for Student Name and inside section headings at
                  (20 mm, 15 mm), with <strong>4 mm</strong> word gap and <strong>1 mm</strong>{' '}
                  underline below baseline.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#cce5ff] text-[#004b73] font-mono text-xs font-semibold">
                    4×3
                  </span>
                  <h3 className="text-sm font-semibold text-[#191c1e]">Student Details</h3>
                </div>
                <p className="text-xs text-[#45464d] leading-relaxed">
                  Use <strong>4 mm × 3 mm</strong> for Registration No, Group, Semester, and Date
                  aligned 10 mm from the right border and 15 mm above the bottom border.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 04: Print Calibration */}
          <section id="sec-print" className="scroll-mt-24 space-y-4">
            <div>
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#006398]">
                Section 04
              </div>
              <h2 className="font-display text-[22px] font-semibold text-[#191c1e]">
                Print Calibration
              </h2>
            </div>

            {/* Mandatory 100% Scale Alert */}
            <div className="rounded-xl bg-[#ffdad6]/70 border border-[#ba1a1a]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#93000a] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#93000a]">
                    Mandatory: 100% Scale / No Fit-to-Page
                  </h3>
                  <p className="text-xs text-[#93000a]/90 mt-0.5 leading-relaxed">
                    Browser and PDF print dialogs default to &ldquo;Fit to Printable Area&rdquo;,
                    which shrinks 5.0 mm grid cells to ~4.7 mm. Always select{' '}
                    <strong>Actual Size (100%)</strong> on A4 paper before printing.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-white border border-[#ba1a1a]/25 font-mono text-xs font-semibold text-[#93000a] shrink-0 self-start sm:self-center">
                SCALE: 1.00×
              </span>
            </div>

            {/* Ink Density Comparison Cards */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#191c1e]">
                  Ink Density Comparison (Tracing vs. Final Submission)
                </span>
                <span className="font-mono text-[10px] text-[#006398] uppercase">
                  Selected: {selectedDensity}% Grey
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: '10',
                      title: '10% Grey',
                      badge: 'TRACING',
                      opacity: 0.14,
                      desc: 'Subtle underlay for lightbox tracing and initial pencil construction lines. Virtually invisible in scans.',
                    },
                    {
                      id: '20',
                      title: '20% Grey',
                      badge: 'RECOMMENDED',
                      opacity: 0.25,
                      desc: 'Balanced studio standard. Crisp enough for 0.35 mm ink alignment without overpowering handwritten data.',
                    },
                    {
                      id: '30',
                      title: '30% Grey',
                      badge: 'FINAL SUBMIT',
                      opacity: 0.4,
                      desc: 'High-contrast grid for archival submissions, photocopies, and dense multi-axis engineering plots.',
                    },
                  ] as const
                ).map((item) => {
                  const active = selectedDensity === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedDensity(item.id)}
                      className={`text-left rounded-xl p-4 border transition-all space-y-3 ${
                        active
                          ? 'bg-[#cce5ff]/35 border-[#006398] shadow-sm'
                          : 'bg-white border-[#c6c6cd]/50 hover:border-[#006398]/50'
                      }`}
                    >
                      <div
                        className="h-14 rounded-lg border border-[#c6c6cd]/50 bg-white flex items-center justify-center font-mono text-[10px] text-[#45464d]"
                        style={{
                          backgroundImage: `linear-gradient(to right, rgba(15,23,42,${item.opacity}) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,${item.opacity}) 1px, transparent 1px)`,
                          backgroundSize: '12px 12px',
                        }}
                      >
                        <span className="bg-white/85 px-2 py-0.5 rounded">{item.id}% OPACITY</span>
                      </div>
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#191c1e]">{item.title}</span>
                          <span className="font-mono text-[9px] font-semibold text-[#006398]">
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#45464d] mt-1 leading-relaxed">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Academic Integrity Reminders */}
            <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-2.5">
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#006398]">
                Submission Checklist
              </div>
              <ul className="space-y-2 text-xs text-[#45464d]">
                {ACADEMIC_REMINDERS.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#006398] shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
