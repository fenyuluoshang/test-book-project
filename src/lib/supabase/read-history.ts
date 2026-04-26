import { supabase } from './client'
import type { Tables, TablesInsert } from './database.types'

type ReadHistoryRow = Tables<'read_history'>

export type LatestReadHistory = {
  bookUid: string
  chapterUid: string
  createdAt: string
  lines: number | null
}

export async function getLatestReadHistoryByBooks(
  userId: string,
  bookUids: string[]
) {
  if (!userId || bookUids.length === 0) {
    return new Map<string, LatestReadHistory>()
  }

  const { data, error } = await supabase
    .from('read_history')
    .select('book_uid, chapter_uid, created_at, lines')
    .eq('user_id', userId)
    .in('book_uid', bookUids)
    .order('created_at', { ascending: false })

  if (error) {
    throw error
  }

  const latestByBook = new Map<string, LatestReadHistory>()

  for (const row of (data ?? []) as Pick<
    ReadHistoryRow,
    'book_uid' | 'chapter_uid' | 'created_at' | 'lines'
  >[]) {
    if (!row.book_uid || !row.chapter_uid || latestByBook.has(row.book_uid)) {
      continue
    }

    latestByBook.set(row.book_uid, {
      bookUid: row.book_uid,
      chapterUid: row.chapter_uid,
      createdAt: row.created_at,
      lines: row.lines,
    })
  }

  return latestByBook
}

export async function getLatestReadHistoryForBook(
  userId: string,
  bookUid: string
) {
  if (!userId || !bookUid) {
    return null
  }

  const { data, error } = await supabase
    .from('read_history')
    .select('book_uid, chapter_uid, created_at, lines')
    .eq('user_id', userId)
    .eq('book_uid', bookUid)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!data?.book_uid || !data.chapter_uid) {
    return null
  }

  return {
    bookUid: data.book_uid,
    chapterUid: data.chapter_uid,
    createdAt: data.created_at,
    lines: data.lines,
  } satisfies LatestReadHistory
}

export async function recordReadHistory(input: {
  userId: string
  bookUid: string
  chapterUid: string
  lines: number
}) {
  const payload: TablesInsert<'read_history'> = {
    user_id: input.userId,
    book_uid: input.bookUid,
    chapter_uid: input.chapterUid,
    lines: input.lines,
  }

  const { error } = await supabase.from('read_history').insert(payload)

  if (error) {
    throw error
  }
}
