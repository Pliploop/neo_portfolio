import React from 'react';
import DitherBlob from '../../fx/DitherBlob';
import DropCapHeading from '../../ui/DropCapHeading';
import Button from '../../ui/Button';
import TLink from '../../ui/TLink';
import { ArrowUpRight, ArrowDown } from '../../ui/icons';
import Twinkle from '../../ui/Twinkle';
import { Awards } from '../Research/Award';
import { about } from '../../data/about';
import { papers } from '../../data/papers';
import { featuredPapers } from '../../data/paperUtils';
import { links } from '../../data/site';

export default function Hero() {
  const selected = featuredPapers(papers);
  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8 pb-2">
      <div className="grid grid-cols-12 gap-x-6 gap-y-8 items-center">
        <div className="col-span-12 md:col-span-7 lg:col-span-8 relative">
          <DropCapHeading
            level={1}
            text="Julien Guinot"
            caps={['zighead', 'saint']}
            accentWord={0}
            stack
            className="display text-[clamp(3.4rem,9.5vw,7.5rem)]"
          />
          <p className="mt-6 sm:mt-8 max-w-[38ch] text-[1.1rem] sm:text-[1.25rem] leading-snug tracking-[-0.015em] text-ink/80">
            {about.tagline}
          </p>
          <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3">
            <Button to="/academia">Research</Button>
            <Button to="/music" variant="outline">Music</Button>
            <a href={links.cv} target="_blank" rel="noopener noreferrer" className="link meta inline-flex items-center gap-1 ml-2">
              CV <ArrowUpRight width={11} height={11} />
            </a>
            <a href="#contact" className="link meta inline-flex items-center gap-1 ml-2">
              Contact <ArrowDown width={11} height={11} />
            </a>
          </div>
        </div>
        <div aria-hidden="true" className="relative col-span-8 col-start-3 md:col-span-5 lg:col-span-4 md:col-start-auto aspect-square max-w-[340px] w-full mx-auto self-center">
          <DitherBlob seed={11} />
          <Twinkle size="md" className="absolute top-[6%] right-[6%]" />
        </div>
      </div>

      <div aria-label="Selected research" className="mt-12 sm:mt-14 pt-6 border-t rule">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5">
          <h2 className="text-[13px] font-medium tracking-[-0.01em] text-ink/70">Selected research</h2>
          <TLink to="/academia" className="link meta inline-flex items-center gap-1 text-ink">
            Explore research <ArrowUpRight width={11} height={11} />
          </TLink>
        </div>
        <div className="grid md:grid-cols-2 gap-x-10 gap-y-6">
          {selected.map((paper) => {
            const primaryHref = paper.project || paper.arxiv;
            return (
              <article key={paper.title} className="group flex flex-col">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="meta text-ink/70">{paper.venue}</span>
                  <Awards paper={paper} />
                </div>
                <h3 className="mt-1.5 font-medium text-[16px] leading-snug tracking-[-0.015em]">
                  <a
                    href={primaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent-ink transition-colors"
                  >
                    {paper.title}
                    <ArrowUpRight width={13} height={13} className="inline-block ml-1 -translate-y-[1px] text-ink/70 group-hover:text-accent-ink group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink/75">{paper.summary}</p>
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
                  {paper.arxiv ? (
                    <a href={paper.arxiv} target="_blank" rel="noopener noreferrer" className="meta link inline-flex items-center gap-1 text-ink/70">
                      arXiv <ArrowUpRight width={11} height={11} />
                    </a>
                  ) : null}
                  {paper.github ? (
                    <a href={paper.github} target="_blank" rel="noopener noreferrer" className="meta link inline-flex items-center gap-1 text-ink/70">
                      Code <ArrowUpRight width={11} height={11} />
                    </a>
                  ) : null}
                  {paper.demo ? (
                    <a href={paper.demo} target="_blank" rel="noopener noreferrer" className="meta link inline-flex items-center gap-1 text-ink/70">
                      Demo <ArrowUpRight width={11} height={11} />
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
