import test from 'node:test';
import assert from 'node:assert/strict';
import {refreshUpcomingEvents} from '../../src/card/client/events.js';

test('events remain visible through their JST calendar day and disappear afterwards', () => {
  const row = {dataset:{eventUntil:'2026-12-27T23:59:59+09:00'},hidden:false};
  const empty = {hidden:true};
  const root = {querySelectorAll:()=>[row],querySelector:()=>empty};
  refreshUpcomingEvents(root, Date.parse('2026-12-27T22:00:00+09:00'));
  assert.equal(row.hidden, false);
  assert.equal(empty.hidden, true);
  refreshUpcomingEvents(root, Date.parse('2026-12-28T00:00:00+09:00'));
  assert.equal(row.hidden, true);
  assert.equal(empty.hidden, false);
});

test('invalid dates do not leave an unverified event on the public list', () => {
  const row = {dataset:{eventUntil:'not-a-date'},hidden:false};
  const empty = {hidden:true};
  refreshUpcomingEvents({querySelectorAll:()=>[row],querySelector:()=>empty});
  assert.equal(row.hidden, true);
  assert.equal(empty.hidden, false);
});
