(() => {
    'use strict';
    if (location.hostname !== 'lampa.mx' || window.__lampaLiteExitHandler) return;

    let exitRequested = false;
    window.__lampaLiteExitHandler = true;

    function isExitSelected(item) {
        if (!document.body?.classList.contains('selectbox--open')) return false;
        const title = document.querySelector('.selectbox__title')?.textContent.trim();
        const selected = item
            ? item.querySelector('.selectbox-item__title')?.textContent.trim()
            : document.querySelector('.selectbox-item.focus .selectbox-item__title')?.textContent.trim();
        return title === 'Выход' && selected === 'Да, выйти';
    }

    function closeApp(event, item) {
        const bridge = window.LampaLiteNative;
        if (exitRequested || !isExitSelected(item) || typeof bridge?.exitApp !== 'function') return;
        exitRequested = true;
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        bridge.exitApp();
    }

    window.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.keyCode === 13 || event.keyCode === 23) closeApp(event);
    }, true);

    window.addEventListener('click', event => {
        const item = event.target?.closest?.('.selectbox-item');
        if (item) closeApp(event, item);
    }, true);
})();
