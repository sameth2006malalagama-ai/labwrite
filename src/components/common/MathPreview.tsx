import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathPreviewProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const MathPreview: React.FC<MathPreviewProps> = ({
  latex,
  displayMode = true,
  className = '',
}) => {
  const html = useMemo(() => {
    if (!latex.trim()) return '';
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return '';
    }
  }, [latex, displayMode]);

  if (!latex.trim()) {
    return (
      <div className={`text-xs italic text-slate-400 ${className}`}>
        Equation preview will appear here...
      </div>
    );
  }

  return (
    <div
      className={`overflow-x-auto text-slate-900 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export const MATH_SNIPPETS: { label: string; latex: string; title: string }[] = [
  { label: 'a/b', latex: '\\frac{a}{b}', title: 'Fraction' },
  { label: 'x_i', latex: 'x_{i}', title: 'Subscript' },
  { label: 'x²', latex: 'x^{2}', title: 'Superscript' },
  { label: '√x', latex: '\\sqrt{x}', title: 'Square root' },
  { label: 'Σ', latex: '\\sum_{i=1}^{n} ', title: 'Summation' },
  { label: 'δ', latex: '\\delta', title: 'Delta (deflection)' },
  { label: 'Δ', latex: '\\Delta', title: 'Change (Delta)' },
  { label: 'σ', latex: '\\sigma', title: 'Stress (sigma)' },
  { label: 'ε', latex: '\\varepsilon', title: 'Strain (epsilon)' },
  { label: 'θ', latex: '\\theta', title: 'Angle (theta)' },
  { label: 'α', latex: '\\alpha', title: 'Alpha' },
  { label: 'π', latex: '\\pi', title: 'Pi' },
  { label: '×', latex: ' \\times ', title: 'Multiply' },
  { label: '±', latex: ' \\pm ', title: 'Plus/minus' },
];
