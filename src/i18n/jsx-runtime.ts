// The app's JSX runtime (vite.config.ts): React's own, with text translated on the way in.
import { Fragment, jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import type { ElementType, Key } from 'react';
import { localise } from './props';

export { Fragment };
export type { JSX } from 'react/jsx-runtime';
export const jsx = (type: ElementType, props: Record<string, unknown>, key?: Key) => _jsx(type, localise(type, props), key);
export const jsxs = (type: ElementType, props: Record<string, unknown>, key?: Key) => _jsxs(type, localise(type, props), key);
