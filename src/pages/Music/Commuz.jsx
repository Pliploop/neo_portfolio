import React from 'react';
import { useSearchParams } from 'react-router-dom';
import Embed from '../../ui/Embed';
import Section from '../../ui/Section';
import { soundcloudEmbed } from '../../ui/embeds';
import { commuz } from '../../data/music';
import title from '../../assets/commuz-title.svg';

export default function Commuz() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('year');
  const play = commuz.plays.find((p) => p.year === raw) ?? commuz.plays[0];
  const year = play.year;
  const setYear = (next) => {
    const p = new URLSearchParams(params);
    if (next === commuz.plays[0].year) p.delete('year');
    else p.set('year', next);
    setParams(p, { replace: true });
  };
  const titleMask = { WebkitMaskImage: `url(${title})`, maskImage: `url(${title})`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' };
  return (
    <Section
      title={(
        <div>
          <h2 className="sr-only">Commuz' musical theatre: mixing and mastering</h2>
          <div aria-hidden="true" className="h-14 sm:h-16 w-full max-w-[16rem] bg-ink" style={titleMask} />
          <p className="text-[13px] text-ink/70 mt-4">Mixing and mastering</p>
        </div>
      )}
    >
      <div className="grid xl:grid-cols-2 gap-8 text-[15px] leading-relaxed text-ink/80">
        {commuz.intro.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
      </div>

      <div className="mt-10 grid sm:grid-cols-2 gap-6 max-w-4xl">
        {commuz.featuredMixes.map((m, i) => (
          <div key={m.url}>
            <p className="text-[13px] font-medium mb-2 text-ink/80">{m.title}</p>
            <Embed src={soundcloudEmbed(m.url)} title={`${m.title}, Commuz 2022 mix`} height={166} href={m.url} seed={60 + i} />
          </div>
        ))}
      </div>

      <div role="tablist" aria-label="Commuz years" className="mt-12 flex flex-wrap gap-2">
        {commuz.plays.map((p) => (
          <button
            key={p.year}
            type="button"
            role="tab"
            id={`commuz-${p.year}`}
            aria-selected={p.year === year}
            aria-controls="commuz-panel"
            onClick={() => setYear(p.year)}
            className="pill pill-sm"
          >
            {p.year}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="commuz-panel" aria-labelledby={`commuz-${year}`} className="mt-8 grid xl:grid-cols-[1fr_18rem] gap-10">
        <div>
          <h3 className="heading text-[2rem]">{play.title}</h3>
          <p className="text-[13px] mt-2 text-ink/70">{play.roles.join(', ')}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-ink/80">{play.description}</p>
          <ol className="mt-6 text-[13px] grid grid-cols-2 gap-x-6 gap-y-1.5 max-w-md">
            {play.tracks.map((t, i) => <li key={t}><span className="meta text-ink/70 tabular-nums mr-1.5">{i + 1}.</span>{t}</li>)}
          </ol>
        </div>
        <Embed key={play.spotify} src={play.spotify} title={`${play.title} album`} height={352} seed={70} label="Load album" />
      </div>
    </Section>
  );
}
