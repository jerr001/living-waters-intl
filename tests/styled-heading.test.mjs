import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { headingParts } from '../lib/styled-heading.js';
test('uses the last line as the highlighted text', () => {
 assert.deepEqual(headingParts('Encounter God.\nDiscover Truth.\nTransform your world.'), {before:'Encounter God.\nDiscover Truth.',accent:'Transform your world.',breakBeforeAccent:true});
});
test('styles existing saved headings with sentences or one line', () => {
 assert.deepEqual(headingParts('Encounter God. Discover Truth. Transform your world.'), {before:'Encounter God.\nDiscover Truth.',accent:'Transform your world.',breakBeforeAccent:true});
 assert.deepEqual(headingParts('Hope for every new day'), {before:'Hope for every',accent:'new day',breakBeforeAccent:false});
 assert.deepEqual(headingParts('Welcome home'), {before:'',accent:'Welcome home',breakBeforeAccent:false});
});
