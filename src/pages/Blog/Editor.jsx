import React, { useEffect, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { markdown } from '@codemirror/lang-markdown';
import ToolIcon from './ToolIcon';
import PictureDialog from './PictureDialog';
import { pictureComment } from './picture';
import Markdown from './Markdown';
import { save, upload } from './store';

const extensions = [markdown(), EditorView.lineWrapping,
  EditorView.contentAttributes.of({ 'aria-label': 'Markdown source', spellcheck: 'true' })];
const tools = [
  ['Heading', '## ', 'Heading'], ['Bold', '**', 'bold', '**'], ['Italic', '*', 'italic', '*'],
  ['Strike', '~~', 'text', '~~'], ['Link', '[', 'label', '](https://)'],
  ['Media', '![', 'description', '](https://)'], ['Quote', '> ', 'quote'],
  ['List', '- ', 'item'], ['Task', '- [ ] ', 'task'], ['Code', '`', 'code', '`'],
  ['Block', '\n```\n', 'code', '\n```\n'], ['Diagram', '\n```svg\n', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80">\n  <circle cx="100" cy="40" r="32" fill="royalblue"/>\n</svg>', '\n```\n'],
  ['Table', '\n', '| A | B |\n|---|---|\n| 1 | 2 |', '\n'],
];

export default function Editor({ initial, close, saved }) {
  const [post, setPost] = useState(initial);
  const [mode, setMode] = useState('Split');
  const [picture, setPicture] = useState(null);
  const [tags, setTags] = useState(initial.tags.join(', '));
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const editor = useRef();
  const files = useRef();
  const cover = useRef();
  function change(patch) {
    setPost(p => ({ ...p, ...patch }));
    setDirty(true);
    setStatus('');
  }
  useEffect(() => {
    if (!dirty && !busy) return;
    const warn = e => { e.preventDefault(); e.returnValue = true; };
    const guard = e => {
      if (!e.target.closest('.blog-picture') && e.target.closest('a[href], [data-sign-out]') && !e.metaKey && !e.ctrlKey && !confirm('Leave with unsaved changes?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', guard, true);
    return () => {
      window.removeEventListener('beforeunload', warn);
      document.removeEventListener('click', guard, true);
    };
  }, [dirty, busy]);

  function insert(prefix, fallback, suffix = '') {
    const view = editor.current.view;
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to) || fallback;
    const anchor = from + prefix.length;
    view.dispatch({ changes: { from, to, insert: prefix + selected + suffix },
      selection: { anchor, head: anchor + selected.length }, scrollIntoView: true });
    view.focus();
  }

  function paste(e) {
    const images = [...e.clipboardData.files].filter(file => file.type.startsWith('image/'));
    if (!images.length) {
      const url = e.clipboardData.getData('text/plain').trim();
      const view = editor.current.view;
      const line = view.state.doc.lineAt(view.state.selection.main.from);
      if (/^https?:\/\/[^\s<>]+\.gif(?:[?#][^\s<>]*)?$/i.test(url) && !line.text.trim()) {
        e.preventDefault();
        e.stopPropagation();
        view.dispatch(view.state.replaceSelection('![GIF](<' + url + '>)'));
      }
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    attach(images.map(file => {
      const suffix = file.type.split('/')[1].split('+')[0];
      return /\.[a-z0-9]+$/i.test(file.name) ? file :
        new File([file], 'clipboard.' + suffix, { type: file.type });
    }));
  }

  function applyPicture(settings) {
    const { from, to } = picture;
    editor.current.view.dispatch({ changes: { from, to, insert: pictureComment(settings) } });
    setPicture(null);
  }

  async function attach(items, thumbnail = false) {
    if (!items.length || busy) return;
    setBusy(true);
    setStatus('Uploading…');
    try {
      for (const file of items) {
        const path = await upload(file);
        if (thumbnail) change({ cover: path });
        else {
          const label = file.name.replace(/[^\w. -]/g, '_');
          const embed = /\.(png|jpe?g|gif|avif|webp|svg|bmp|wav|mp3|flac|ogg|m4a|aac|opus|mp4|mov|webm|m4v|ogv)$/i.test(path);
          const view = editor.current.view;
          view.dispatch(view.state.replaceSelection('\n' + (embed ? '!' : '') + '[' + label + '](' + path + ')\n'));
        }
      }
      setStatus('');
    } catch (e) { setStatus('Upload failed · ' + e.message); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    const shortcut = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        persist(true);
      }
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  });

  async function persist(draft) {
    if (busy || picture) return;
    if (!draft && !post.title.trim()) return setStatus('Add a title before publishing.');
    setBusy(true);
    const row = { ...post, draft, tags: [...new Set(tags.split(',').map(t => t.trim()).filter(Boolean))],
      published_at: post.published_at || (draft ? null : new Date().toISOString()) };
    try {
      await save(row);
      saved(row);
      setPost(row);
      setDirty(false);
      setStatus(draft ? 'Draft saved' : 'Published');
    } catch (e) { setStatus('Save failed · ' + e.message); }
    finally { setBusy(false); }
  }

  return <fieldset disabled={busy} className="min-w-0 clear-both">
    <div className="flex items-center flex-wrap gap-3 py-4 border-y rule">
      <button className="link meta mr-auto" onClick={() => { if (!dirty || confirm('Discard unsaved changes?')) close(); }}>← Posts</button>
      <span role="status" className="meta text-accent-ink">{status || (dirty && 'Unsaved')}</span>
      <button className="pill pill-sm" onClick={() => persist(true)}>Save draft</button>
      <button className="pill pill-sm pill-solid" onClick={() => persist(false)}>{post.published_at ? 'Update live post' : 'Publish'}</button>
    </div>
    <input aria-label="Title" className="heading text-4xl w-full bg-transparent mt-6 mb-2" placeholder="Untitled"
      value={post.title} onChange={e => change({ title: e.target.value })} />
    <input aria-label="Subtitle" className="text-xl text-ink/75 w-full bg-transparent mb-6" placeholder="Subtitle"
      value={post.subtitle || ''} onChange={e => change({ subtitle: e.target.value })} />
    <div className="flex flex-wrap items-center gap-4 meta mb-6">
      <input aria-label="Tags" className="bg-transparent grow min-w-0" placeholder="Tags, comma separated" value={tags}
        onChange={e => { setTags(e.target.value); change({}); }} />
      <input aria-label="Thumbnail URL" className="bg-transparent grow min-w-0" placeholder="Thumbnail URL" value={post.cover}
        onChange={e => change({ cover: e.target.value })} />
      <input hidden type="file" ref={cover} accept="image/*" onChange={e => { attach([...e.target.files], true); e.target.value = ''; }} />
      <button className="link" onClick={() => cover.current.click()}>Upload thumbnail</button>
      <button className="pill pill-sm" aria-pressed={post.pinned} onClick={() => change({ pinned: !post.pinned })}>
        {post.pinned ? '★ Pinned' : '☆ Pin'}</button>
    </div>
    <div className="flex flex-wrap items-center gap-2 border-y rule py-2">
      <div role="group" aria-label="Markdown tools" className={mode === 'Preview' ? 'hidden' : 'flex flex-wrap items-center gap-1'}>
        {tools.map(([name, ...args]) => <button className="blog-tool" key={name}
          aria-label={name} title={name} onClick={() => insert(...args)}><ToolIcon name={name} /></button>)}
        <input hidden multiple type="file" ref={files} onChange={e => { attach([...e.target.files]); e.target.value = ''; }} />
        <button className="blog-tool text-accent-ink ml-auto" aria-label="Attach files" title="Attach files"
          onClick={() => files.current.click()}><ToolIcon name="Attach files" /></button>
      </div>
      <div role="group" aria-label="Editor layout" className="ml-auto flex gap-1">
        {['Write', 'Split', 'Preview'].map(label =>
          <button className="pill pill-sm" key={label} aria-pressed={mode === label}
            onClick={() => setMode(label)}>{label}</button>)}
      </div>
    </div>
    <div className={`grid border-b rule ${mode === 'Split' ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
      <div hidden={mode === 'Preview'} className={`min-w-0 rule ${mode === 'Split' ? 'md:border-r' : ''}`}
        onPasteCapture={paste} onDragOverCapture={e => e.preventDefault()}
        onDropCapture={e => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          e.stopPropagation();
          const view = editor.current.view;
          const position = view.posAtCoords({ x: e.clientX, y: e.clientY });
          if (position !== null) view.dispatch({ selection: { anchor: position } });
          attach([...e.dataTransfer.files]);
        }}>
        <div className="meta py-3 text-accent-ink">01 / Markdown · Paste or drop files</div>
        <CodeMirror ref={editor} value={post.body} height="55vh" theme="none" extensions={extensions}
          basicSetup={{ lineNumbers: false, foldGutter: false, highlightActiveLine: false }}
          editable={!busy} onChange={body => change({ body })} />
      </div>
      <div hidden={mode === 'Write'} className={`min-w-0 ${mode === 'Split' ? 'md:pl-6' : ''}`}>
        <div className="meta py-3 text-accent-ink">02 / Preview · Click images to edit</div>
        <div className="studio-preview h-[55vh] overflow-auto pr-3">
          {post.title && <h2 className="heading text-4xl mb-5">{post.title}</h2>}
          {post.subtitle && <p className="text-xl text-ink/75 mb-6">{post.subtitle}</p>}
          <Markdown body={post.body} editPicture={setPicture} />
        </div>
      </div>
    </div>
    {picture && <PictureDialog picture={picture} apply={applyPicture} cancel={() => setPicture(null)} />}
    <p className="meta mt-4">{post.body.trim().split(/\s+/).filter(Boolean).length} words · The two newest pinned posts appear first.</p>
  </fieldset>;
}
