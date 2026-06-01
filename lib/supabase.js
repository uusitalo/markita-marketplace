import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://eebsguimkdoywwqtfosm.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVlYnNndWlta2RveXd3cXRmb3NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1MjA5OTIsImV4cCI6MjA4OTA5Njk5Mn0.TyZmX4rguCiqapOUrk19BEFFOw2thTceXjU0p5onHhY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);
