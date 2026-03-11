import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gnjicytqphvilyzuiczi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImduamljeXRxcGh2aWx5enVpY3ppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzODc5OTcsImV4cCI6MjA4MDk2Mzk5N30.B45V_N_b6OHWn7YBJ-fyDB4_9awgHdNk6CoNyC2ax2Y';

export const supabase = createClient(supabaseUrl, supabaseKey);
