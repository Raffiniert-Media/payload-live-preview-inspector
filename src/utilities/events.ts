/**
 * The editor's selection, for other code in the admin - and a way to ask the
 * editor to show a place.
 *
 * Both are DOM events on the admin's `window`, so a plugin that wants them
 * needs no import from this package and keeps working where it is not
 * installed. Pure data: nothing here renders.
 */

/** `window`, admin: the editor chose a place in the document. `detail` is an `InspectorSelection`, or `null` once there is none. */
export const SELECTION_EVENT = 'payload-live-preview-inspector:selection'

/**
 * `window`, admin: please show this place. `detail` is an `InspectorShowRequest`.
 * Dispatch it `cancelable`: the editor calls `preventDefault()` when it takes
 * the request, so `dispatchEvent` returning `true` means nobody did.
 */
export const SHOW_EVENT = 'payload-live-preview-inspector:show'

export type InspectorSelectionSource = 'outline' | 'path' | 'preview' | 'toolbar'

export type InspectorSelectionRow = {
  /** `Section 3`, as the path bar names it. */
  label: string
  /** Index path, as the form state and the REST API have it: `layout.2.rows.0`. */
  path: string
  /** Words from inside the row to recognise it by. */
  summary?: string
}

export type InspectorSelection = {
  /** The document open in the edit view. */
  document: { collection?: string; global?: string; id?: number | string }
  /** The field chosen, when it was a field rather than a whole row: `layout.2.rows.0.heading`. */
  field?: { label?: string; path: string }
  /** As the preview tags the element (`data-payload-live-preview-path`), to find it there. */
  previewPath?: string
  /** The rows the place is in, outermost first. Empty for a field outside every row. */
  rows: InspectorSelectionRow[]
  source: InspectorSelectionSource
  /** The text of the element clicked in the preview, shortened. */
  text?: string
}

export type InspectorShowStatus = 'done' | 'not-found'

export type InspectorShowRequest = {
  onStatus?: (status: InspectorShowStatus) => void
  /** A field or a row, by index path (`layout.2.rows.0.heading`) or by row ids (`layout.$a1.rows.$b2`). */
  path: string
}

const TEXT_MAX = 240

/** Whitespace folded and the length capped: what a reader of the event needs to recognise the element. */
export const shortText = (text: null | string | undefined): string | undefined => {
  const folded = text?.replace(/\s+/g, ' ').trim()
  if (!folded) {
    return undefined
  }
  return folded.length > TEXT_MAX ? `${folded.slice(0, TEXT_MAX - 1)}…` : folded
}

export const isShowRequest = (value: unknown): value is InspectorShowRequest =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { path?: unknown }).path === 'string' &&
  (value as { path: string }).path.length > 0
