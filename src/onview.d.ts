// The two source records have different evidentiary roles. Status is derived at display time.
type OnViewText = [ru: string, en: string]
interface OnViewSource {
  url: string
  extraUrl?: string
  city: string
}
interface OnViewSale extends OnViewSource {
  house: string
  date: string
  lot: string
  price: number
  currency: 'USD' | 'GBP' | 'HKD' | 'EUR'
}
type OnViewShow = OnViewSource & {title: string, venue: string} & (
  {from: string, to: string, permanent?: false} |
  {permanent: true, from?: never, to?: never}
)
interface OnViewWork {
  id: string
  artist: string
  artistRu: string
  title: string
  year: string
  medium: OnViewText
  size: string
  sale: OnViewSale
  show: OnViewShow | null
  checked: string
  note: OnViewText
  location?: OnViewText
  comparisonUrl?: string
  pilot?: true
  hammerId?: string
}

// Narrow interface to the host IIFE. The page supplies these before rendering ON VIEW.
declare const L10N: {lang: 'ru' | 'en'}
declare const NOW: string
declare function esc(value: unknown): string
declare function norm(value: unknown): string
declare function $(selector: string, root?: Element): HTMLElement
declare function focusEl(el: Element): void
