import { useEffect, useRef } from 'react';
import './ax-elements.js';

/** Runs the element behaviours (pointer light, edge refraction) inside the returned ref. */
export function useAx<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => (window as unknown as { axElements: (root: Element) => void }).axElements(ref.current!), []);
  return ref;
}
