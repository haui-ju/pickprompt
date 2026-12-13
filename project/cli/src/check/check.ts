import { checkBuilds } from './checks/checkBuilds';
import { checkConfig } from './checks/checkConfig';
import { checkGitignore } from './checks/checkGitignore';
import { checkLayout } from './checks/checkLayout';
import { checkPackage } from './checks/checkPackage';

export interface CheckOptions {
  builds?: string[];
}

export const check = (root: string, { builds }: CheckOptions = {}) => {
  const results = [
    checkPackage(root),
    checkLayout(root),
    checkConfig(root),
    checkGitignore(root),
    checkBuilds(root, builds),
  ];
  return {
    lines: results.map(({ ok, message }) => `${ok ? '✓' : '✗'} ${message}`),
    ok: results.every(result => result.ok),
  };
};
