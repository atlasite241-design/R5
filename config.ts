let apiUrl = import.meta.env.VITE_API_URL;

// Ensure apiUrl is a string and handle common pitfalls
if (typeof apiUrl !== 'string' || apiUrl === 'undefined' || apiUrl === 'null' || apiUrl === '/') {
    apiUrl = '';
}

// Trim whitespace
apiUrl = apiUrl.trim();

// Prevent using database URLs as API URLs
// We check for common DB protocols and also for the presence of credentials (@) in non-http URLs
const isDbUrl = /^(postgresql|postgres|mongodb|mysql|redis):\/\//i.test(apiUrl) || 
               (apiUrl.includes('@') && !apiUrl.startsWith('http'));

if (isDbUrl) {
    console.warn('VITE_API_URL appears to be a database connection string or contains credentials. Ignoring it.');
    apiUrl = '';
}

// Ensure it doesn't end with a slash if it's not empty
if (apiUrl && apiUrl.endsWith('/')) {
    apiUrl = apiUrl.slice(0, -1);
}

// Prevent using localhost if we are not running on localhost
if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1' && 
    (apiUrl.includes('localhost') || apiUrl.includes('127.0.0.1') || apiUrl.includes('0.0.0.0'))) {
    apiUrl = '';
}

// In AI Studio preview environment, always use relative paths to avoid Mixed Content or CORS issues
if (typeof window !== 'undefined' && window.location.hostname.endsWith('.run.app')) {
    apiUrl = '';
}

export const API_BASE_URL = apiUrl;

/**
 * Helper to construct a safe API URL
 * Handles relative paths, absolute URLs, and prevents database URL leakage
 */
export const getApiUrl = (path: string): string => {
    const isInvalidBase = typeof API_BASE_URL === 'string' && /^(postgresql|postgres|mongodb|mysql|redis):\/\//i.test(API_BASE_URL);
    const cleanApiBase = (API_BASE_URL && !isInvalidBase) ? API_BASE_URL.replace(/\/+$/, '') : '';
    
    // Ensure path starts with a slash
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    
    // If cleanApiBase is an absolute URL (starts with http), use it
    if (cleanApiBase.startsWith('http')) {
        return `${cleanApiBase}${normalizedPath}`;
    }
    
    // Otherwise, return a relative path
    // Combine cleanApiBase + normalizedPath and ensure no double slashes
    const fullPath = `${cleanApiBase}${normalizedPath}`.replace(/\/+/g, '/');
    
    // Ensure it starts with /
    return fullPath.startsWith('/') ? fullPath : `/${fullPath}`;
};

// Debug info for troubleshooting connection issues
if (typeof window !== 'undefined') {
    (window as any).API_DEBUG = {
        API_BASE_URL,
        origin: window.location.origin,
        fullUrl: `${API_BASE_URL}/api/auth/login`,
        env: import.meta.env.MODE
    };
    console.log('ONT Finder Pro - API Configuration:', (window as any).API_DEBUG);
}
