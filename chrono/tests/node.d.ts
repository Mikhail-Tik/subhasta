/* The few Node built-ins the tests read files with (the project carries no Node type package). */
declare module 'node:fs' {
  export function readFileSync(path: string): Uint8Array & { buffer: ArrayBuffer };
  export function readFileSync(path: string, encoding: 'utf8'): string;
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
  export function execFileSync(file: string, args?: string[], options?: { stdio?: 'pipe' }): Uint8Array;
}
declare module 'node:os' {
  export function tmpdir(): string;
}
declare const __dirname: string;
