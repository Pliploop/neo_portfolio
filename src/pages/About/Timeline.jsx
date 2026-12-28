import React, { useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DropCapHeading from '../../ui/DropCapHeading';
import Section, { SECTION_HEADING } from '../../ui/Section';
import TLink from '../../ui/TLink';
import { educationData, experienceData } from '../../data/education';
import { about } from '../../data/about';
import { links } from '../../data/site';
import { ArrowUpRight } from '../../ui/icons';
import DitherField from '../../fx/DitherField';
import { logoFor } from '../../data/logos';
import MathText from '../../ui/MathText';

const MONTHS = {
  January: 'Jan', February: 'Feb', March: 'Mar', April: 'Apr', May: 'May', June: 'Jun',
  July: 'Jul', August: 'Aug', September: 'Sep', October: 'Oct', November: 'Nov', December: 'Dec',
};

function shortDates(dates) {
  return dates
    .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, (m) => MONTHS[m])
    .replace(/\bpresent\b/i, 'Present')
    .replace(' - ', ' – ');
}

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
];

const INITIAL_EXPERIENCE_COUNT = 4;

// Crisp dithered organisation mark in ink, parting subtly around the pointer.
function OrgLogo({ logo }) {
  const src = logoFor(logo);
  return (
    <span data-testid="org-logo" aria-hidden="true" className="relative block w-12 h-8 shrink-0 mt-0.5">
      {src ? (
        <DitherField image={src} fg="--ink" bg="--paper" transparent cell={1} contrast={1.55} wave={0.015} noise={0.015} fps={12} />
      ) : null}
    </span>
  );
}

function ItemLinks({ item }) {
  if (!item.links?.length) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
      {item.links.map((href, i) => {
        const label = item.linktexts?.[i] ?? 'Link';
        if (href.startsWith('/')) {
          return (
            <TLink key={`${i}:${href}`} to={href} className="meta link inline-flex items-center gap-1 text-ink/70">
              {label} <ArrowUpRight width={11} height={11} />
            </TLink>
          );
        }
        return (
          <a key={`${i}:${href}`} href={href} target="_blank" rel="noopener noreferrer" className="meta link inline-flex items-center gap-1 text-ink/70">
            {label} <ArrowUpRight width={11} height={11} />
          </a>
        );
      })}
    </div>
  );
}

function ResumeRow({ item }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const org = item.company.replace(/^@/, '');
  const expandable = (item.description?.length ?? 0) > 1;
  const header = (
    <div className="flex items-start gap-4">
      <OrgLogo logo={item.logo} />
      <div className="flex-1 min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-0.5">
          <div className="min-w-0">
            <span className="font-medium text-[15px] sm:text-[16px] tracking-[-0.01em] text-ink group-hover:text-accent-ink transition-colors">
              {item.title}
            </span>
            <span className="text-[15px] text-ink/75 ml-2">{org}</span>
          </div>
          <MathText as="span" lines={[shortDates(item.dates)]} intro={false} className="meta text-ink/70 sm:text-right shrink-0 tabular-nums" />
        </div>
        {item.location ? <p className="meta text-ink/70 mt-0.5">{item.location}</p> : null}
        {item.summary ? <p className="mt-1.5 text-[14px] leading-relaxed text-ink/75">{item.summary}</p> : null}
      </div>
    </div>
  );

  if (!expandable) {
    return (
      <li className="border-b rule py-4">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">{header}</div>
          <span aria-hidden="true" className="w-4 shrink-0" />
        </div>
        {item.links?.length ? <div className="pl-16"><ItemLinks item={item} /></div> : null}
      </li>
    );
  }

  return (
    <li className="border-b rule">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="w-full text-left flex items-start gap-3 py-4 -mx-3 px-3 rounded-lg hover:bg-ink/[0.025] transition-colors group"
      >
        <div className="flex-1 min-w-0">{header}</div>
        <span
          aria-hidden="true"
          className={`meta shrink-0 mt-1 w-4 text-center text-ink/70 group-hover:text-accent-ink transition-all duration-300 ${open ? 'rotate-45 text-accent-ink' : ''}`}
        >
          +
        </span>
      </button>
      <div
        id={id}
        role="region"
        {...(open ? {} : { inert: '' })}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="pb-4 pl-16">
            <ul className="space-y-1.5 list-disc pl-4 marker:text-accent text-[14px] leading-relaxed text-ink/80">
              {item.description.map((d, i) => <li key={`${i}:${d.slice(0, 24)}`}>{d}</li>)}
            </ul>
            <ItemLinks item={item} />
          </div>
        </div>
      </div>
    </li>
  );
}

export default function Timeline() {
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab = TABS.some((t) => t.id === rawTab) ? rawTab : 'all';
  const [showAllExp, setShowAllExp] = useState(false);

  const selectTab = (next) => {
    const p = new URLSearchParams(params);
    if (next === 'all') p.delete('tab');
    else p.set('tab', next);
    setParams(p, { replace: true });
  };

  const showExp = tab === 'all' || tab === 'experience';
  const showEdu = tab === 'all' || tab === 'education';
  const visibleExp = tab === 'all' && !showAllExp ? experienceData.slice(0, INITIAL_EXPERIENCE_COUNT) : experienceData;
  const hiddenExpCount = experienceData.length - visibleExp.length;

  return (
    <Section
      id="background"
      title={(
        <div>
          <DropCapHeading level={2} text="Resume" caps={['zighead']} className={SECTION_HEADING} />
          <a href={links.cv} target="_blank" rel="noopener noreferrer" className="link meta inline-flex items-center gap-1 mt-3 text-ink/70">
            Download PDF <ArrowUpRight width={11} height={11} />
          </a>
        </div>
      )}
    >
      <div role="tablist" aria-label="Background" className="flex flex-wrap items-center gap-2 mb-8">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => selectTab(t.id)}
            className="pill pill-sm"
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="space-y-12">
        {showExp ? (
          <div>
            {tab === 'all' ? <h3 className="text-[13px] font-medium tracking-[-0.01em] text-ink/70 mb-3">Experience</h3> : null}
            <ul className="border-t rule">
              {visibleExp.map((item) => <ResumeRow key={item.title + item.dates} item={item} />)}
            </ul>
            {hiddenExpCount > 0 ? (
              <button
                type="button"
                onClick={() => setShowAllExp(true)}
                className="meta link mt-4 text-ink/70"
              >
                Show {hiddenExpCount} earlier roles
              </button>
            ) : null}
          </div>
        ) : null}

        {showEdu ? (
          <div>
            {tab === 'all' ? <h3 className="text-[13px] font-medium tracking-[-0.01em] text-ink/70 mb-3">Education</h3> : null}
            <ul className="border-t rule">
              {educationData.map((item) => <ResumeRow key={item.title + item.dates} item={item} />)}
            </ul>
          </div>
        ) : null}

        {tab === 'all' ? (
          <div>
            <h3 className="text-[13px] font-medium tracking-[-0.01em] text-ink/70 mb-3">Skills</h3>
            <dl className="border-t rule">
              {about.skillGroups.map((group) => (
                <div key={group.label} className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-[9.5rem_1fr] gap-x-5 py-3 border-b rule items-baseline">
                  <dt className="meta text-ink/70">{group.label}</dt>
                  <dd className="text-[14px] leading-relaxed text-ink/80">{group.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>
    </Section>
  );
}
