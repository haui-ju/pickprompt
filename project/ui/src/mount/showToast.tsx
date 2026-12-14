import type { ComponentChildren } from 'preact';
import { h } from 'preact';

import { Toast, toastCss, type ToastProps } from '../components/Toast';
import { mountInShadow } from './mountInShadow';

const TOAST_MS = 2200;

let current: { close: () => void; timer: ReturnType<typeof setTimeout> } | undefined;

const dismiss = () => {
  if (!current) return;
  clearTimeout(current.timer);
  current.close();
  current = undefined;
};

/** Shows a toast in the panel that closes by itself; a new one replaces the one still showing. */
export const showToast = (title: string, body?: ComponentChildren, extraCss = '', tone?: ToastProps['tone']) => {
  dismiss();
  const close = mountInShadow(toastCss + extraCss, () => h(Toast, { title, tone }, body));
  current = { close, timer: setTimeout(dismiss, TOAST_MS) };
};
