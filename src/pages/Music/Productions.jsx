import React from 'react';
import DropCapHeading from '../../ui/DropCapHeading';
import Section, { SECTION_HEADING } from '../../ui/Section';
import Expandable from '../../ui/Expandable';
import Embed from '../../ui/Embed';
import { soundcloudEmbed } from '../../ui/embeds';
import { productions } from '../../data/music';

export default function Productions() {
  return (
    <Section title={<DropCapHeading level={2} text="Original productions" caps={['saint']} className={SECTION_HEADING} />}>
      <div className="border-t rule">
        {productions.map((p, i) => (
          <Expandable
            key={p.url}
            summary={(
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span>
                  <span className="heading text-[1.4rem]">{p.title}</span>
                  <span className="text-[14px] text-ink/70 ml-2">{p.kind}</span>
                </span>
                <span className="text-[13px] text-ink/70">{p.tags.join(', ')}</span>
              </div>
            )}
          >
            <div className="max-w-xl">
              <Embed src={soundcloudEmbed(p.url)} title={p.title} ratio="1/1" href={p.url} seed={50 + i} />
            </div>
          </Expandable>
        ))}
      </div>
    </Section>
  );
}
