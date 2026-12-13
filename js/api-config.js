(function configureApiUrls() {
    const hostname = window.location.hostname.toLowerCase();
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' ||
        hostname === '::1' || hostname === '[::1]';
    const defaultApiOrigin = isLocalhost
        ? 'http://localhost:3000'
        : 'https://backend-c1r9.onrender.com';
    const apiOrigin = (window.BACKEND_API_ORIGIN || defaultApiOrigin).replace(/\/+$/, '');

    window.API_BASE_URL = window.API_BASE_URL || `${apiOrigin}/api`;
    window.BACKEND_PUBLIC_URL = window.BACKEND_PUBLIC_URL ||
        window.API_BASE_URL.replace(/\/api\/?$/, '');
})();
