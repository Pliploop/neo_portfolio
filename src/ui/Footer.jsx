import React from 'react';
import { useLocation } from 'react-router-dom';
import AsciiField from '../fx/AsciiField';
import TLink from './TLink';
import { ArrowUpRight } from './icons';
import { Squiggle } from './Doodle';
import MathText from './MathText';
import { site } from '../data/site';

export default function Footer() {
  const { pathname } = useLocation();
  const hasContactForm = pathname === '/about';
  return (
    <footer className="mt-28 sm:mt-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="border-t rule" />
        <div aria-hidden="true" className="h-2.5 mt-1.5 w-1/3 opacity-45"><AsciiField mode="wave" fontSize={8} alpha={0.45} fps={10} /></div>
        {hasContactForm ? (
          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-8 pb-8">
            {site.footerLinks.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1 text-[14px]">
                  {l.label} <ArrowUpRight width={11} height={11} />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid grid-cols-12 gap-x-6 gap-y-10 pt-12 pb-10">
            <div className="col-span-12 md:col-span-8">
              <TLink to="/about#contact" className="group inline-block display text-[clamp(2.4rem,6.5vw,5rem)] hover:text-accent-ink transition-colors">
                Get in touch
                <Squiggle width={120} className="block mt-2 text-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </TLink>
            </div>
            <ul className="col-span-12 md:col-span-4 md:pt-8 grid grid-cols-2 gap-y-2 gap-x-6">
              {site.footerLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1 text-[14px]">
                    {l.label} <ArrowUpRight width={11} height={11} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="border-t rule py-5 meta text-ink/70 flex justify-between gap-6">
          <MathText as="span" lines={[`© ${new Date().getFullYear()} ${site.name}`]} maxSize={12} className="flex-1 max-w-[16rem]" />
          <span>{site.city}</span>
        </div>
      </div>
    </footer>
  );
}
