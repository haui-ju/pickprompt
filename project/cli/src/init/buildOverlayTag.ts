export interface DevCondition {
  name: string;
  value: string;
}

export const DEFAULT_CONDITION: DevCondition = { name: 'NODE_ENV', value: 'development' };

export const buildOverlayTag = (port: number, { name, value }: DevCondition = DEFAULT_CONDITION) =>
  `{process.env.${name} === ${JSON.stringify(value)} && <script async src="http://localhost:${port}/overlay.js" />}`;
