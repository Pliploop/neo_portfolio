import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import gfm from 'remark-gfm';
import { mediaUrl } from './store';

export function Media({ src = '', alt, cover, children }) {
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
  return <img className={cover ? 'w-full aspect-video object-cover' : ''} src={resolved} alt={alt} />;
}

const components = {
  img: ({ src, alt }) => <Media src={src} alt={alt} />,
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

export default function Markdown({ body }) {
  return <div className="blog-copy">
    <ReactMarkdown remarkPlugins={[gfm]} components={components} skipHtml>{body}</ReactMarkdown>
  </div>;
}
