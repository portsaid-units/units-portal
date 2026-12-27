if ('serviceWorker' in navigator && window.top === window.self) addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}));
