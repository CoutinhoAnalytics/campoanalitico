// assets/js/supabaseClient.js
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const supabaseUrl = "https://hnxuzipofgbiqsryeawe.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhueHV6aXBvZmdiaXFzcnllYXdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5OTE3NjMsImV4cCI6MjA4MzU2Nzc2M30.9vJlNpZQxMxnbnXlco2qKjz1dtc4_EifP9bHgvtaeyo";

let supabase = createClient(supabaseUrl, supabaseAnonKey);

const isSupabaseReady = () => !!supabase;

// Attach to window for legacy scripts
if (typeof window !== "undefined") {
    window.supabase = supabase;
}

export { supabase, isSupabaseReady };
