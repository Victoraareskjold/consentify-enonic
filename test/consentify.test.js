// Runs the shared processor outside XP: node --test test/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load(siteConfig) {
    const code = fs.readFileSync(path.join(__dirname, '../shared/lib/consentify.js'), 'utf8');
    const exports = {};
    const require = (id) => {
        assert.strictEqual(id, '/lib/xp/portal');
        return { getSiteConfig: () => siteConfig };
    };
    vm.runInNewContext(code, { exports, require });
    return exports;
}

const TAG = '<script async src="https://www.consentify.app/api/gateway?token=abc123"></script>';
const live = () => ({ mode: 'live' });

test('puts the tag first in headBegin', () => {
    const res = load({ publicToken: 'abc123' }).process(live(), { pageContributions: { headBegin: ['<meta>'] } });
    assert.deepStrictEqual(Array.from(res.pageContributions.headBegin), [TAG, '<meta>']);
});

test('accepts a single string and a missing pageContributions', () => {
    const lib = load({ publicToken: ' abc123 ' });
    assert.deepStrictEqual(Array.from(lib.process(live(), { pageContributions: { headBegin: '<meta>' } }).pageContributions.headBegin), [TAG, '<meta>']);
    assert.deepStrictEqual(Array.from(lib.process(live(), {}).pageContributions.headBegin), [TAG]);
});

test('does not add the tag twice', () => {
    const lib = load({ publicToken: 'abc123' });
    const res = lib.process(live(), lib.process(live(), {}));
    assert.strictEqual(res.pageContributions.headBegin.length, 1);
});

test('adds nothing inside Content Studio', () => {
    for (const mode of ['preview', 'edit', 'inline', 'admin']) {
        const res = load({ publicToken: 'abc123' }).process({ mode }, { pageContributions: {} });
        assert.strictEqual(res.pageContributions.headBegin, undefined);
    }
});

test('adds nothing without a token', () => {
    for (const config of [null, {}, { publicToken: '' }, { publicToken: '   ' }, { publicToken: 42 }]) {
        const res = load(config).process(live(), { pageContributions: {} });
        assert.strictEqual(res.pageContributions.headBegin, undefined);
    }
});

test('escapes the token', () => {
    const tag = load({}).scriptTag('a"><b&c d');
    assert.strictEqual(tag, '<script async src="https://www.consentify.app/api/gateway?token=a%22%3E%3Cb%26c%20d"></script>');
});
