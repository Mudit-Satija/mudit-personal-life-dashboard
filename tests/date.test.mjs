import { test } from 'node:test';
import assert from 'node:assert/strict';
import { habitStreak, scheduledDate, localDay, projectProgress } from '../src/data.ts';

test('relative schedules resolve to local calendar dates', () => {
  assert.equal(scheduledDate('Today'), localDay());
  assert.equal(scheduledDate('Tomorrow'), localDay(1));
  assert.equal(scheduledDate('2025-02-12'), '2025-02-12');
});

test('habit streak continues through yesterday and crosses a year boundary', () => {
  const logs = { '2025-12-31': ['code'], '2026-01-01': ['code'] };
  assert.equal(habitStreak(logs, 'code', new Date(2026, 0, 2, 12)), 2);
  assert.equal(habitStreak(logs, 'code', new Date(2026, 0, 3, 12)), 0);
  assert.equal(habitStreak(logs, 'other', new Date(2026, 0, 2, 12)), 0);
});

test('today is included in a streak without counting gaps', () => {
  const logs = { '2026-02-01': ['code'], '2026-02-03': ['code'] };
  assert.equal(habitStreak(logs, 'code', new Date(2026, 1, 3, 12)), 1);
});

test('project progress is based only on linked tasks', () => {
  const tasks = [
    { project: 'one', done: true }, { project: 'one', done: false },
    { project: 'two', done: true }, { done: true },
  ];
  assert.equal(projectProgress(tasks, 'one'), 50);
  assert.equal(projectProgress(tasks, 'two'), 100);
  assert.equal(projectProgress(tasks, 'missing'), null);
});
