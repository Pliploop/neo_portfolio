import { createClient } from '@supabase/supabase-js';

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = import.meta.env;
export const demo = import.meta.env.DEV && import.meta.env.MODE === 'blog-demo';
export const db = !demo && url && key ? createClient(url, key, {
  auth: { flowType: 'pkce' },
}) : null;

export function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

const localKey = 'blog-demo';
const localPosts = () => JSON.parse(localStorage.getItem(localKey) || '[]');

export async function posts(admin = false) {
  if (demo) return localPosts().filter(p => admin || !p.draft);
  if (!db) return [];
  const rows = [];
  for (;;) {
    let query = db.from('blog_posts').select('*').order('id').order('draft');
    if (!admin) query = query.eq('draft', false);
    const page = unwrap(await query.range(rows.length, rows.length + 99));
    rows.push(...page);
    if (page.length < 100) return rows;
  }
}

export async function save(post) {
  if (demo) {
    const rest = localPosts().filter(p => p.id !== post.id || (post.draft && !p.draft));
    localStorage.setItem(localKey, JSON.stringify([post, ...rest]));
  } else {
    unwrap(await db.from('blog_posts').upsert(post));
  }
}

export async function upload(file) {
  if (/\.xml$/i.test(file.name)) {
    const xml = new DOMParser().parseFromString(await file.text(), 'application/xml');
    if (xml.documentElement.localName === 'svg') {
      file = new File([file], file.name + '.svg', { type: 'image/svg+xml' });
    }
  }
  const extension = file.name.split('.').pop().toLowerCase();
  if (!/^[a-z0-9]{1,10}$/.test(extension)) throw Error('Choose a file with a valid extension.');
  const path = crypto.randomUUID() + '.' + extension;
  if (demo) {
    const reader = new FileReader();
    await new Promise((resolve, reject) => {
      reader.onload = resolve;
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    localStorage.setItem(localKey + path, reader.result);
  } else {
    unwrap(await db.storage.from('blog').upload(path, file));
  }
  return 'media/' + path;
}

export async function mediaUrl(src) {
  if (!src.startsWith('media/')) return src;
  const path = src.slice(6);
  if (demo) return localStorage.getItem(localKey + path);
  return unwrap(await db.storage.from('blog').createSignedUrl(path, 86400)).signedUrl;
}
