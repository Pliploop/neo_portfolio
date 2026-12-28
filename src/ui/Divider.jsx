import React from 'react';

export default function Divider({ className = '' }) {
  return (
    <div aria-hidden="true" className={`mx-auto max-w-6xl px-5 sm:px-8 my-16 sm:my-24 ${className}`}>
      <div className="border-t rule" />
    </div>
  );
}
