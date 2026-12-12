import { startStaticServer } from './startStaticServer.ts';

const pickpromptPort = process.env.PICKPROMPT_PORT ?? '4300';
const port = Number(process.env.PORT ?? 3000);
const app = await startStaticServer(`http://localhost:${pickpromptPort}`, port);
console.log(`${app.url} y ${app.url}/strict (con CSP estricta)`);
