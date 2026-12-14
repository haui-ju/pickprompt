import type { ComponentChildren } from 'preact';
import { h } from 'preact';

import { Toast, toastCss, type ToastProps } from '../components/Toast';
import { mountInShadow } from './mountInShadow';

const TOAST_MS = 2200;

/** Shows a toast in the panel that closes by itself. */
export const showToast = (title: string, body?: ComponentChildren, extraCss = '', tone?: ToastProps['tone']) => {
  const close = mountInShadow(toastCss + extraCss, () => h(Toast, { title, tone }, body));
  setTimeout(close, TOAST_MS);
};
