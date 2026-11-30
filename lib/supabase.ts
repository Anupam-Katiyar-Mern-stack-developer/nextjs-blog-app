import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Sirf server-side API routes aur Server Actions mein use karne ke liye
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);