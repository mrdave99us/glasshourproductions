// Contract for src/staging/samples.js: the gallery data loader Paul's sample links will
// feed. Written BEFORE the module (night lab, 2026-09-03) so the builder has a spec that
// cannot be argued with. Run: node --test scripts/samplesContractTest.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { parseSamples, EMPTY_SAMPLES } from '../src/staging/samples.js'

test('EMPTY_SAMPLES has the four gallery keys, each an empty array', () => {
  assert.deepEqual(Object.keys(EMPTY_SAMPLES).sort(), ['graphic', 'photo', 'song', 'web'])
  for (const k of Object.keys(EMPTY_SAMPLES)) assert.deepEqual(EMPTY_SAMPLES[k], [])
})

test('parseSamples keeps well-formed items and drops the rest, per key', () => {
  const out = parseSamples({
    web: [{ src: '/samples/web/a.webp', alt: 'A site' }, { src: '', alt: 'no src' }, { alt: 'no src at all' }, 'junk'],
    graphic: [{ src: '/samples/g/1.webp', alt: 'A flyer', caption: 'Flyer, 2025' }],
    unknownKey: [{ src: '/x.webp', alt: 'x' }],
  })
  assert.deepEqual(Object.keys(out).sort(), ['graphic', 'photo', 'song', 'web'])
  assert.deepEqual(out.web, [{ src: '/samples/web/a.webp', alt: 'A site' }])
  assert.deepEqual(out.graphic, [{ src: '/samples/g/1.webp', alt: 'A flyer', caption: 'Flyer, 2025' }])
  assert.deepEqual(out.song, [])
  assert.deepEqual(out.photo, [])
})

test('parseSamples never returns shared mutable state and tolerates bad input', () => {
  const a = parseSamples(null)
  const b = parseSamples(undefined)
  assert.deepEqual(a, EMPTY_SAMPLES)
  assert.notEqual(a, EMPTY_SAMPLES, 'must be a fresh object, not the shared constant')
  assert.notEqual(a.web, b.web, 'arrays must be fresh per call')
  assert.deepEqual(parseSamples('not an object'), EMPTY_SAMPLES)
  assert.deepEqual(parseSamples({ web: 'not an array' }).web, [])
})

test('an item without alt text gets the empty string, never undefined', () => {
  const out = parseSamples({ song: [{ src: '/s.webp' }] })
  assert.deepEqual(out.song, [{ src: '/s.webp', alt: '' }])
})
