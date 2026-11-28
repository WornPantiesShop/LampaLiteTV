import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../app/src/main/assets/search-keyboard.js', import.meta.url), 'utf8');

function run(hostname, initial = {}) {
    const values = new Map(Object.entries(initial));
    const writes = [];
    const context = {
        location: {hostname},
        window: {
            Lampa: {
                Storage: {
                    get(key, fallback) { return values.has(key) ? values.get(key) : fallback; },
                    set(key, value) { values.set(key, value); writes.push([key, value]); }
                }
            }
        },
        document: {body: {classList: {remove() { throw new Error('system keyboard class must not be removed'); }}}},
        setTimeout
    };
    vm.runInNewContext(source, context);
    return {values, writes};
}

const result = run('lampa.mx', {
    keyboard_type: 'lampa',
    keyboard_default_lang: 'en',
    language: 'ru'
});
assert.equal(result.values.get('keyboard_type'), 'integrate');
assert.equal(result.values.get('keyboard_default_lang'), 'en');
assert(result.writes.some(([key, value]) => key === 'keyboard_type' && value === 'integrate'));

const otherHost = run('example.com', {keyboard_type: 'lampa'});
assert.equal(otherHost.values.get('keyboard_type'), 'lampa');

console.log('PASS Lampa uses the Android system keyboard and retains its language preference');
