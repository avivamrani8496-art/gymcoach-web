import { dotnet } from './_framework/dotnet.js';

// The splash stays until Avalonia adds its canvas.
const out = document.getElementById('out');
new MutationObserver((_, observer) => {
    if (out.querySelector('canvas')) {
        document.querySelector('.splash')?.remove();
        observer.disconnect();
    }
}).observe(out, { childList: true, subtree: true });

// .NET loads only the ICU data slice for the starting culture; the default (the browser's language, often English)
// has no Hebrew dates. Starting in Hebrew picks the slice with both; the app then sets the user's language itself.
const runtime = await dotnet
    .withApplicationArgumentsFromQuery()
    .withApplicationCulture('he-IL')
    .create();

// Used by BrowserStorage.cs. Local storage can be missing or blocked (private mode, sandboxed frames):
// the app then still runs, it just doesn't keep data between visits.
runtime.setModuleImports('storage', {
    getItem: key => {
        try {
            return globalThis.localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    setItem: (key, value) => {
        try {
            globalThis.localStorage.setItem(key, value);
        } catch {
            // Not saved.
        }
    },
});

await runtime.runMain();
