import { rgb } from 'pdf-lib';

export type GuideVisibilityMode = 'faint' | 'normal' | 'dark' | 'solid';

export interface GreyGuidePalette {
  mode: GuideVisibilityMode;
  label: string;
  blackPercent: number;
  description: string;
  // Brightness values in [0..1] where 1.0 = pure white (0% black) and 0.0 = pure black (100% black)
  borderLum: number; // Essential structural borders & graph axes
  primaryGuideLum: number; // Baselines, table lines, major 10mm graph lines, writing rules
  secondaryGuideLum: number; // Cap-lines, 1mm underline guides, dashed construction lines
  minorGridLum: number; // 2mm minor graph subdivisions & character width ticks
  annotationLum: number; // Optional measurement & dimension text annotations
  // Matching CSS hex strings for accurate on-screen Live A4 Preview
  css: {
    border: string;
    primaryGuide: string;
    secondaryGuide: string;
    minorGrid: string;
    annotation: string;
  };
}

function lumToHex(lum: number): string {
  const byte = Math.max(0, Math.min(255, Math.round(lum * 255)));
  const hex = byte.toString(16).padStart(2, '0');
  return `#${hex}${hex}${hex}`;
}

function createPalette(
  mode: GuideVisibilityMode,
  label: string,
  blackPercent: number,
  description: string,
  blackFractions: {
    border: number;
    primary: number;
    secondary: number;
    minor: number;
    annotation: number;
  }
): GreyGuidePalette {
  const borderLum = 1 - blackFractions.border;
  const primaryGuideLum = 1 - blackFractions.primary;
  const secondaryGuideLum = 1 - blackFractions.secondary;
  const minorGridLum = 1 - blackFractions.minor;
  const annotationLum = 1 - blackFractions.annotation;

  return {
    mode,
    label,
    blackPercent,
    description,
    borderLum,
    primaryGuideLum,
    secondaryGuideLum,
    minorGridLum,
    annotationLum,
    css: {
      border: lumToHex(borderLum),
      primaryGuide: lumToHex(primaryGuideLum),
      secondaryGuide: lumToHex(secondaryGuideLum),
      minorGrid: lumToHex(minorGridLum),
      annotation: lumToHex(annotationLum),
    },
  };
}

export const GREY_GUIDE_PALETTES: Record<GuideVisibilityMode, GreyGuidePalette> = {
  faint: createPalette(
    'faint',
    'Faint (~10% Black)',
    10,
    'Ultra-light drafting guides (~10% black) for writing directly over with pen.',
    {
      border: 0.14,
      primary: 0.10,
      secondary: 0.08,
      minor: 0.06,
      annotation: 0.14,
    }
  ),
  normal: createPalette(
    'normal',
    'Normal (~20% Black)',
    20,
    'Balanced light-grey guides (~20% black) clearly visible on standard laser/inkjet grayscale prints.',
    {
      border: 0.24,
      primary: 0.20,
      secondary: 0.16,
      minor: 0.11,
      annotation: 0.24,
    }
  ),
  dark: createPalette(
    'dark',
    'Dark (~30% Black)',
    30,
    'Higher-contrast grey guides (~30% black) for tracing or low-toner printers while keeping pen ink dominant.',
    {
      border: 0.34,
      primary: 0.30,
      secondary: 0.24,
      minor: 0.16,
      annotation: 0.32,
    }
  ),
  solid: createPalette(
    'solid',
    'Solid (100% Black)',
    100,
    'Full-contrast black (100%) for crisp, ready-to-read printed headings and topics.',
    {
      border: 0.95,
      primary: 0.92,
      secondary: 0.35,
      minor: 0.20,
      annotation: 0.65,
    }
  ),
};

export function pdfGrey(lum: number) {
  const clamped = Math.max(0, Math.min(1, lum));
  return rgb(clamped, clamped, clamped);
}

export const LECTURER_PREPRINTED_WARNING =
  'Confirm with your lecturer or laboratory coordinator whether writing directly on preprinted light-grey guide sheets is permitted for submission, or use the printed sheet as an underlay/tracing blueprint.';
