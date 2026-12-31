export const env = {
  VITE_REALTIME_TRANSPORT: "socket.io" as "socket.io" | "websocket",
  VITE_API_URL: "http://localhost:3001/api",
  VITE_SUPABASE_URL: "http://localhost:54321",
  VITE_SUPABASE_PUBLISHABLE_KEY: "test-publishable-key",
  VITE_GOOGLE_MAPS_API_KEY: "test-maps-key",
  VITE_SERVER_HEALTH_URL: "http://localhost:5678/webhook/server-health",
}
