import axios from 'axios';

// Same shape as the portal's src/services/api.ts: one axios instance with baseURL /api.
// In the portal this file already exists and also adds the login token - so module code must
// ONLY import `api` from here and never create its own axios instance.
const api = axios.create({ baseURL: `${window.location.origin}/api` });

export default api;
