import React from 'react';

const paths = {
  Heading: 'M5 5v14M15 5v14M5 12h10M18 14a2 2 0 1 1 4 0l-4 5h4',
  Bold: 'M6 4h7a4 4 0 0 1 0 8H6zm0 8h9a4 4 0 0 1 0 8H6z',
  Italic: 'M10 4h9M5 20h9M15 4 9 20',
  Strike: 'M18 7c-2-5-12-4-12 1 0 2 2 3 6 4s6 2 6 4c0 5-10 6-12 1M3 12h18',
  Link: 'M10 13a5 5 0 0 1 1-6l3-3a5 5 0 0 1 7 7l-2 2M14 11a5 5 0 0 1-1 6l-3 3a5 5 0 0 1-7-7l2-2',
  Media: 'M3 4h18v16H3zM3 17l5-5 4 4 5-6 4 5M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  Quote: 'M4 6h6v7q0 4-5 6M4 6v7h6M14 6h6v7q0 4-5 6M14 6v7h6',
  List: 'M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13',
  Task: 'M20 12v8H4V4h12M8 11l4 4 9-10',
  Code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  Block: 'M3 4h18v16H3zM10 9l-3 3 3 3m4-6 3 3-3 3',
  Diagram: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  Table: 'M3 4h18v16H3zM3 9h18M3 14h18M12 9v11',
  'Attach files': 'M20 11l-9 9a6 6 0 0 1-8-8l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l9-9',
};

export default function ToolIcon({ name }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={name === 'Bold' ? 2.8 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}
