export interface StreetPose {
  city: 'spb' | 'moscow'
  date: string
  minutes: number
  x: number
  y: 1.7
  z: number
  yaw: number
  pitch: number
}
export interface StreetVisit {
  pause(): void
  resume(): void
  set(patch: Partial<StreetPose>): Readonly<StreetPose>
  get(): Readonly<StreetPose>
  stats(): { frames: number, calls: number, worst: number, triangles: number, cache: string[], geometryBytes: number, detail: number }
  dispose(): void
}
export interface StreetOptions {
  lang?: 'ru' | 'en'
  initial?: Partial<StreetPose>
  onClose?: () => void
  onRecord?: (id: string) => void
}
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
  world?: (host: HTMLElement, options: StreetOptions) => StreetVisit
  onFocus?: (pin: SandboxPin) => void
}
export type RouteFile = {
  version: '1.0'
  kind: 'subhasta-route'
  steps: ({ target: string, template: string, index: number } | { target: string, prompt: string })[]
}
export interface SandboxPanel {
  open(id: string): void
  openWorld(patch?: Partial<StreetPose>): StreetVisit | null
  exportRoute(): RouteFile
  loadRoute(file: unknown): void
  dispose(): void
}
export function openSandbox(container: HTMLElement, options?: SandboxOptions): SandboxPanel
