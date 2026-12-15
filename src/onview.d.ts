// The two source records have different evidentiary roles. Status is derived at display time.
type OnViewText = [ru: string, en: string]
interface OnViewSource {
  url: string
  extraUrl?: string
  city: string
}
interface OnViewSale extends OnViewSource {
  // When extraUrl is a prior lot, priceUrl documents the present sale.
  priceUrl?: string
  previousLot?: {house:string, date:string, lot:string}
  venueId?: string
  venueUrl?: string
  house: string
  date: string
  lot: string
  price: number
  currency: 'USD' | 'GBP' | 'HKD' | 'EUR'
}
type OnViewShow = OnViewSource & {title: string, venue: string, venueId?: string, venueUrl?: string, titleRu?:string, venueRu?:string} & (
  {from: string, to: string, permanent?: false, galleryAsOf?:never} |
  {galleryAsOf:string, from?:never, to?:never, permanent?:never} |
  {permanent: true, galleryAsOf?:never, from?: never, to?: never}
)
type OnViewPoint = [longitude:number, latitude:number]
interface OnViewImage {
  file: string
  caption?: OnViewText
  credit: string
  license: 'CC0' | 'Public Domain' | 'CC BY 4.0' | 'CC BY-SA 4.0' | 'CC BY-SA 3.0' | 'CC BY 2.0' | 'NoC-CR 1.0'
  licenseUrl: string
  url: string
  rights: string
}
interface OnViewIdentity {
  image?: OnViewImage
  hammerYear?: string
  hammerTitle?: string
  id: string
  artist: string
  artistRu: string
  title: string
  year: string
  yearRu?: string
  checkAccess?: string
  medium: OnViewText
  size: string
  show: OnViewShow | null
  checked: string
  note: OnViewText
  location?: OnViewText
  comparisonUrl?: string
  pilot?: true
  hammerId?: string
}

// Narrow interface to the host IIFE. The page supplies these before rendering ON VIEW.
declare const L10N: {lang: 'ru' | 'en', obs?:MutationObserver|null, raf?:number, queued?:Set<Node>}
declare const NOW: string
declare function esc(value: unknown): string
declare function norm(value: unknown): string
declare function $(selector: string, root?: Element): HTMLElement
declare function focusEl(el: Element): void
declare function $$(selector: string, root?: Element): HTMLElement[]
declare function glbVec(lon: number, lat: number): [number,number,number]
declare function glbArcPts(a:OnViewPoint,b:OnViewPoint,lift:number): [number,number,number][]|null
declare function glbPlate(names:string[]): {H:unknown[],B:Float32Array[]}
declare function glbPlateDraw(c:CanvasRenderingContext2D,theme:object,view:object,plate:object,project:(x:number,y:number,z:number,out:number[])=>number[],tint:boolean,options:object):void
declare const GLOBE_COUNTRIES: string[]
declare const NE_LAND: number[][]
declare function rlUrl(style:string):string|null

interface OnViewWork extends OnViewIdentity {
  sale: OnViewSale
  titleRu?: never
  collection?: never
}
interface OnViewMuseum extends OnViewIdentity {
  sizeScope?:'sight'
  sizeEvidence?:'unit-unprinted'|'axes-unlabelled'
  eventSources?:Record<string,string>
  sale?: never
  titleRu: string
  collection: {
    historicSale?: {date:string, city:string, label:OnViewText, url:string, lot:string}
    inventory?:string, url:string, provenance:OnViewText, extraUrl?:string, catalogueWing?:OnViewText
  } & ({venueId:string,institutionId?:never}|{institutionId:string,venueId?:never})
}
type OnViewItem = OnViewWork | OnViewMuseum
interface OnViewCalendar {
  checked:string
  through:string
  closedDates:string[]
  dateSources?:Record<string,string>
  hours?:{from:string,to:string,open:string,close:string,lastEntry?:string}[]
  url?:string
  exceptions?:{day:string,url:string,note:OnViewText}[]
}
interface OnViewInstitution {
  routeId:string
  catalogueHost:string
  name:OnViewText
  city:string
  url:string
}
interface OnViewVenue {
  outdoorStop?:OnViewText
  calendar?:OnViewCalendar
  lensIds?:string[]
  venueId:string
  city:string
  name:OnViewText
  address:OnViewText
  lat:number
  lon:number
  url:string
}
interface OnViewEvent {
  /** Arrival instructions for this programme only. No change to the venue pin. */
  entrance?:OnViewText
  /** Programme-wide booking, participation or sensory conditions published at url. */
  access?:OnViewText
  /** Additional terms at url, only on the listed local dates at this stop. */
  datedAccess?:{days:string[],text:OnViewText}
  calendar?:OnViewCalendar
  sourceKind?:'exhibitionHistory'
  id:string
  venueId:string
  category:'exhibition'|'premiere'|'auction'|'date'|'lecture'|'performance'|'concert'|'tour'|'workshop'
  dateUrl?:string
  scheduleEntry?:{lang:'ru'|'en',text:string}
  sessionDates?:string[]
  starts?:Record<string,string[]>
  startUrls?:Record<string,string>
  /** Announced cast keyed by local date and start. Source per day in startUrls. */
  cast?:Record<string,Record<string,OnViewText>>
  /** Each listed day has a full verified programme, including the game evidence. */
  fullRecordsByDay?:true
  /** Local end as explicitly published for that date and start. */
  finishes?:Record<string,Record<string,{at:string,url:string,day?:string}>>
  bySchedule?:true
  title:OnViewText
  from:string
  to:string
  checked:string
  url:string
  description:[OnViewText,OnViewText]
  workIds:string[]
  scalePair?:[string,string]
}
type OnViewPin = OnViewItem | OnViewEvent | {origin:string, destination:string}
declare function setHash(hash:string,push?:boolean):boolean
declare function scrollToEl(el:HTMLElement):void

interface OnViewLens {
  lensId:string
  name:OnViewText
  prompts:[OnViewText,OnViewText,OnViewText]
}
interface OnViewRoute {
  routeId:string
  lensId:string
  stops:string[]
  title:OnViewText
}
interface OnViewPlan {
  sessionChoice?:Record<string,string>
  programmes?:string[]
  copyId?:string
  lensId:string
  stops:string[]
  capacity:number
  when:string
  subject:string
}
interface OnViewBridge {
  routeId:string
  lensId:string
  venueId:string
  lat:number
  lon:number
}
interface OnViewQuiz {
  /** Event, original passage in Russian, editorial English translation. */
  extracts?:[string,string,string][]
  routeOnly?:boolean
  events?:string[]
  works:string[]
  question:OnViewText
  choices:OnViewText[]
  correct:number
  why:OnViewText
}

interface OnViewPerson {
  id:string
  name:OnViewText
  role:OnViewText
  links:{workId:string,kind:string,relation:OnViewText,url:string,contextWorkId?:string}[]
}

/** Historical display documented by the lender. No building or current access is implied. */
interface OnViewArchiveLoan {
  id: string
  receivingInstitution: keyof typeof OV_ARCHIVE_HOSTS
  title: OnViewText
  from: string
  to: string
  /** Work ID to number in this exhibition catalogue. The lender's inventory is separate. */
  numbers: Record<string,string>
}
