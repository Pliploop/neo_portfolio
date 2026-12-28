import React from 'react';
import Hero from './Hero';
import Bio from './Bio';
import Timeline from './Timeline';
import Divider from '../../ui/Divider';
import Contact from './Contact';

export default function About() {
  return (
    <>
      <Hero />
      <Divider />
      <Bio />
      <Divider />
      <Timeline />
      <Divider />
      <Contact />
    </>
  );
}
