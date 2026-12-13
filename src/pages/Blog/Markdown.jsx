import React, { createContext, useContext, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import gfm from 'remark-gfm';
import { mediaUrl } from './store';

import { decodePicture, pictureStyle, picturePlugin } from './picture';

const EditPicture = createContext(null);

export function Media({ src = '', alt, cover, children, title, position }) {
  const edit = useContext(EditPicture);
  const [resolved, setResolved] = useState(null);
  useEffect(() => {
    let active = true;
    setResolved(null);
    mediaUrl(src).then(url => {
      if (active) setResolved(url || false);
    }).catch(() => { if (active) setResolved(false); });
    return () => { active = false; };
  }, [src]);
  if (resolved === false) return <span className="meta">Media unavailable · {alt || children}</span>;
  if (!resolved) return null;
  if (children) return <a href={resolved} download>{children}</a>;
  if (!cover && /\.(wav|mp3|flac|ogg|m4a|aac|opus)([?#]|$)/i.test(src))
    return <audio controls preload="metadata" src={resolved} aria-label={alt} />;
  if (!cover && /\.(mp4|mov|webm|m4v|ogv)([?#]|$)/i.test(src))
    return <video controls playsInline preload="metadata" src={resolved} aria-label={alt} />;
  if (cover) return <img className="w-full aspect-video object-cover" src={resolved} alt={alt} />;
  const settings = decodePicture(position?.value);
  const style = pictureStyle(settings);
  const image = <img src={resolved} alt={alt} title={title} style={style.image} />;
  if (!edit || !position) return <span className="blog-picture" style={style.frame}>{image}</span>;
  return <button className="blog-picture editable" style={style.frame} aria-label={'Edit image ' + alt}
    title="Edit image" onClick={event => {
      event.preventDefault();
      edit({ ...position, url: resolved, alt, settings });
    }}>{image}<span className="meta">Edit image</span></button>;
}

const components = {
  img: ({ src, alt, title, ...props }) => <Media src={src} alt={alt} title={title} position={{
    from: props['data-from'], to: props['data-to'], value: props['data-picture'],
  }} />,
  a: ({ href, children }) => href?.startsWith('media/')
    ? <Media src={href}>{children}</Media> : <a href={href}>{children}</a>,
  pre: ({ children }) => {
    const code = children?.props;
    if (/^language-(svg|xml)$/.test(code?.className) && /^\s*(<\?xml.*?\?>\s*)?<svg[\s>]/s.test(code.children)) {
      return <img alt="SVG diagram" src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code.children)} />;
    }
    return <pre>{children}</pre>;
  },
};

export default function Markdown({ body, editPicture }) {
  return <div className="blog-copy">
    <EditPicture.Provider value={editPicture}>
      <ReactMarkdown remarkPlugins={[gfm, picturePlugin]} components={components} skipHtml>{body}</ReactMarkdown>
    </EditPicture.Provider>
  </div>;
}
