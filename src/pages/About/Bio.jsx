import React from 'react';
import DitherField from '../../fx/DitherField';
import DropCapHeading from '../../ui/DropCapHeading';
import MathText from '../../ui/MathText';
import Section, { SECTION_HEADING } from '../../ui/Section';
import portrait from '../../assets/portrait.jpg';
import { about } from '../../data/about';

export default function Bio() {
  return (
    <Section id="bio" title={<DropCapHeading level={2} text="About me" caps={['zighead', 'saint']} className={SECTION_HEADING} />}>
      <div className="grid lg:grid-cols-[1.45fr_1fr] gap-10 lg:gap-12 items-start">
        <div>
          <div className="space-y-4 text-[16px] sm:text-[17px] leading-relaxed text-ink/80">
            {about.bio.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          </div>
          <dl className="mt-8 border-t rule">
            {about.now.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6.5rem_1fr] sm:grid-cols-[8rem_1fr] gap-x-5 py-2.5 border-b rule items-baseline">
                <MathText as="dt" lines={[k]} intro={false} className="meta text-ink/70" />
                <dd className="text-[14px] leading-snug text-ink/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="relative w-full max-w-[270px] justify-self-start lg:justify-self-end aspect-[3/4] blob-2 group" tabIndex={0}>
          <DitherField image={portrait} fg="--ink" bg="--paper" cell={1} contrast={1.14} wave={0.025} noise={0.02} />
          <img
            src={portrait}
            alt="Julien Guinot"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-500"
          />
        </figure>
      </div>
    </Section>
  );
}
