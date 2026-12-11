import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://qkoihcebuvzaeaqsewzg.supabase.co";
const SUPABASE_KEY = "sb_publishable_3134I7igA2xA7Vn00xN80g_xL5M4KiR";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);