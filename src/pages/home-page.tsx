import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  getPaginatedBooks,
  PAGE_SIZE,
  type BookListItem,
} from '../lib/supabase/books'
import {
  ClockIcon,
  SearchIcon,
  StarIcon,
  TrendingUpIcon,
  UserIcon,
} from '../shared/icons'
import { SiteLogoMark } from '../shared/site-logo'
import { ThemeToggle } from '../shared/theme'
import { useAuth } from '../shared/auth-context'
import {
  getBookCategory,
  getBookRating,
  getBookTags,
  getBookViews,
} from '../shared/book-display'

export function HomePage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const currentPage = Math.max(Number(searchParams.get('page') ?? '1') || 1, 1)
  const [books, setBooks] = useState<BookListItem[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [totalBooks, setTotalBooks] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('全部')

  useEffect(() => {
    let isMounted = true

    const loadBooks = async () => {
      setIsLoading(true)
      setErrorMessage(null)

      try {
        const result = await getPaginatedBooks(currentPage, user?.id)

        if (!isMounted) {
          return
        }

        setBooks(result.books)
        setTotalPages(result.totalPages)
        setTotalBooks(result.totalBooks)
      } catch (error) {
        if (!isMounted) {
          return
        }

        setBooks([])
        setTotalPages(1)
        setTotalBooks(0)
        setErrorMessage(
          error instanceof Error ? error.message : '加载书库失败，请稍后再试。'
        )
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadBooks()

    return () => {
      isMounted = false
    }
  }, [currentPage, user?.id])

  const categories = useMemo(() => {
    const values = books.map((book) => getBookCategory(book))
    return ['全部', ...new Set(values)].slice(0, 5)
  }, [books])

  const filteredBooks = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()

    return books.filter((book) => {
      const matchesCategory =
        activeCategory === '全部' || getBookCategory(book) === activeCategory
      const matchesSearch =
        keyword.length === 0 ||
        `${book.title} ${book.authorName} ${book.description}`
          .toLowerCase()
          .includes(keyword)

      return matchesCategory && matchesSearch
    })
  }, [activeCategory, books, searchQuery])

  const featuredBooks = filteredBooks.slice(0, 6)

  const changePage = (page: number) => {
    setSearchParams(page === 1 ? {} : { page: String(page) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 transition-colors dark:bg-gray-950 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white bg-opacity-90 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-900 dark:bg-opacity-90">
        <div className="mx-auto max-w-7xl px-4 py-3 md:py-4">
          <div className="mb-3 flex items-center justify-between md:mb-4">
            <div className="flex items-center gap-2">
              <SiteLogoMark className="h-10 w-10 shrink-0 md:h-11 md:w-11" />
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white md:text-xl">
                  阅界
                </h1>
                <p className="hidden text-xs text-gray-500 dark:text-gray-400 md:block">
                  发现好故事
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                to="/login?redirect=/"
                className="hidden rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800 md:block"
                aria-label={user ? '查看账号信息' : '前往登录页'}
              >
                {user?.email ? (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-[11px] font-semibold text-white">
                    {user.email[0]?.toUpperCase() ?? 'U'}
                  </span>
                ) : (
                  <UserIcon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                )}
              </Link>
            </div>
          </div>
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜索小说、作者..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full rounded-full border-0 bg-gray-100 py-2 pl-9 pr-4 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4 md:py-6">
        <section className="mb-6 md:mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white md:text-xl">
              <TrendingUpIcon className="h-5 w-5 text-purple-500" />
              热门推荐
            </h2>
            <button
              type="button"
              onClick={() =>
                changePage(currentPage < totalPages ? currentPage + 1 : 1)
              }
              className="text-sm text-purple-600 hover:underline dark:text-purple-400"
            >
              更多 →
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-6">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="aspect-[2/3] animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-6">
              {featuredBooks.map((book) => (
                <Link
                  key={book.bookUid}
                  to={`/books/${book.bookUid}`}
                  className="group"
                >
                  <div className="relative mb-2 aspect-[2/3] overflow-hidden rounded-lg bg-gray-200 shadow-md dark:bg-gray-800">
                    {book.cover ? (
                      <img
                        src={book.cover}
                        alt={book.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <div
                        className={`h-full w-full bg-gradient-to-br ${book.coverPalette}`}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    <div className="absolute right-1 top-1 rounded bg-purple-600 px-1.5 py-0.5 text-[10px] text-white md:text-xs">
                      热
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-2 text-white opacity-0 transition-opacity group-hover:opacity-100">
                      <div className="flex items-center gap-1 text-xs">
                        <StarIcon className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{getBookRating(book)}</span>
                      </div>
                      {book.latestReadChapterUuid ? (
                        <div className="mt-1 text-[10px] text-white/85">
                          继续阅读
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <h3 className="line-clamp-1 text-xs font-semibold text-gray-900 transition-colors group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400 md:text-sm">
                    {book.title}
                  </h3>
                  <p className="line-clamp-1 text-[10px] text-gray-500 dark:text-gray-400 md:text-xs">
                    {book.authorName}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mb-6 md:mb-8">
          <div className="scrollbar-hide mb-4 flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => {
              const isActive = activeCategory === category

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400'
                      : 'bg-gray-100 text-gray-700 hover:bg-purple-100 hover:text-purple-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-purple-900 dark:hover:text-purple-400'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </section>

        <section id="updates">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white md:text-xl">
              <ClockIcon className="h-5 w-5 text-purple-500" />
              最近更新
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              共 {totalBooks} 本，当前第 {currentPage}/{totalPages} 页
            </p>
          </div>

          {errorMessage ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
              {errorMessage}
            </div>
          ) : null}

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse rounded-xl bg-white dark:bg-gray-900"
                />
              ))}
            </div>
          ) : filteredBooks.length > 0 ? (
            <div className="space-y-3">
              {filteredBooks.map((book) => (
                <Link
                  key={book.bookUid}
                  to={`/books/${book.bookUid}`}
                  className="flex gap-3 rounded-xl border border-gray-100 bg-white p-3 transition-all hover:shadow-lg dark:border-gray-800 dark:bg-gray-900 dark:hover:shadow-purple-500/10 md:gap-4 md:p-4"
                >
                  {book.cover ? (
                    <img
                      src={book.cover}
                      alt={book.title}
                      className="h-24 w-16 flex-shrink-0 rounded-lg object-cover shadow-sm md:h-28 md:w-20"
                    />
                  ) : (
                    <div
                      className={`h-24 w-16 flex-shrink-0 rounded-lg bg-gradient-to-br shadow-sm md:h-28 md:w-20 ${book.coverPalette}`}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="mb-1 line-clamp-1 text-sm font-bold text-gray-900 dark:text-white md:text-base">
                      {book.title}
                    </h3>
                    <p className="mb-2 text-xs text-gray-600 dark:text-gray-400 md:text-sm">
                      {book.authorName} · {getBookCategory(book)}
                    </p>
                    <p className="mb-2 line-clamp-2 text-xs text-gray-500 dark:text-gray-500 md:text-sm">
                      {book.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {getBookTags(book).map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-purple-50 px-2 py-0.5 text-[10px] text-purple-600 dark:bg-purple-950 dark:text-purple-400 md:text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <StarIcon className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{getBookRating(book)}</span>
                      </div>
                      <span>·</span>
                      <span>{getBookViews(book)}</span>
                      <span>·</span>
                      <span>{book.chapterCount}章</span>
                    </div>
                    {book.latestReadChapterUuid ? (
                      <div className="mt-3">
                        <Link
                          to={`/reader/${book.bookUid}/${book.latestReadChapterUuid}`}
                          className="inline-flex rounded-full bg-purple-100 px-3 py-1 text-[11px] font-medium text-purple-700 transition-colors hover:bg-purple-200 dark:bg-purple-900/70 dark:text-purple-300 dark:hover:bg-purple-900"
                          onClick={(event) => event.stopPropagation()}
                        >
                          继续阅读
                        </Link>
                      </div>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
              当前页没有匹配的作品，试试换个分类或搜索词。
            </div>
          )}

          <div className="mt-6 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => changePage(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-700 transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 md:text-sm"
            >
              上一页
            </button>
            <div className="rounded-lg bg-purple-100 px-3 py-2 text-xs font-medium text-purple-700 dark:bg-purple-900 dark:text-purple-300 md:text-sm">
              {currentPage} / {totalPages}
            </div>
            <button
              type="button"
              onClick={() => changePage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-2 text-xs font-medium text-white transition-all disabled:cursor-not-allowed disabled:opacity-50 hover:shadow-lg md:text-sm"
            >
              下一页
            </button>
          </div>

          <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
            当前分页大小 {PAGE_SIZE} 本
          </p>
        </section>
      </main>
    </div>
  )
}
