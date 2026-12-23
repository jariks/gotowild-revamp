import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPublishedExperienceSnapshot, groupPublicDeparturesByMonth, createDepartureSlug } from './cms.ts'
import { reorderExperiences } from './experienceOrder.ts'

test('editing the draft does not change the published itinerary', () => {
  const draft = { itinerary: [{ title: 'Arrival' }] }
  const published = buildPublishedExperienceSnapshot(draft)
  draft.itinerary[0].title = 'Morning walk'
  assert.equal(published.itinerary[0].title, 'Arrival')
})

test('only visible departures appear, in calendar order', () => {
  const dates = ['2027-06-07', '2027-05-01', '2027-05-15', '2027-04-04', '2026-03-20']
  const rows = dates.map(startsOn => ({ startsOn, slug: startsOn, status: 'open' }))
  rows[2].published = false
  rows[3].status = 'cancelled'
  const groups = groupPublicDeparturesByMonth(rows, '2027-01-01')
  assert.deepEqual(groups.map(g => g.key), ['2027-05', '2027-06'])
  assert.deepEqual(groups[0].departures, [rows[1]])
})

test('multiple departures on one date get distinct links', () => {
  assert.equal(createDepartureSlug({ startsOn: '2027-05-01', precision: 'day' }, ['2027-05-01']), '2027-05-01-2')
})

test('an editor can move a trip up one position', () => {
  const result = reorderExperiences([{ id: 'a' }, { id: 'b' }], 'b', -1)
  assert.deepEqual(result.records.map(row => row.id), ['b', 'a'])
})
