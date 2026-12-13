import React, { useEffect, useState } from 'react';
import { db, demo, posts, unwrap } from './store';
import Editor from './Editor';

function Studio() {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    posts(true).then(data => { setRows(data); setReady(true); }).catch(e => setError(e.message));
  }, []);
  if (error) return <p role="alert">{error}</p>;
  if (!ready) return <p>Loading posts…</p>;
  if (editing) return <Editor initial={editing} close={() => setEditing(null)}
    saved={post => setRows(old => [post, ...old.filter(p => p.id !== post.id || (post.draft && !p.draft))])} />;
  const drafts = rows.filter(p => p.draft);
  const live = rows.filter(p => !p.draft);
  return <>
    <button className="pill pill-solid mb-8" onClick={() => setEditing({
      id: crypto.randomUUID(), title: '', subtitle: '', tags: [], body: '', pinned: false, cover: '', published_at: null,
    })}>+ New post</button>
    {[['Drafts', drafts], ['Published', live]].map(([title, list]) =>
      <section key={title} className="mb-10">
        <h2 className="heading text-3xl mb-4">{title} <span className="meta">{list.length}</span></h2>
        {list.map(post => {
          const revision = drafts.find(p => p.id === post.id);
          return <button key={post.id} className="border-t rule flex justify-between gap-4 text-left py-4 w-full hover:text-accent-ink"
            onClick={() => setEditing(revision || post)}>
            <span>{post.pinned && '★ '}{post.title || 'Untitled'} <span className="meta">{post.tags.join(' · ')}</span></span>
            <span className="meta shrink-0">{revision ? 'Edit draft' : 'Edit'} ↗</span>
          </button>;
        })}
      </section>)}
  </>;
}

export default function Admin() {
  const [access, setAccess] = useState(demo ? 'admin' : 'checking');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!db) return;
    let sequence = 0;
    const { data } = db.auth.onAuthStateChange((event, session) => {
      const current = ++sequence;
      if (!session) return setAccess('signed-out');
      // Run the database check outside Supabase's auth callback lock.
      setTimeout(async () => {
        const result = await db.rpc('blog_admin');
        if (current !== sequence) return;
        if (result.error) setError(result.error.message);
        setAccess(result.data === true ? 'admin' : 'denied');
      }, 0);
    });
    return () => { sequence++; data.subscription.unsubscribe(); };
  }, []);
  async function login() {
    try {
      unwrap(await db.auth.signInWithOAuth({
        provider: 'google', options: { redirectTo: location.origin + '/blog/?admin=1' },
      }));
    } catch (e) { setError(e.message); }
  }
  if (!db && !demo) return <p className="meta">Admin sign-in hasn’t been configured yet.</p>;
  return <>
    {error && <p role="alert">{error}</p>}
    {demo ? <p className="meta mb-5">Local demo · saved in this browser only</p> :
      access === 'checking' ? <p>Checking access…</p> :
      access === 'signed-out' ? <button className="pill pill-solid" onClick={login}>Sign in with Google</button> :
      <button data-sign-out className="link meta float-right" onClick={async () => {
        const result = await db.auth.signOut();
        if (result.error) setError(result.error.message);
      }}>Sign out</button>}
    {access === 'denied' && <p>This account doesn’t have author access.</p>}
    {access === 'admin' && <Studio />}
  </>;
}
