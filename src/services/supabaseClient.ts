import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://supabase.santriq.cloud';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzgxMDYzODk5LCJleHAiOjI3MjcxNDM4OTl9.Uy50yUyIcgqdDC4ylmWOftu1JhiM743NrZgeOA8fhtE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

