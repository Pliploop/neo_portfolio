import React from 'react';
import DitherField from './DitherField';
import AsciiField from './AsciiField';

const BLOBS = 5;
const SLEEK_RAMP = '  .·:-+×*';

// Dithered blob with a delicate animated ASCII layer tracing the same field, drawn in the paper
// colour so the characters read as an engraved knock-out inside the blob and vanish outside it.
export default function DitherBlob({ seed, speed = 1.8, gain = 0.92, fontSize = 8, className = '' }) {
  return (
    <div className={`relative w-full h-full ${className}`}>
      <DitherField seed={seed} blobs={BLOBS} fg="--accent" cell={1.5} gain={gain} noise={0.04} fade speed={speed} />
      <div className="absolute inset-0">
        <AsciiField
          seed={seed}
          blobs={BLOBS}
          fontSize={fontSize}
          color="--paper"
          alpha={0.78}
          ramp={SLEEK_RAMP}
          jitter={0.14}
          fps={14}
          gain={gain * 0.82}
          fade
          speed={speed}
        />
      </div>
    </div>
  );
}
