import axios from 'axios';

// baseURL is empty because Vite's dev-server proxy (see vite.config.js) forwards
// /api requests to the backend — same pattern you'd use with an Nginx reverse
// proxy in production, so no CORS headaches either way.
const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // sends the httpOnly JWT cookie on every request
});

export default api;
