import React from 'react';
import { useSearchParams } from 'react-router-dom';
import AsciiField from '../../fx/AsciiField';
import DropCapHeading from '../../ui/DropCapHeading';
import Divider from '../../ui/Divider';
import Section, { SECTION_HEADING } from '../../ui/Section';
import PaperCard from './PaperCard';
import PaperRow from './PaperRow';
import PaperFilter from './PaperFilter';
import ProjectCard from './ProjectCard';
import { projects } from '../../data/projects';
import { ArrowUpRight } from '../../ui/icons';
import { Asterisk } from '../../ui/Doodle';
import { papers } from '../../data/papers';
import { filterPapers, featuredPapers, PAPER_FILTERS } from '../../data/paperUtils';
import { research } from '../../data/about';
import { links } from '../../data/site';

const ELSEWHERE = [
  { label: 'Google Scholar', href: links.scholar },
  { label: 'arXiv', href: links.arxiv },
  { label: 'GitHub', href: links.github },
  { label: 'CV', href: links.cv },
];

const VALID_FILTERS = new Set(PAPER_FILTERS.map((f) => f.id));

export default function Research() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('filter');
  const filter = VALID_FILTERS.has(raw) ? raw : 'all';
  const setFilter = (next) => {
    const p = new URLSearchParams(params);
    if (next === 'all') p.delete('filter');
    else p.set('filter', next);
    setParams(p, { replace: true });
  };
  const list = filterPapers(papers, filter);
  return (
    <>
      <section className="relative mx-auto max-w-6xl px-5 sm:px-8 grid grid-cols-12 gap-x-6">
        <div aria-hidden="true" className="absolute right-5 sm:right-8 top-0 w-[44%] h-48 opacity-55 hidden sm:block">
          <AsciiField seed={21} blobs={5} fontSize={8} ramp="  .·:-+×*" jitter={0.14} alpha={0.45} fps={12} />
        </div>
        <div className="col-span-12 md:col-span-9 relative">
          <DropCapHeading level={1} text="Research" caps={['zighead']} accentWord={0} className="display text-[clamp(3.2rem,9.5vw,7.5rem)]" />
          <p className="mt-7 max-w-[46ch] text-[1.15rem] sm:text-[1.2rem] leading-snug tracking-[-0.015em] text-ink/80">{research.intro}</p>
          <ul aria-label="Research topics" className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-ink/70 max-w-[38rem]">
            {research.topics.map((topic) => <li key={topic}>{topic}</li>)}
          </ul>
        </div>
      </section>

      <Divider />

      <Section title={<DropCapHeading level={2} text="Selected work" caps={['zighead']} className={SECTION_HEADING} />}>
        <div className="grid lg:grid-cols-2 gap-x-10 gap-y-12">
          {featuredPapers(papers).map((p, i) => <PaperCard key={p.title} paper={p} seed={30 + i} />)}
        </div>
      </Section>

      <Section className="mt-20 sm:mt-24" title={<DropCapHeading level={2} text="Publications" caps={['saint']} className={SECTION_HEADING} />}>
        <div className="mb-6">
          <PaperFilter value={filter} onChange={setFilter} />
        </div>
        <span id="all-work" className="sr-only">All publications</span>
        <ul aria-label="Publications" className="border-t rule">
          {list.map((p) => <PaperRow key={p.title} paper={p} />)}
        </ul>
        {list.length === 0 ? <p className="meta py-6 text-ink/70">No publications match this filter.</p> : null}
      </Section>

      <Section className="mt-20 sm:mt-24" title={<DropCapHeading level={2} text="Projects" caps={['zighead']} className={SECTION_HEADING} />}>
        <div className="grid gap-y-10">
          {projects.map((p) => <ProjectCard key={p.href} project={p} />)}
        </div>
      </Section>

      <Section className="mt-20 sm:mt-24" title={<DropCapHeading level={2} text="Elsewhere" caps={['zighead']} className={SECTION_HEADING} />}>
        <div className="grid sm:grid-cols-2 gap-x-10">
          {ELSEWHERE.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between border-b rule py-4 heading text-[1.45rem] hover:text-accent-ink transition-colors">
              <span className="inline-flex items-center gap-3">
                <Asterisk size={12} className="text-accent opacity-0 -ml-6 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                {l.label}
              </span>
              <ArrowUpRight width={16} height={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          ))}
        </div>
      </Section>
    </>
  );
}
