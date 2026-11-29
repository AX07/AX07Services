import { Fragment, jsxDEV as _jsxDEV, type JSXSource } from 'react/jsx-dev-runtime';
import type { ElementType, Key } from 'react';
import { localise } from './props';

export { Fragment };
export const jsxDEV = (type: ElementType, props: Record<string, unknown>, key: Key | undefined, isStatic: boolean, source?: JSXSource, self?: unknown) =>
  _jsxDEV(type, localise(type, props), key, isStatic, source, self);
