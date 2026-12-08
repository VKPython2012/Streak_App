import { supabase } from './supabaseClient';

const PAGE_SIZE = 1000;

export async function fetchDoneLogs() {
  const allRows = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('habit_logs')
      .select('habit_id, log_date')
      .eq('is_done', true)
      .order('log_date', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      return { data: null, error };
    }

    allRows.push(...data);

    if (data.length < PAGE_SIZE) {
      break;
    }

    from += PAGE_SIZE;
  }

  return { data: allRows, error: null };
}
