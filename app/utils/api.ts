export function getApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  
  // In client or dev environment, we can target port 3001 directly or use relative proxy path
  if (import.meta.client && typeof window !== 'undefined') {
    // If backend is on port 3001 and frontend is on port 3000, target http://localhost:3001
    const host = window.location.hostname || 'localhost'
    return `http://${host}:3001${cleanPath}`
  }
  
  return `http://localhost:3001${cleanPath}`
}
