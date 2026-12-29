import assert from 'node:assert/strict';
import { helpSections } from '../features/help/help-content';
import { buildSupportContact } from '../features/help/support-contact';
import { customerSupportOptions } from '../features/help/support-options';
import { loginRedirect } from '../lib/auth/login-redirect';

const vendor = { role: 'vendor', dashboardPath: '/dashboard/vendor', mustChangePassword: false };
const required = ['registration', 'account-setup', 'profile-management', 'product-uploads', 'inventory', 'order-processing', 'payments', 'earnings', 'store-settings'];
assert.deepEqual(helpSections.filter(section => section.audience === 'vendor').map(section => section.id), required);
const ids = new Set<string>(); let topics = 0; let actions = 0;
for (const section of helpSections) for (const topic of section.topics) {
    assert.ok(!ids.has(topic.id), `Duplicate help topic: ${topic.id}`); ids.add(topic.id);
    assert.ok(topic.steps.length >= 2, `Help topic needs practical guidance: ${topic.id}`);
    assert.ok(topic.actions.length > 0, `Help topic needs a direct action: ${topic.id}`);
    for (const action of topic.actions) {
        assert.ok(action.href.startsWith('/') && !action.href.startsWith('//') && !action.href.includes('['), `Use a real internal destination: ${topic.id}`);
        if (action.href.startsWith('/dashboard/vendor')) assert.equal(loginRedirect(vendor, action.href), action.href, `Vendor destination must survive login: ${topic.id}`);
        actions++;
    }
    topics++;
}
for (const target of ['/dashboard/vendor/products/new', '/dashboard/vendor/finance?tab=account', '/dashboard/vendor/settings#customer-policies']) assert.equal(loginRedirect(vendor, target), target);
for (const target of ['https://example.com', '//example.com', '/\\example.com', '/dashboard/super-admin', '/dashboard/vendorish', '/dashboard/vendor/../super-admin', '/dashboard/vendor/%2e%2e/super-admin', '/checkout', null, 123]) assert.equal(loginRedirect(vendor, target), '/dashboard/vendor');
assert.equal(loginRedirect({ ...vendor, mustChangePassword: true }, '/dashboard/vendor/products'), '/change-password');
assert.equal(loginRedirect({ role: 'customer', dashboardPath: '/dashboard/customer' }, '/checkout?mode=buy-now'), '/checkout?mode=buy-now');
assert.equal(loginRedirect({ role: 'super-admin', dashboardPath: '/dashboard/super-admin' }, '/dashboard/vendor/finance'), '/dashboard/super-admin');
console.log(JSON.stringify({ vendorSections: required.length, helpTopics: topics, directActions: actions, approvedVendorDeepLinks: 'PASS', externalAndOtherRoleRedirects: 'BLOCKED', passwordChangeGate: 'PRESERVED' }));

const sample = buildSupportContact({});
assert.equal(sample.isSample, true);
assert.equal(sample.email?.href, 'mailto:support@makersbazar.example');
assert.equal(sample.phone?.href, 'tel:+12025550147');
assert.equal(sample.whatsapp, null, 'Do not invent a WhatsApp account');
const configured = buildSupportContact({ email: 'help@example.test', phone: '+1 (202) 555-0147', whatsapp: '+1 (202) 555-0147', hours: 'Monday–Friday, 9am–5pm' });
assert.equal(configured.isSample, false);
assert.equal(configured.email?.href, 'mailto:help@example.test');
assert.equal(configured.phone?.href, 'tel:+12025550147');
assert.equal(configured.whatsapp?.href, 'https://wa.me/12025550147');
assert.equal(buildSupportContact({ email: 'help@example.test' }).phone, null, 'Do not mix sample phone details into a configured contact profile');
assert.equal(buildSupportContact({ email: 'help@example.test' }).hours, undefined, 'Do not invent support hours');
for (const email of ['javascript:alert(1)', 'help@example.test?subject=injected', 'help@example.test\r\nBcc:other@example.test']) assert.equal(buildSupportContact({ email }).isSample, true);
for (const phone of ['tel:12345678', '+1 <script>', '+12025550147\nextra']) assert.equal(buildSupportContact({ phone }).isSample, true);
assert.equal(buildSupportContact({ whatsapp: 'https://evil.example/' }).whatsapp, null);
assert.equal(customerSupportOptions.find(option => option.id === 'contact')?.href, '/help');
console.log('PASS centralized support contacts, fallback settings, safe email/phone/WhatsApp links and dedicated Help centre destination');
