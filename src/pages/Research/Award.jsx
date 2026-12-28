import React from 'react';
import Twinkle from '../../ui/Twinkle';

export default function Award({ label }) {
  return (
    <span data-testid="award" className="inline-flex items-center gap-1 h-5 pl-1 pr-2 rounded-full border border-accent/40 text-accent-ink text-[11px] font-medium tracking-[-0.005em] whitespace-nowrap">
      <Twinkle size="xs" />
      {label}
    </span>
  );
}

export function Awards({ paper, className = '' }) {
  if (!paper.awards?.length) return null;
  return (
    <span className={`inline-flex flex-wrap gap-1.5 ${className}`}>
      {paper.awards.map((a) => <Award key={a} label={a} />)}
    </span>
  );
}

const TAGS = [
  { id: 'oral', label: 'Oral', test: (p) => p.presentationType?.includes('oral'), cls: 'border-ink/35 text-ink' },
  { id: 'poster', label: 'Poster', test: (p) => p.presentationType?.includes('poster'), cls: 'border-ink/20 text-ink/75' },
  { id: 'journal', label: 'Journal', test: (p) => p.isJournal, cls: 'border-ink/20 text-ink/75' },
];

// Quiet hairline metadata pills so paper titles and award highlights lead the hierarchy.
export function Tags({ paper, className = '' }) {
  const tags = TAGS.filter((t) => t.test(paper));
  if (!tags.length) return null;
  return (
    <span className={`inline-flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((t) => (
        <span key={t.id} data-testid={`tag-${t.id}`} className={`inline-flex items-center h-5 px-2 rounded-full border text-[11px] font-medium tracking-[-0.005em] whitespace-nowrap ${t.cls}`}>
          {t.label}
        </span>
      ))}
    </span>
  );
}
