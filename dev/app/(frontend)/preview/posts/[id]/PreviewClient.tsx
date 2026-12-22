'use client'

import { useLivePreview } from '@payloadcms/live-preview-react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { useEffect, useState } from 'react'

/**
 * A host page that wants the same clicks, registered the way a real one is.
 *
 * The theme this plugin was written for opens a popup for any link whose href
 * ends in `#popup-...`, with `document.addEventListener('click', …, true)`. Two
 * capture listeners on the same node run in registration order, so a host that
 * mounts first wins — and a plain click opened the popup *and* revealed the
 * field, which is the defect `window`-capture fixes.
 *
 * At module scope on purpose: effects run child-first, so anything registered
 * in this component's own effect would land *after* the inspector's and prove
 * nothing. An import runs before every effect there is.
 */
if (typeof document !== 'undefined' && !(window as unknown as Record<string, unknown>).__hostListener) {
  ;(window as unknown as Record<string, unknown>).__hostListener = true
  document.addEventListener(
    'click',
    (event) => {
      if ((event.target as Element | null)?.closest?.('a[href*="#zz-fragment"]')) {
        ;(window as unknown as Record<string, unknown>).__hostSawClick = true
      }
    },
    true,
  )
}

// The component comes from /client; the data helpers from the pure /path
// subpath, so importing them elsewhere never drags component code into a
// page bundle.
import { LivePreviewInspectorClient } from '@raffiniert-media-ag/payload-live-preview-inspector/client'
import { inspectable, pathOf } from '@raffiniert-media-ag/payload-live-preview-inspector/path'

import type { Post } from '../../../../../payload-types.js'

type Props = {
  initialData: Post
}

/** Dev-only caption marking which tagging layer a demo area exercises. */
const Layer = ({ children }: { children: string }) => (
  <small
    style={{
      background: '#f0f0f0',
      borderRadius: 3,
      color: '#666',
      display: 'inline-block',
      fontSize: 11,
      marginBottom: 4,
      padding: '1px 6px',
    }}
  >
    {children}
  </small>
)

export const PreviewClient = ({ initialData }: Props) => {
  // For the e2e suite: set once hydrated. Effects run child-first, so the
  // inspector (a child) is listening by the time this is.
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])

  const { data } = useLivePreview<Post>({
    initialData,
    // Admin and preview share this dev server, whatever port it runs on.
    serverURL: typeof window === 'undefined' ? 'http://localhost:3000' : window.location.origin,
  })

  // stega: strings read from `page` carry their field path as invisible
  // characters - elements rendering them are tagged automatically, without
  // pathOf() (exercised by the content block below).
  const page = inspectable(data, { stega: true })

  return (
    <main data-hydrated={hydrated || undefined} style={{ fontFamily: 'sans-serif', margin: '0 auto', maxWidth: 640, padding: '2rem' }}>
      <LivePreviewInspectorClient />
      <aside
        style={{
          background: '#fafafa',
          border: '1px solid #e0e0e0',
          borderRadius: 6,
          color: '#555',
          fontSize: 13,
          lineHeight: 1.6,
          marginBottom: '2rem',
          padding: '0.75rem 1rem',
        }}
      >
        Each area below is tagged by a different layer — hover it to see the highlight, click it to
        jump to its field, and inspect <code>data-payload-live-preview-auto</code> in devtools to see
        which layer did the tagging (absent = explicit <code>pathOf()</code>).
      </aside>

      <Layer>manual: pathOf(page, 'title')</Layer>
      <h1 {...pathOf(page, 'title')} style={{ marginTop: 0 }}>
        {page.title}
      </h1>
      {/* A control *inside* a tagged element, which is what a card that opens a
          dialog, a popup trigger and a carousel arrow all are. The wrapper
          carries the tag and the button sits in it — a sibling of a tagged
          element resolves to no field at all, which is the case the untagged
          button below covers. A plain click here must reveal the field and
          leave the button alone; holding the modifier must do the opposite.
          See `disableInteractions`. */}
      <div {...pathOf(page, 'title')} data-testid="tagged-region">
        <button
          data-testid="tagged-button"
          onClick={(event) => {
            event.currentTarget.dataset.activated = 'true'
          }}
          style={{ display: 'block', marginBottom: '1rem' }}
          type="button"
        >
          A button inside a tagged area
        </button>
        {/* A form field and a control that acts on the press, as a select does
            that opens on pointerdown: both used to act before the click the
            inspector takes. */}
        <input
          aria-label="A field inside a tagged area"
          data-testid="tagged-input"
          onFocus={(event) => {
            event.currentTarget.dataset.focused = 'true'
          }}
          type="text"
        />
        <button
          aria-controls="tagged-press-list"
          aria-expanded={false}
          data-testid="tagged-press-button"
          onPointerDown={(event) => {
            event.currentTarget.dataset.pressed = 'true'
          }}
          role="combobox"
          style={{ display: 'block', margin: '1rem 0' }}
          type="button"
        >
          A control that opens on the press
        </button>
        {/* An in-page control built as a link — what a popup trigger is. The
            host listener above is what opens it, so this exercises the order
            between that listener and the inspector's. */}
        <a data-testid="tagged-fragment-link" href="#zz-fragment">
          An in-page link inside a tagged area
        </a>
      </div>
      {/* The same control outside anything the document tags — the header, the
          cookie banner, everything that is not the edited document. The
          inspector has no field to answer this click with, so it must not take
          it. */}
      <div data-testid="untagged-region">
        <button
          data-testid="untagged-button"
          onClick={(event) => {
            event.currentTarget.dataset.activated = 'true'
          }}
          style={{ display: 'block', marginBottom: '2rem' }}
          type="button"
        >
          A button outside the tagged document
        </button>
      </div>
      {/* Exercises `disableLinks` against a client-side-routed link (like
          Next.js' <Link>, which navigates via history.pushState in its own
          onClick regardless of preventDefault) without depending on Next's
          own types for it - see LivePreviewInspectorClient's `disableLinks`
          doc comment for why this needs the capture phase. */}
      <a
        data-testid="live-preview-test-link"
        href="/should-not-navigate"
        onClick={(event) => {
          // Marks that this handler ran, so the test can assert it never did
          // - a real router's <Link> would call `router.push()` here instead.
          event.preventDefault()
          event.currentTarget.dataset.navigated = 'true'
        }}
      >
        A link that should not navigate in Live Preview
      </a>
      {page.layout?.map((block, index) => {
        if (block.blockType === 'heroBlock') {
          return (
            <div key={block.id ?? index} style={{ margin: '2rem 0' }}>
              <Layer>manual: pathOf(block) / pathOf(block, …)</Layer>
              <section {...pathOf(block)}>
                <h2 {...pathOf(block, 'heading')}>{block.heading}</h2>
                <p {...pathOf(block, 'subheading')}>{block.subheading}</p>
              </section>
            </div>
          )
        }

        if (block.blockType === 'contentBlock') {
          // Deliberately NOT tagged with pathOf(): the <p>'s text carries a
          // stega-encoded path (auto-tagged by the scanner), and the <section>
          // is then inferred as the block's container from that leaf. The
          // absolutely-positioned overlay link (the full-card-link pattern)
          // swallows every pointer event - hover/click must resolve the
          // tagged <p> beneath it via elementsFromPoint.
          return (
            <div key={block.id ?? index} style={{ margin: '2rem 0' }}>
              <Layer>auto: stega text + inferred container — no pathOf(), behind an overlay link</Layer>
              <section data-testid="content-section" style={{ position: 'relative' }}>
                {/* aria-label rendered through the proxy: the overlay itself gets
                    stega-tagged (like a real card's link label) - the smaller <p>
                    beneath it must still win the point resolution. */}
                <a
                  aria-label={block.text ?? undefined}
                  data-testid="card-overlay-link"
                  href="/should-not-navigate-either"
                  style={{ inset: 0, position: 'absolute', zIndex: 1 }}
                />
                <p data-testid="stega-text">{block.text}</p>
                {/* Rich text nested in the block row: its stega paths
                    (layout.$row.body.root...) collapse to `layout.<i>.body`,
                    whose Lexical editor only mounts once the row is expanded.
                    Inside the section, so the block's inferred container
                    stays the section. */}
                <div data-testid="block-rich-text">
                  {block.body ? <RichText data={block.body} /> : null}
                </div>
              </section>
            </div>
          )
        }

        return null
      })}
      {/* Rendered through the stega proxy: every multi-word text run inside
          the Lexical tree carries a deep path (body.root.children...) that
          the listener collapses to the `body` field. The single bolded word
          is skipped by stega's prose rule and covered by value matching of
          the rich-text value's text runs instead - so both layers land on
          the same field. */}
      <div style={{ margin: '2rem 0' }}>
        <Layer>auto: rich text — stega on multi-word runs, value matching on the rest</Layer>
        <div data-testid="rich-text-body">{page.body ? <RichText data={page.body} /> : null}</div>
      </div>
      {/* The metaNote field lives in the admin form's "Meta" tab - clicking
          this exercises the listener's tab sweep (Payload unmounts inactive
          tab panels, so the field isn't in the DOM until its tab is active). */}
      <div style={{ marginTop: '4rem' }}>
        <Layer>manual, but its field is in the admin's Meta tab</Layer>
        <p data-testid="meta-note" {...pathOf(page, 'metaNote')}>
          {page.metaNote ?? 'Meta note'}
        </p>
        {/* Stega-tagged rows of an array living in the Meta tab: revealing
            one can require a tab switch AND expanding its collapsed row. */}
        {page.metaSections?.map((section, index) => (
          <p data-testid="meta-section-title" key={section.id ?? index}>
            {section.title}
          </p>
        ))}
      </div>
      {/* Rendered from the RAW (unproxied) data - no pathOf, no stega. Value
          matching asks the admin panel for the field values and tags this
          element because its whole text equals the `title` field's value. */}
      <div style={{ marginTop: '2rem' }}>
        <Layer>auto: value matching — raw data, no proxy, no pathOf()</Layer>
        <footer data-testid="match-title" style={{ color: '#888' }}>
          {data.title}
        </footer>
      </div>
    </main>
  )
}
