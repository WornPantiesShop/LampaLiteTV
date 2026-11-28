import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../app/src/main/assets/home-navigation.js', import.meta.url), 'utf8');

function setup(stack, activeHost = 'lampa.mx', selectOpen = false) {
    let backwardCount = 0;
    let replacement = null;
    const activity = {
        all: () => stack,
        active: () => stack[stack.length - 1],
        backward() {
            backwardCount++;
            stack.pop();
        },
        replace(value, clear) {
            replacement = {value, clear};
            stack[stack.length - 1] = value;
        }
    };
    const window = {
        document: {body: {classList: {contains: name => name === 'selectbox--open' && selectOpen}}},
        Lampa: {
            Activity: activity,
            Storage: {field: () => 'iptv'},
            Lang: {translate: () => 'Главная'}
        }
    };
    vm.runInNewContext(source, {location: {hostname: activeHost}, window});
    return {window, backwardCount: () => backwardCount, replacement: () => replacement};
}

const nested = setup([{component: 'main'}, {component: 'full'}, {component: 'episode'}]);
assert.equal(nested.window.__lampaLiteHomeNavigation.handleBack(), false);
assert.equal(nested.backwardCount(), 2);
assert.equal(nested.window.Lampa.Activity.active().component, 'main');
assert.equal(nested.replacement(), null);

const mainPage = setup([{component: 'main'}]);
assert.equal(mainPage.window.__lampaLiteHomeNavigation.handleBack(), true);
assert.equal(mainPage.backwardCount(), 0);

const mainOverlay = setup([{component: 'main'}]);
mainOverlay.window.__lampaLitePreflight = {cancel: () => true};
assert.equal(mainOverlay.window.__lampaLiteHomeNavigation.handleBack(), false);

const nestedOverlay = setup([{component: 'main'}, {component: 'full'}]);
nestedOverlay.window.__lampaLiteMenu = {back: () => true};
assert.equal(nestedOverlay.window.__lampaLiteHomeNavigation.handleBack(), false);
assert.equal(nestedOverlay.window.Lampa.Activity.active().component, 'main');

const translationSelector = setup([{component: 'main'}, {component: 'torrent'}], 'lampa.mx', true);
assert.equal(translationSelector.window.__lampaLiteHomeNavigation.handleBack(), true);
assert.equal(translationSelector.backwardCount(), 0);
assert.equal(translationSelector.window.Lampa.Activity.active().component, 'torrent');

const translationList = setup([{component: 'main'}, {component: 'full'}, {component: 'online_mod'}]);
assert.equal(translationList.window.__lampaLiteHomeNavigation.handleBack(), false);
assert.equal(translationList.backwardCount(), 1);
assert.equal(translationList.window.Lampa.Activity.active().component, 'full');

const nonMainRoot = setup([{component: 'settings'}]);
assert.equal(nonMainRoot.window.__lampaLiteHomeNavigation.go(), true);
assert.equal(nonMainRoot.backwardCount(), 0);
assert.equal(nonMainRoot.replacement().clear, true);
assert.equal(nonMainRoot.replacement().value.component, 'main');
assert.equal(nonMainRoot.replacement().value.source, 'iptv');

const otherHost = setup([{component: 'main'}], 'example.com');
assert.equal(otherHost.window.__lampaLiteHomeNavigation, undefined);

console.log('PASS BACK closes selectors and returns from translation lists to the previous activity');
