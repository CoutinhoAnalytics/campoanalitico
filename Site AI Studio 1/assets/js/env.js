// assets/js/env.js
window.__ENV__ = window.__ENV__ || {};

// ✅ DEFINITIVO: configure aqui (Netlify não está injetando no HTML)
window.__ENV__.SUPABASE_URL = "https://hnxuzipofgbiqsryeawe.supabase.co";
window.__ENV__.SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhueHV6aXBvZmdiaXFzcnllYXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5OTE3NjMsImV4cCI6MjA4MzU2Nzc2M30.9vJlNpZQxMxnbnXlco2qKjz1dtc4_EifP9bHgvtaeyo";

console.log("[ENV] env.js carregado");
console.log("[ENV] SUPABASE_URL =", window.__ENV__.SUPABASE_URL);
console.log("[ENV] SUPABASE_ANON_KEY começa com =", (window.__ENV__.SUPABASE_ANON_KEY || "").slice(0, 10));
