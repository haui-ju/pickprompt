const CONDITION = [
  String.raw`(?:process\.env|import\.meta\.env)\.\w+(?:\s*===\s*["'][^"']*["'])?`,
  String.raw`import\.meta\.dev`,
  String.raw`typeof ngDevMode\s*===\s*["']undefined["']\s*\|\|\s*ngDevMode`,
  String.raw`\[\s*["']localhost["'],\s*["']127\.0\.0\.1["'],?\s*\]\.includes\(\s*location\.hostname\s*\)`,
].join('|');

const APPEND = [
  String.raw`if\s*\(\s*(${CONDITION})\s*\)\s*document\.head\.append\(\s*`,
  String.raw`Object\.assign\(\s*document\.createElement\(\s*["']script["']\s*\),\s*`,
  String.raw`\{\s*async:\s*true,\s*src:\s*["']http:\/\/localhost:(\d+)\/overlay\.js["'],?\s*\}\s*\),?\s*\);?`,
].join('');

export const OVERLAY_PATTERNS = [
  new RegExp(
    String.raw`\{(${CONDITION}) && <script (?:is:inline )?async src="http:\/\/localhost:(\d+)\/overlay\.js" \/>\}`,
  ),
  new RegExp(String.raw`<script>\s*${APPEND}\s*<\/script>`),
  new RegExp(APPEND),
];
