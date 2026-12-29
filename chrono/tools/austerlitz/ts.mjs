/* lets node read the page's modules as they stand: `./look` is `./look.ts` (Vite finds it by itself) */
import { registerHooks } from 'node:module';
registerHooks({ resolve(name, ctx, next) { try { return next(name, ctx); } catch (e) { if (name.startsWith('.') && !/\.\w+$/.test(name)) return next(`${name}.ts`, ctx); throw e; } } });
