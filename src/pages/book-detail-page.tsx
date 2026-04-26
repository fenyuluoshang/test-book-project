import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getBookDetail, type BookDetail } from '../lib/supabase/books'
import {
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MenuIcon,
  StarIcon,
} from '../shared/icons'
import { ThemeToggle } from '../shared/theme'
import { useAuth } from '../shared/auth-context'
import {
  formatUpdateDate,
  getBookCategory,
  getBookRating,
  getBookTags,
  getBookViews,
} from '../shared/book-display'

export function BookDetailPage() {
  const { user } = useAuth()
  const { bookId } = useParams()
  const [book, setBook] = useState<BookDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [showAllChapters, setShowAllChapters] = useState(false)
  const [isDescending, setIsDescending] = useState(false)

  useEffect(() => {
    let isMounted = true

    const loadBook = async () => {
      if (!bookId) {
        setBook(null)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setErrorMessage(null)

      try {
        const result = await getBookDetail(bookId, user?.id)

        if (isMounted) {
          setBook(result)
        }
      } catch (error) {
        if (isMounted) {
          setBook(null)
          setErrorMessage(
            error instanceof Error ? error.message : '加载书籍详情失败。'
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadBook()

    return () => {
      isMounted = false
    }
  }, [bookId, user?.id])

  if (isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-4 md:py-6">
        <div className="mb-4 h-72 animate-pulse rounded-2xl bg-purple-50 dark:bg-gray-900 md:mb-6 md:h-80" />
        <div className="h-96 animate-pulse rounded-2xl bg-white dark:bg-gray-900" />
      </main>
    )
  }

  if (errorMessage) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-4 md:py-6">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
          {errorMessage}
        </div>
      </main>
    )
  }

  if (!book) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500 dark:text-gray-400">
        小说未找到
      </div>
    )
  }

  const category = getBookCategory(book)
  const rating = getBookRating(book)
  const views = getBookViews(book)
  const tags = getBookTags(book)
  const chapters = isDescending ? [...book.chapters].reverse() : book.chapters
  const displayedChapters = showAllChapters ? chapters : chapters.slice(0, 30)

  return (
    <div className="min-h-screen bg-gray-50 transition-colors dark:bg-gray-950">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white bg-opacity-90 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-900 dark:bg-opacity-90">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <Link
            to="/"
            className="rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <ChevronLeftIcon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </Link>
          <h1 className="line-clamp-1 flex-1 text-sm font-bold text-gray-900 dark:text-white md:text-base">
            {book.title}
          </h1>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-4 md:py-6">
        <div className="mb-4 rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-pink-50 p-4 shadow-lg dark:border-gray-700 dark:from-gray-900 dark:to-gray-800 md:mb-6 md:p-6">
          <div className="flex gap-4 md:gap-6">
            <div className="relative flex-shrink-0">
              {book.cover ? (
                <img
                  src={book.cover}
                  alt={book.title}
                  className="h-36 w-24 rounded-xl object-cover shadow-lg md:h-44 md:w-32"
                />
              ) : (
                <div
                  className={`h-36 w-24 rounded-xl bg-gradient-to-br shadow-lg md:h-44 md:w-32 ${book.coverPalette}`}
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="mb-2 line-clamp-2 text-xl font-bold text-gray-900 dark:text-white md:text-2xl">
                {book.title}
              </h2>
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-gray-400 md:gap-3 md:text-sm">
                <span className="font-medium">{book.authorName}</span>
                <span>·</span>
                <span className="rounded-full bg-white px-2 py-0.5 dark:bg-gray-700">
                  {category}
                </span>
                <span>·</span>
                <div className="flex items-center gap-1">
                  <StarIcon className="h-3 w-3 fill-yellow-400 text-yellow-400 md:h-4 md:w-4" />
                  <span className="font-semibold">{rating}</span>
                </div>
              </div>
              <p className="mb-3 line-clamp-3 text-xs leading-relaxed text-gray-700 dark:text-gray-300 md:text-sm md:line-clamp-none">
                {book.description}
              </p>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-purple-200 bg-white px-2 py-1 text-xs text-purple-600 dark:border-purple-800 dark:bg-gray-700 dark:text-purple-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="mb-4 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 md:text-sm">
                <span>{views} 阅读</span>
                <span>·</span>
                <span>{book.chapterCount} 章节</span>
                <span>·</span>
                <span>{formatUpdateDate(book.updatedAt)} 更新</span>
              </div>
              {book.latestReadChapterUuid ? (
                <p className="mb-4 text-xs text-purple-600 dark:text-purple-400 md:text-sm">
                  已同步阅读进度，可从上次章节继续阅读。
                </p>
              ) : user ? (
                <p className="mb-4 text-xs text-gray-500 dark:text-gray-400 md:text-sm">
                  开始阅读后会自动记录你的阅读进度。
                </p>
              ) : (
                <p className="mb-4 text-xs text-gray-500 dark:text-gray-400 md:text-sm">
                  登录后可跨设备同步阅读进度。
                </p>
              )}
              <div className="flex gap-2 md:gap-3">
                {book.chapters[0] ? (
                  <Link
                    to={`/reader/${book.bookUid}/${book.latestReadChapterUuid ?? book.chapters[0].uuid}`}
                    className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-center text-sm font-medium transition-all hover:shadow-lg md:flex-none md:px-6 md:py-2.5 md:text-base"
                  >
                    <div className="text-white">
                      {book.latestReadChapterUuid ? '继续阅读' : '开始阅读'}
                    </div>
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => setIsBookmarked((value) => !value)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all md:px-6 md:py-2.5 md:text-base ${
                    isBookmarked
                      ? 'border-2 border-purple-300 bg-purple-100 text-purple-700 dark:border-purple-700 dark:bg-purple-900 dark:text-purple-300'
                      : 'border-2 border-purple-300 bg-white text-purple-600 dark:border-purple-700 dark:bg-gray-800 dark:text-purple-400'
                  }`}
                >
                  <BookmarkIcon
                    className={`h-4 w-4 md:h-5 md:w-5 ${isBookmarked ? 'fill-current' : ''}`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-lg dark:border-gray-800 dark:bg-gray-900 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 dark:text-white md:text-lg">
              <MenuIcon className="h-5 w-5 text-purple-500" />
              章节目录
              <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                {book.chapterCount}章
              </span>
            </h3>
            <button
              type="button"
              onClick={() => setIsDescending((value) => !value)}
              className="text-xs text-purple-600 hover:underline dark:text-purple-400 md:text-sm"
            >
              {isDescending ? '正序' : '倒序'}
            </button>
          </div>
          <div className="space-y-1 md:space-y-2">
            {displayedChapters.map((chapter, index) => {
              const chapterOrder = isDescending
                ? book.chapterCount - index
                : index + 1

              return (
                <Link
                  key={chapter.uuid}
                  to={`/reader/${book.bookUid}/${chapter.uuid}`}
                  className="group flex items-center justify-between rounded-lg p-2 transition-colors hover:bg-purple-50 dark:hover:bg-gray-800 md:p-3"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">
                    <span className="w-8 flex-shrink-0 text-xs text-gray-400 dark:text-gray-600 md:w-10">
                      {String(chapterOrder).padStart(3, '0')}
                    </span>
                    <span className="line-clamp-1 text-xs text-gray-900 transition-colors group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400 md:text-sm">
                      {chapter.title}
                    </span>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-2 text-xs text-gray-500 dark:text-gray-400 md:gap-3">
                    <span className="hidden md:inline">
                      {new Date(chapter.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                    <ChevronRightIcon className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                </Link>
              )
            })}
          </div>
          {!showAllChapters && chapters.length > 30 ? (
            <button
              type="button"
              onClick={() => setShowAllChapters(true)}
              className="mt-4 w-full rounded-lg py-3 text-sm font-medium text-purple-600 transition-colors hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-gray-800"
            >
              查看全部 {chapters.length} 章
            </button>
          ) : null}
        </div>
      </main>
    </div>
  )
}
