import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleCodingRequest } from '../server/coding.ts';

test('rejects invalid usernames and unsupported platforms without an upstream call', async () => {
  let calls = 0;
  const fetcher = async () => { calls++; throw new Error('unexpected'); };
  const badUser = await handleCodingRequest(new Request('http://localhost/api/coding?platform=github&username=../bad'), fetcher);
  const badPlatform = await handleCodingRequest(new Request('http://localhost/api/coding?platform=other&username=test'), fetcher);
  assert.equal(badUser.status, 400);
  assert.equal(badPlatform.status, 400);
  assert.equal(calls, 0);
});

test('combines public Codeforces profile, ratings and submissions', async () => {
  const fetcher = async (url) => {
    const result = url.includes('user.info') ? [{ handle: 'tester', rating: 1200 }] : url.includes('user.rating') ? [{ newRating: 1200 }] : [{ id: 10, verdict: 'OK' }];
    return Response.json({ status: 'OK', result });
  };
  const response = await handleCodingRequest(new Request('http://localhost/api/coding?platform=codeforces&username=tester'), fetcher);
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.user.handle, 'tester');
  assert.equal(data.ratings[0].newRating, 1200);
  assert.equal(data.submissions[0].verdict, 'OK');
});

test('reports upstream failures rather than returning invented profile data', async () => {
  const fetcher = async () => Response.json({ message: 'rate limited' }, { status: 429 });
  const response = await handleCodingRequest(new Request('http://localhost/api/coding?platform=github&username=tester'), fetcher);
  assert.equal(response.status, 502);
  assert.match((await response.json()).error, /429/);
});

test('accepts partial LeetCode results if the public profile is present', async () => {
  const fetcher = async () => Response.json({ data: { matchedUser: { username: 'tester' }, recentAcSubmissionList: null }, errors: [{ message: 'recent submissions unavailable' }] });
  const response = await handleCodingRequest(new Request('http://localhost/api/coding?platform=leetcode&username=tester'), fetcher);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).matchedUser.username, 'tester');
});

test('explains a network failure without incorrectly blaming the username', async () => {
  const fetcher = async () => { throw new TypeError('fetch failed'); };
  const response = await handleCodingRequest(new Request('http://localhost/api/coding?platform=leetcode&username=MuditSatija'), fetcher);
  assert.equal(response.status, 502);
  const { error } = await response.json();
  assert.match(error, /server could not reach the platform/i);
  assert.doesNotMatch(error, /username/i);
});
