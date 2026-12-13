import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AsciiField from '../../fx/AsciiField';
import DropCapHeading from '../../ui/DropCapHeading';
import Section, { SECTION_HEADING } from '../../ui/Section';
import Twinkle from '../../ui/Twinkle';
import TLink from '../../ui/TLink';
import Markdown, { Media } from './Markdown';
import { posts } from './store';
import './blog.css';

const Admin = lazy(() => import('./Admin'));
const date = value => new Date(value).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const postLink = p => '/blog/?post=' + p.id;

function Masthead({ admin }) {
  return <div className="relative mb-12">
    <div aria-hidden="true" className="absolute right-0 inset-y-0 w-[48%] opacity-70 pointer-events-none">
      <AsciiField seed={37} blobs={5} fontSize={8} alpha={0.4} fps={12} />
    </div>
    <div className="relative flex items-start gap-3">
      <DropCapHeading level={1} text={admin ? 'Studio' : 'Blog'} caps={['zighead']} accentWord={0}
        className={admin ? 'display text-6xl' : 'display text-[clamp(4rem,11vw,8.5rem)]'} />
      <Twinkle size="md" />
    </div>
    <TLink className="relative link meta mt-6 inline-block" to={admin ? '/blog/' : '/blog/?admin=1'}>
      {admin ? '← Blog' : 'Admin ↗'}
    </TLink>
  </div>;
}

function Archive({ list }) {
  const [tag, setTag] = useState('');
  const [query, setQuery] = useState('');
  const filtered = list.filter(p => (!tag || p.tags.includes(tag)) &&
    [p.title, p.subtitle, ...p.tags, p.body].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const featured = filtered.filter(p => p.pinned).slice(0, 2);
  const years = [...new Set(filtered.map(p => p.published_at.slice(0, 4)))];
  return <>
    <div className="flex items-center gap-2 flex-wrap py-5 border-y rule">
      <input className="bg-transparent mr-auto w-44" aria-label="Search posts" type="search"
        placeholder="Search posts…" value={query} onChange={e => setQuery(e.target.value)} />
      {['', ...new Set(list.flatMap(p => p.tags))].map(t =>
        <button className="pill pill-sm" key={t} aria-pressed={tag === t} onClick={() => setTag(t)}>{t || 'All'}</button>)}
    </div>
    {!filtered.length && <p className="meta my-12">{list.length ? 'No matching posts.' : 'No posts published yet.'}</p>}
    {featured.length > 0 && <div className="grid sm:grid-cols-2 gap-8 mt-12">
      {featured.map(p => <TLink className="hover:text-accent-ink min-w-0" key={p.id} to={postLink(p)}>
        <div className="aspect-video bg-ink/5 relative">{p.cover ? <Media cover src={p.cover} alt="" /> :
          <AsciiField seed={p.title.length} blobs={4} fontSize={9} />}</div>
        <p className="meta text-accent-ink my-3">★ Pinned · {date(p.published_at)}</p>
        <h2 className="heading text-3xl">{p.title}</h2>
        {p.subtitle && <p className="mt-2 text-ink/75">{p.subtitle}</p>}
      </TLink>)}
    </div>}
    {years.map(year => <div key={year} className="grid md:grid-cols-4 gap-5 mt-16 border-t rule pt-5">
      <div className="flex gap-2"><DropCapHeading level={2} text={year} caps={['saint']} className={SECTION_HEADING} /><Twinkle /></div>
      <div className="md:col-span-3 min-w-0">
        {filtered.filter(p => p.published_at.startsWith(year)).map(p =>
          <TLink key={p.id} to={postLink(p)} className="flex gap-4 items-baseline justify-between border-b rule pb-5 mb-5 hover:text-accent-ink">
            <div><h3 className="heading text-2xl">{p.pinned && '★ '}{p.title}</h3>
              {p.subtitle && <p className="mt-2 text-ink/75">{p.subtitle}</p>}
              <p className="meta mt-2 text-accent-ink">{p.tags.join(' · ')}</p></div>
            <time className="meta shrink-0">{date(p.published_at).slice(0,-5)}</time>
          </TLink>)}
      </div>
    </div>)}
  </>;
}

function Reader({ id }) {
  const [list, setList] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    posts().then(rows => setList(rows.sort((a,b) => b.published_at.localeCompare(a.published_at))))
      .catch(() => setError(true));
  }, []);
  const post = list?.find(p => p.id === id);
  if (error) return <p role="alert">Couldn’t load the blog. Please refresh to retry.</p>;
  if (!list) return <p className="meta">Loading posts…</p>;
  if (!id) return <Archive list={list} />;
  return <article className="max-w-2xl mx-auto">
    <TLink className="link meta" to="/blog/">← All posts</TLink>
    {post ? <>
      <h1 className="display text-5xl sm:text-6xl mt-12">{post.title}</h1>
      {post.subtitle && <p className="text-xl sm:text-2xl mt-5 text-ink/75">{post.subtitle}</p>}
      <p className="meta my-8 text-accent-ink">{[date(post.published_at), ...post.tags].join(' · ')}</p>
      <Markdown body={post.body} />
    </> : <p>Post unavailable.</p>}
  </article>;
}

export default function Blog() {
  const [params] = useSearchParams();
  const admin = params.has('admin');
  const id = params.get('post');
  return <Section className="blog">
    {(admin || !id) && <Masthead admin={admin} />}
    {admin ? <Suspense fallback="Loading studio…"><Admin /></Suspense> : <Reader id={id} />}
  </Section>;
}
