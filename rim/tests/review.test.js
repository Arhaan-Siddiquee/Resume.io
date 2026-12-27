import test from 'node:test'
import assert from 'node:assert/strict'
import { review } from '../src/review.js'

test('technical terms keep punctuation and match whole words', () => {
  const r = review(
    'React Native, JavaScript, C++, .NET, Node.js, Go',
    'React, Java, C++, C#, .NET, Node.js, React, Go, SQL',
  )
  assert.deepEqual(r.found, ['react', 'c++', '.net', 'node.js', 'go'])
  assert.deepEqual(r.missing, ['java', 'c#', 'sql'])
})
test('checks use the active resume, even with no posting', () => {
  const full = review(
    'sam@example.com\nTechnical Skills\nJava\nEducation\nBS\nProjects\nReduced latency to 80 ms',
    '',
  )
  assert.ok(full.checks.every((c) => c[1]))
  assert.equal(full.found.length, 0)
  const sparse = review('Data analyst', 'Python')
  assert.ok(sparse.checks.every((c) => !c[1]))
  assert.deepEqual(sparse.missing, ['python'])
})
test('repeated words and dates do not inflate matches or impact', () => {
  const r = review('React 2020 to 2024', 'React React React Kubernetes')
  assert.deepEqual(r.found, ['react'])
  assert.deepEqual(r.missing, ['kubernetes'])
  assert.ok(!r.checks.find((c) => c[0] === 'Measurable impact')[1])
})
