import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { normalizeSearch, validSearch } from '../lib/search-query.js';
test('normalizes and bounds public search text',()=>{ assert.equal(normalizeSearch('  living   waters  '),'living waters'); assert.equal(normalizeSearch('a'.repeat(100)).length,80); });
test('permits natural text while rejecting PostgREST filter syntax',()=>{ for(const text of ["God's Love",'faith-hope','Lagos 2026','\u00c9vangile']) assert.equal(validSearch(text),true); for(const text of ['', '*,status.eq.draft', 'a_b', '(title.eq.x)', 'a%']) assert.equal(validSearch(text),false); });
