import type { Tables } from './database.types'
import { supabase } from './client'
import { getBookImageUrl } from './bucket'
import { getLatestReadHistoryByBooks, getLatestReadHistoryForBook } from './read-history'

export const PAGE_SIZE = 20

const coverPalettes = [
  'from-slate-900 via-emerald-900 to-amber-600',
  'from-sky-950 via-cyan-800 to-emerald-400',
  'from-rose-300 via-orange-200 to-stone-100',
  'from-stone-800 via-amber-800 to-orange-500',
  'from-zinc-900 via-slate-700 to-yellow-500',
  'from-indigo-500 via-sky-300 to-amber-100',
]

type BookRow = Tables<'books'>
type ChapterRow = Tables<'book_chapters'>
type AuthorRow = Tables<'book_author'>
type ChapterSummaryRow = Pick<
  ChapterRow,
  'id' | 'uuid' | 'book_uid' | 'chapter_no' | 'title' | 'created_at'
>

export type BookListItem = {
  id: number
  bookUid: string
  title: string
  description: string
  cover: string | null
  coverPalette: string
  authorName: string
  chapterCount: number
  firstChapterUuid: string | null
  latestReadChapterUuid: string | null
  latestReadAt: string | null
  updatedAt: string
}

export type BookDetail = BookListItem & {
  chapters: ReaderChapter[]
}

export type ReaderChapter = {
  id: number
  uuid: string
  chapterNo: string
  title: string
  content: string
  createdAt: string
}

export type ReaderPayload = {
  book: Pick<BookDetail, 'bookUid' | 'title' | 'authorName'>
  chapters: ReaderChapter[]
  currentChapter: ReaderChapter
  currentIndex: number
}

export type PaginatedBooks = {
  books: BookListItem[]
  totalBooks: number
  totalPages: number
}

function buildCoverPalette(seed: string) {
  let hash = 0

  for (const char of seed) {
    hash = (hash << 5) - hash + char.charCodeAt(0)
    hash |= 0
  }

  return coverPalettes[Math.abs(hash) % coverPalettes.length]
}

function sortChapters<T extends Pick<ChapterRow, 'id' | 'chapter_no'>>(
  chapters: T[]
) {
  return [...chapters].sort((left, right) => {
    const leftNo = Number(left.chapter_no ?? '')
    const rightNo = Number(right.chapter_no ?? '')

    if (!Number.isNaN(leftNo) && !Number.isNaN(rightNo) && leftNo !== rightNo) {
      return leftNo - rightNo
    }

    if ((left.chapter_no ?? '') !== (right.chapter_no ?? '')) {
      return (left.chapter_no ?? '').localeCompare(right.chapter_no ?? '')
    }

    return left.id - right.id
  })
}

function mapAuthorName(book: BookRow, authors: Map<string, AuthorRow>) {
  if (!book.author) {
    return '佚名'
  }

  return authors.get(book.author)?.name ?? '佚名'
}

function mapReaderChapter(chapter: ChapterRow): ReaderChapter | null {
  if (!chapter.uuid) {
    return null
  }

  return {
    id: chapter.id,
    uuid: chapter.uuid,
    chapterNo: chapter.chapter_no ?? String(chapter.id),
    title: chapter.title ?? `第 ${chapter.chapter_no ?? chapter.id} 章`,
    content: chapter.content ?? '',
    createdAt: chapter.created_at,
  }
}

async function fetchAuthors(authorIds: string[]) {
  if (authorIds.length === 0) {
    return new Map<string, AuthorRow>()
  }

  const { data, error } = await supabase
    .from('book_author')
    .select('*')
    .in('uuid', authorIds)

  if (error) {
    throw error
  }

  return new Map(
    (data ?? [])
      .filter((author) => !!author.uuid)
      .map((author) => [author.uuid!, author])
  )
}

async function fetchChapterSummariesForBooks(bookUids: string[]) {
  if (bookUids.length === 0) {
    return new Map<string, ChapterSummaryRow[]>()
  }

  const { data, error } = await supabase
    .from('book_chapters')
    .select('id, uuid, book_uid, chapter_no, title, created_at')
    .in('book_uid', bookUids)

  if (error) {
    throw error
  }

  const grouped = new Map<string, ChapterSummaryRow[]>()

  for (const chapter of data ?? []) {
    const existing = grouped.get(chapter.book_uid) ?? []
    existing.push(chapter)
    grouped.set(chapter.book_uid, existing)
  }

  return grouped
}

async function fetchChaptersForBooks(bookUids: string[]) {
  if (bookUids.length === 0) {
    return new Map<string, ChapterRow[]>()
  }

  const { data, error } = await supabase
    .from('book_chapters')
    .select('*')
    .in('book_uid', bookUids)

  if (error) {
    throw error
  }

  const grouped = new Map<string, ChapterRow[]>()

  for (const chapter of data ?? []) {
    const existing = grouped.get(chapter.book_uid) ?? []
    existing.push(chapter)
    grouped.set(chapter.book_uid, existing)
  }

  return grouped
}

function mapBookListItem<T extends ChapterSummaryRow>(
  book: BookRow,
  authors: Map<string, AuthorRow>,
  chaptersByBook: Map<string, T[]>,
  latestReadByBook: Map<
    string,
    { chapterUid: string; createdAt: string; lines: number | null }
  > = new Map()
) {
  const chapters = sortChapters(chaptersByBook.get(book.book_uid) ?? [])
  const firstChapterUuid = chapters.find((chapter) => !!chapter.uuid)?.uuid ?? null
  const latestRead = latestReadByBook.get(book.book_uid)

  return {
    id: book.id,
    bookUid: book.book_uid,
    title: book.title ?? '未命名作品',
    description: book.description ?? '这本书还没有补充简介。',
    cover: book.cover ? getBookImageUrl(book.cover) : null,
    coverPalette: buildCoverPalette(book.book_uid),
    authorName: mapAuthorName(book, authors),
    chapterCount: chapters.length,
    firstChapterUuid,
    latestReadChapterUuid: latestRead?.chapterUid ?? null,
    latestReadAt: latestRead?.createdAt ?? null,
    updatedAt: book.update_at ?? book.created_at,
  }
}

export async function getPaginatedBooks(
  page: number,
  userId?: string
): Promise<PaginatedBooks> {
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const { data, count, error } = await supabase
    .from('books')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) {
    throw error
  }

  const books = data ?? []
  const authorIds = [
    ...new Set(books.map((book) => book.author).filter(Boolean)),
  ] as string[]
  const bookUids = books.map((book) => book.book_uid)

  const [authors, chaptersByBook, latestReadByBook] = await Promise.all([
    fetchAuthors(authorIds),
    fetchChapterSummariesForBooks(bookUids),
    userId ? getLatestReadHistoryByBooks(userId, bookUids) : Promise.resolve(new Map()),
  ])

  return {
    books: books.map((book) =>
      mapBookListItem(book, authors, chaptersByBook, latestReadByBook)
    ),
    totalBooks: count ?? 0,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE)),
  }
}

export async function getBookDetail(
  bookUid: string,
  userId?: string
): Promise<BookDetail | null> {
  const { data: book, error } = await supabase
    .from('books')
    .select('*')
    .eq('book_uid', bookUid)
    .maybeSingle()

  if (error) {
    throw error
  }

  if (!book) {
    return null
  }

  const [authors, chaptersByBook, latestRead] = await Promise.all([
    fetchAuthors(book.author ? [book.author] : []),
    fetchChaptersForBooks([book.book_uid]),
    userId
      ? getLatestReadHistoryForBook(userId, book.book_uid)
      : Promise.resolve(null),
  ])

  const chapters = sortChapters(chaptersByBook.get(book.book_uid) ?? [])
    .map(mapReaderChapter)
    .filter((chapter): chapter is ReaderChapter => chapter !== null)

  return {
    ...mapBookListItem(
      book,
      authors,
      chaptersByBook,
      latestRead
        ? new Map([
            [
              book.book_uid,
              {
                chapterUid: latestRead.chapterUid,
                createdAt: latestRead.createdAt,
                lines: latestRead.lines,
              },
            ],
          ])
        : new Map()
    ),
    chapters,
  }
}

export async function getReaderPayload(
  bookUid: string,
  chapterUuid: string
): Promise<ReaderPayload | null> {
  const detail = await getBookDetail(bookUid)

  if (!detail) {
    return null
  }

  const currentIndex = detail.chapters.findIndex(
    (chapter) => chapter.uuid === chapterUuid
  )
  const safeIndex = currentIndex >= 0 ? currentIndex : 0
  const currentChapter = detail.chapters[safeIndex]

  if (!currentChapter) {
    return null
  }

  return {
    book: {
      bookUid: detail.bookUid,
      title: detail.title,
      authorName: detail.authorName,
    },
    chapters: detail.chapters,
    currentChapter,
    currentIndex: safeIndex,
  }
}
