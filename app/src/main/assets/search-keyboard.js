(() => {
    'use strict';
    if (location.hostname !== 'lampa.mx') return;

    // Keep Lampa's text fields on the Android TV system input method.
    function restoreSystemKeyboard(attempt = 0) {
        const storage = window.Lampa?.Storage;
        if (!storage || typeof storage.get !== 'function' || typeof storage.set !== 'function') {
            if (attempt < 180) setTimeout(() => restoreSystemKeyboard(attempt + 1), 150);
            return;
        }

        const currentType = storage.get('keyboard_type', 'integrate');
        if (currentType !== 'integrate') {
            storage.set('keyboard_type', 'integrate');
        }

        const defaultLang = storage.get('keyboard_default_lang', storage.get('language', 'ru'));
        if (defaultLang) {
            storage.set('keyboard_default_lang', defaultLang);
        }

        const marker = 'lampa_lite_native_keyboard_v1';
        if (!storage.get(marker, false)) {
            storage.set(marker, true);
        }
    }

    restoreSystemKeyboard();
})();
