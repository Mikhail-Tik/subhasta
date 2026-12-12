export type SandboxPin = {
  id: string
  precision: 'building' | 'site' | 'city' | 'region' | 'sea'
  grade: 'V' | 'S' | 'U'
  ll: [number, number]
  lat: number
  lng: number
}
export interface SandboxOptions {
  lang?: 'ru' | 'en'
  teacher?: boolean
  onFocus?: (pin: SandboxPin) => void
}
export type RouteFile = {
  version: '1.0'
  kind: 'subhasta-route'
  steps: ({ target: string, template: string, index: number } | { target: string, prompt: string })[]
}
export interface SandboxPanel {
  open(id: string): void
  exportRoute(): RouteFile
  loadRoute(file: unknown): void
  dispose(): void
}
export function openSandbox(container: HTMLElement, options?: SandboxOptions): SandboxPanel
