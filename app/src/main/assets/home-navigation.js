(() => {
    'use strict';
    if (location.hostname !== 'lampa.mx' || window.__lampaLiteHomeNavigation) return;

    function go() {
        const lampa = window.Lampa;
        const activity = lampa?.Activity;
        if (!activity || typeof activity.all !== 'function'
                || typeof activity.active !== 'function' || typeof activity.backward !== 'function') return false;

        let current = activity.active();
        if (!current || !activity.all().length) return false;

        while (current.component !== 'main' && activity.all().length > 1) {
            activity.backward();
            current = activity.active();
            if (!current) return false;
        }

        if (current.component !== 'main') {
            const source = String(lampa.Storage?.field?.('source') || 'tmdb');
            const title = (lampa.Lang?.translate?.('title_main') || 'Главная') + ' - ' + source.toUpperCase();
            activity.replace({url: '', title, component: 'main', source, page: 1}, true);
        }
        return true;
    }

    window.__lampaLiteHomeNavigation = {
        go,
        handleBack() {
            const lampa = window.Lampa;
            const activity = lampa?.Activity;
            if (!activity || typeof activity.all !== 'function'
                    || typeof activity.active !== 'function' || typeof activity.backward !== 'function') return null;

            const overlayHandled = Boolean(window.__lampaLitePreflight?.cancel()
                || window.__lampaLiteMenu?.back()
                || window.__lampaLiteSearchKeyboard?.back());
            const current = activity.active();
            if (!current) return null;
            if (!overlayHandled && window.document?.body?.classList.contains('selectbox--open')) return true;
            if (current.component === 'online_mod' && activity.all().length > 1) {
                activity.backward();
                return false;
            }
            if (current.component === 'main') return !overlayHandled;
            return go() ? false : null;
        }
    };
})();
