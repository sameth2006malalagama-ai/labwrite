import React, { useState } from 'react';
import {
  Bug,
  Check,
  Copy,
  ExternalLink,
  Lightbulb,
  MessageSquare,
  Sparkles,
  Star,
  X,
} from 'lucide-react';

const GITHUB_REPO_URL = 'https://github.com/sameth2006malalagama-ai/labwrite';

type FeedbackCategory = 'bug' | 'feature' | 'ui' | 'general';

interface FeedbackModalProps {
  contextLabel?: string;
  onClose: () => void;
}

const CATEGORIES: {
  id: FeedbackCategory;
  label: string;
  ghLabel: string;
  prefix: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'bug',
    label: 'Bug Report',
    ghLabel: 'bug',
    prefix: '[Bug]',
    icon: <Bug className="w-3.5 h-3.5" />,
  },
  {
    id: 'feature',
    label: 'Feature Request',
    ghLabel: 'enhancement',
    prefix: '[Feature]',
    icon: <Lightbulb className="w-3.5 h-3.5" />,
  },
  {
    id: 'ui',
    label: 'UI / Layout',
    ghLabel: 'enhancement',
    prefix: '[UI]',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  {
    id: 'general',
    label: 'General',
    ghLabel: 'feedback',
    prefix: '[Feedback]',
    icon: <MessageSquare className="w-3.5 h-3.5" />,
  },
];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ contextLabel, onClose }) => {
  const [category, setCategory] = useState<FeedbackCategory>('feature');
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [includeContext, setIncludeContext] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const selectedCat = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];

  const buildIssueTitle = () => {
    const clean = title.trim() || `${selectedCat.label} from LabWrite`;
    return `${selectedCat.prefix} ${clean}`;
  };

  const buildIssueBody = () => {
    const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
    const lines = [
      `### ${selectedCat.label}`,
      `**Rating:** ${stars} (${rating}/5)`,
      '',
      '### Details',
      message.trim() || '_No additional details provided._',
    ];
    if (includeContext) {
      lines.push(
        '',
        '### Context',
        `- **Page / Section:** ${contextLabel || 'Dashboard'}`,
        `- **Screen Size:** ${window.innerWidth}×${window.innerHeight}`,
        `- **URL:** ${window.location.origin}`
      );
    }
    return lines.join('\n');
  };

  const buildGitHubIssueUrl = () => {
    const params = new URLSearchParams({
      title: buildIssueTitle(),
      body: buildIssueBody(),
      labels: selectedCat.ghLabel,
    });
    return `${GITHUB_REPO_URL}/issues/new?${params.toString()}`;
  };

  const handleSubmitGitHub = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(buildGitHubIssueUrl(), '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    const text = `${buildIssueTitle()}\n\n${buildIssueBody()}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-navy-950 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold leading-tight">Send Feedback</h2>
              <p className="text-[11px] text-slate-300">
                Report a bug, request a feature, or share suggestions via GitHub Issues
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmitGitHub} className="p-5 space-y-4">
          {/* Category Pills */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">Feedback Type</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-xl border transition-all ${
                      active
                        ? 'bg-navy-900 text-white border-navy-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-navy-900/40'
                    }`}
                  >
                    {cat.icon}
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Star Rating */}
          <div className="flex items-center justify-between gap-2 py-1">
            <span className="text-xs font-semibold text-slate-700">How is LabWrite working for you?</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-0.5 transition-transform hover:scale-110"
                  title={`${n} out of 5`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      n <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 hover:text-amber-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Summary Title */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Short Summary <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Add diagonal line tool in scratch sheet"
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-sky-600"
            />
          </div>

          {/* Detailed Message */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Details <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what happened, what you expected, or what feature would help your lab reports..."
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-sky-600"
            />
          </div>

          {/* Optional context toggle */}
          <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={includeContext}
              onChange={(e) => setIncludeContext(e.target.checked)}
              className="rounded border-slate-300 text-navy-900"
            />
            Include basic page & screen size info (never includes your report data or student details)
          </label>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Text
                </>
              )}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-xl shadow-sm transition-all"
              >
                <span>Submit on GitHub</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
