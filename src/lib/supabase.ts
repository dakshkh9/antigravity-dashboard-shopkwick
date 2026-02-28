import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://fbvhvgnflslqnosjmomz.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZidmh2Z25mbHNscW5vc2ptb216Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNjk5NjIsImV4cCI6MjA4Nzg0NTk2Mn0.AVGod8B0fnbRUdp3xHjHQAsYtDl9s0y8X9xLkrM5Eow';

export const supabase = createClient(supabaseUrl, supabaseKey);
