import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { validRegistration } from '../lib/event-registration.js';
const valid = { eventId:'600bd21b-f5e2-44bb-a624-683e2013a4ad', visitorId:'ea7b40b1-59b8-4d57-967e-442d75321c40', name:'Jane', email:'jane@example.com', consent:true };
test('accepts a bounded registration with consent', () => assert.equal(validRegistration(valid), true));
test('rejects missing consent, invalid identifiers, names and email addresses', () => {
  for (const change of [{consent:false},{eventId:'not-an-id'},{visitorId:''},{name:' '},{name:'a'.repeat(121)},{email:'not-email'},{email:'a<b@example.com'},{email:'a'.repeat(250)+'@example.com'}]) assert.equal(validRegistration({...valid,...change}), false);
});
