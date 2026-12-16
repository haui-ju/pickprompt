export const OVERLAY_TAG =
  /\{process\.env\.(\w+) === "((?:[^"\\]|\\.)*)" && <script async src="http:\/\/localhost:(\d+)\/overlay\.js" \/>\}/;

export const MODULE_TAG =
  /if\s*\(\s*(?:process\.env|import\.meta\.env)\.(\w+)(?:\s*===\s*["']([^"']*)["'])?\s*\)\s*document\.head\.append\(\s*Object\.assign\(\s*document\.createElement\(\s*["']script["']\s*\),\s*\{\s*async:\s*true,\s*src:\s*["']http:\/\/localhost:(\d+)\/overlay\.js["'],?\s*\}\s*\),?\s*\);?/;
