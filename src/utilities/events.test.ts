import { describe, expect, it } from 'vitest'

import { isShowRequest, shortText } from './events.js'

describe('shortText', () => {
  it('folds whitespace and trims', () => {
    expect(shortText('  Feature\n\n section   1 ')).toBe('Feature section 1')
  })

  it('caps a long text with an ellipsis, at 240 characters', () => {
    const text = shortText('a'.repeat(500))
    expect(text).toHaveLength(240)
    expect(text?.endsWith('…')).toBe(true)
  })

  it('says nothing for nothing', () => {
    expect(shortText('   ')).toBeUndefined()
    expect(shortText(null)).toBeUndefined()
  })
})

describe('isShowRequest', () => {
  it('takes a request with a path', () => {
    expect(isShowRequest({ path: 'layout.2.rows.0' })).toBe(true)
  })

  it('refuses one without', () => {
    expect(isShowRequest({ path: '' })).toBe(false)
    expect(isShowRequest({ path: 3 })).toBe(false)
    expect(isShowRequest(null)).toBe(false)
    expect(isShowRequest('layout.2')).toBe(false)
  })
})
