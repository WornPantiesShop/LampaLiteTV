import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../app/src/main/assets/exit-handler.js', import.meta.url), 'utf8');
const activitySource = readFileSync(new URL('../app/src/main/java/com/example/lampalitetv/MainActivity.java', import.meta.url), 'utf8');
const manifestSource = readFileSync(new URL('../app/src/main/AndroidManifest.xml', import.meta.url), 'utf8');

assert.match(manifestSource, /android:launchMode="singleTask"/);
assert.match(activitySource, /private void closeTask\(\)\s*\{\s*backHandler\.removeCallbacks\(backLongPress\);\s*finishAndRemoveTask\(\);\s*\}/);
assert.match(activitySource, /\.setPositiveButton\("Да", \(dialog, which\) -> closeTask\(\)\)/);
assert.match(activitySource, /public void exitApp\(\)\s*\{[\s\S]*?closeTask\(\);/);
assert.match(activitySource, /if \(videoView != null\) showVideoExitConfirmation\(\)/);
assert.match(activitySource, /\.setTitle\("Выйти из просмотра\?"\)[\s\S]*?\.setPositiveButton\("Да", \(dialog, which\) -> exitVideo\(\)\)[\s\S]*?\.setNegativeButton\("Нет", \(dialog, which\) -> dialog\.dismiss\(\)\)/);
assert.match(activitySource, /webView\.evaluateJavascript\(HOME_BACK_SCRIPT, handled -> \{/);
assert.match(activitySource, /else if \(!"false"\.equals\(handled\)\) navigateHome\(\);/);

function setup({title = 'Выход', selected = 'Да, выйти', open = true} = {}) {
    const listeners = new Map();
    let exitCount = 0;
    const document = {
        body: {classList: {contains: name => name === 'selectbox--open' && open}},
        querySelector(selector) {
            if (selector === '.selectbox__title') return {textContent: title};
            if (selector === '.selectbox-item.focus .selectbox-item__title') return {textContent: selected};
            return null;
        }
    };
    const window = {
        LampaLiteNative: {exitApp: () => exitCount++},
        addEventListener(type, listener) {
            listeners.set(type, listener);
        }
    };
    vm.runInNewContext(source, {location: {hostname: 'lampa.mx'}, window, document});
    return {listeners, exitCount: () => exitCount};
}

function keyEvent(key = 'Enter') {
    return {
        key,
        keyCode: key === 'Enter' ? 13 : 39,
        prevented: false,
        stopped: false,
        preventDefault() { this.prevented = true; },
        stopPropagation() { this.stopped = true; },
        stopImmediatePropagation() { this.stopped = true; }
    };
}

const yes = setup();
const yesEvent = keyEvent();
yes.listeners.get('keydown')(yesEvent);
assert.equal(yes.exitCount(), 1);
assert.equal(yesEvent.prevented, true);
assert.equal(yesEvent.stopped, true);

const clicked = setup();
const clickEvent = keyEvent();
clickEvent.target = {closest: () => ({querySelector: () => ({textContent: 'Да, выйти'})})};
clicked.listeners.get('click')(clickEvent);
assert.equal(clicked.exitCount(), 1);

for (const state of [
    {selected: 'Отменить'},
    {title: 'Настройки'},
    {open: false}
]) {
    const other = setup(state);
    const event = keyEvent();
    other.listeners.get('keydown')(event);
    assert.equal(other.exitCount(), 0);
    assert.equal(event.prevented, false);
}

console.log('PASS Lampa exit action closes the host only for the selected "Да, выйти" item');
