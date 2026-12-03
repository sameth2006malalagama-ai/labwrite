import React from 'react';

export const StudioFooter: React.FC = () => (
  <footer className="w-full bg-[#f2f4f6] border-t border-[#c6c6cd]/50 py-5 shrink-0">
    <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#45464d]">
      <span>LabWrite Engineering Drafting Studio · ISO 5457 A4 Standard</span>
      <span className="font-mono text-[11px] font-medium tracking-[0.04em] uppercase">
        GRID: 5mm · PRECISION MODE
      </span>
    </div>
  </footer>
);
