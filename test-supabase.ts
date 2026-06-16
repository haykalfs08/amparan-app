import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const url = process.env.VITE_SUPABASE_URL || '';
const key = process.env.VITE_SUPABASE_ANON_KEY || '';
console.log('URL:', url, 'KEY length:', key ? key.length : 0);

const supabase = createClient(url, key);

async function test() {
  const { data, error } = await supabase.from('transactions').select('*').limit(1);
  if (error) console.error('Fetch error:', error);
  else console.log('Fetch success, data length:', data.length);
  
  const { data: insertData, error: insertError } = await supabase.from('transactions').insert({
    type: 'IN',
    amount: 10000,
    category: 'Kas Umum',
    description: 'Test API',
    date: '2026-06-14'
  });
  if (insertError) console.error('Insert error:', insertError);
  else console.log('Insert success!');
}

test();
