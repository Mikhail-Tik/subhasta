/* The few Node built-ins the tests read files with (the project carries no Node type package). */
declare module 'node:fs' {
  export function readFileSync(path: string): Uint8Array & { buffer: ArrayBuffer };
  export function readFileSync(path: string, encoding: 'utf8'): string;
  export function writeFileSync(path: string, data: string | Uint8Array): void;
  export function mkdirSync(path: string, options?: { recursive?: boolean }): void;
  export function cpSync(from: string, to: string, options?: { recursive?: boolean }): void;
  export function existsSync(path: string): boolean;
  export function readdirSync(path: string): string[];
  export function mkdtempSync(prefix: string): string;
  export function rmSync(path: string, options?: { recursive?: boolean; force?: boolean }): void;
}
declare module 'node:path' {
  export function join(...parts: string[]): string;
}
declare module 'node:crypto' {
  export function createHash(algorithm: string): { update(data: Uint8Array): { digest(encoding: 'hex'): string } };
}
declare module 'node:child_process' {
  export function execFileSync(file: string, args?: string[], options?: { stdio?: 'pipe'; env?: Record<string, string | undefined> }): Uint8Array;
}
declare module 'node:zlib' {
  export function gunzipSync(data: Uint8Array): Uint8Array;
  export function gzipSync(data: string | Uint8Array): Uint8Array;
}
declare module 'node:os' {
  export function tmpdir(): string;
}
declare const __dirname: string;
declare const process: { env: Record<string, string | undefined> };
