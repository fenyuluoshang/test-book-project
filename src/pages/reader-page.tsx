import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getReaderPayload, type ReaderPayload } from '../lib/supabase/books'
import { ChevronLeftIcon, ChevronRightIcon, MenuIcon } from '../shared/icons'
import { ThemeToggle } from '../shared/theme'

export function ReaderPage() {
  const { bookId, chapterId } = useParams()
  const [payload, setPayload] = useState<ReaderPayload | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [fontSize, setFontSize] = useState(16)

  useEffect(() => {
    let isMounted = true

    const loadReader = async () => {
      if (!bookId || !chapterId) {
        setPayload(null)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setErrorMessage(null)

      try {
        const result = await getReaderPayload(bookId, chapterId)

        if (isMounted) {
          setPayload(result)
        }
      } catch (error) {
        if (isMounted) {
          setPayload(null)
          setErrorMessage(
            error instanceof Error ? error.message : '加载章节失败。'
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadReader()

    return () => {
      isMounted = false
    }
  }, [bookId, chapterId])

  const paragraphList = useMemo(() => {
    if (!payload) {
      return []
    }

    const paragraphs = payload.currentChapter.content
      .split('\n')
      .filter((paragraph) => paragraph.trim())

    return paragraphs.length > 0
      ? paragraphs
      : ['这一章暂时还没有正文内容，你可以先返回目录查看其他章节。']
  }, [payload])

  if (isLoading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="h-[32rem] animate-pulse rounded-2xl bg-white dark:bg-gray-900" />
      </main>
    )
  }

  if (errorMessage) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
          {errorMessage}
        </div>
      </main>
    )
  }

  if (!payload) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500 dark:text-gray-400">
        章节未找到
      </div>
    )
  }

  const currentChapter = payload.currentChapter
  const currentChapterIndex = payload.currentIndex
  const canGoPrev = currentChapterIndex > 0
  const canGoNext = currentChapterIndex < payload.chapters.length - 1
  const prevChapter = canGoPrev
    ? payload.chapters[currentChapterIndex - 1]
    : null
  const nextChapter = canGoNext
    ? payload.chapters[currentChapterIndex + 1]
    : null
  const wordCount = currentChapter.content.replace(/\s+/g, '').length

  return (
    <div className="min-h-screen bg-amber-50 transition-colors dark:bg-gray-950">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white bg-opacity-95 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-900 dark:bg-opacity-95">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-3 py-3 md:px-4">
          <Link
            to={`/books/${payload.book.bookUid}`}
            className="rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <ChevronLeftIcon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </Link>
          <div className="min-w-0 flex-1 px-4 text-center">
            <h1 className="line-clamp-1 text-xs font-semibold text-gray-900 dark:text-white md:text-sm">
              {currentChapter.title}
            </h1>
            <p className="line-clamp-1 text-[10px] text-gray-500 dark:text-gray-400 md:text-xs">
              {payload.book.title} · {currentChapterIndex + 1}/
              {payload.chapters.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMenu((value) => !value)}
            className="rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <MenuIcon className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          </button>
        </div>
      </header>

      {showMenu ? (
        <div
          className="fixed inset-0 z-30 bg-black/50"
          onClick={() => setShowMenu(false)}
        >
          <div
            className="absolute bottom-0 left-0 right-0 rounded-t-3xl bg-white p-6 transition-transform dark:bg-gray-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-6 h-1 w-12 rounded-full bg-gray-300 dark:bg-gray-700" />
            <div className="mb-6">
              <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                字体大小
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setFontSize(Math.max(14, fontSize - 2))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
                >
                  -
                </button>
                <div className="flex-1 text-center text-sm text-gray-600 dark:text-gray-400">
                  {fontSize}px
                </div>
                <button
                  type="button"
                  onClick={() => setFontSize(Math.min(24, fontSize + 2))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
                >
                  +
                </button>
              </div>
            </div>
            <div className="mb-4">
              <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                主题模式
              </label>
              <div className="flex gap-3">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <main className="mx-auto max-w-4xl px-4 py-6 pb-24 md:px-6 md:py-8">
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-8 lg:p-12">
          <h2 className="mb-6 text-center text-lg font-bold text-gray-900 dark:text-white md:mb-8 md:text-xl lg:text-2xl">
            {currentChapter.title}
          </h2>
          <div className="mx-auto max-w-3xl">
            {paragraphList.map((paragraph, index) => (
              <p
                key={`${currentChapter.uuid}-${index}`}
                className="mb-4 leading-relaxed text-gray-800 dark:text-gray-200 md:mb-6 md:leading-loose"
                style={{ fontSize: `${fontSize}px`, textIndent: '2em' }}
              >
                {paragraph.trim()}
              </p>
            ))}
          </div>
          <div className="mt-8 border-t border-gray-200 pt-6 text-center text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400 md:mt-12 md:pt-8 md:text-sm">
            本章完 · {wordCount} 字
          </div>
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-10 border-t border-gray-200 bg-white bg-opacity-95 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-900 dark:bg-opacity-95">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3 md:gap-4 md:py-4">
          {prevChapter ? (
            <Link
              to={`/reader/${payload.book.bookUid}/${prevChapter.uuid}`}
              className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 md:gap-2 md:rounded-xl md:px-6 md:py-2.5 md:text-sm"
            >
              <ChevronLeftIcon className="h-4 w-4 md:h-5 md:w-5" />
              <span className="hidden md:inline">上一章</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-400 disabled:cursor-not-allowed dark:bg-gray-800 md:gap-2 md:rounded-xl md:px-6 md:py-2.5 md:text-sm"
            >
              <ChevronLeftIcon className="h-4 w-4 md:h-5 md:w-5" />
              <span className="hidden md:inline">上一章</span>
            </button>
          )}

          <Link
            to={`/books/${payload.book.bookUid}`}
            className="rounded-lg bg-purple-100 px-3 py-2 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-200 dark:bg-purple-900 dark:text-purple-300 dark:hover:bg-purple-800 md:rounded-xl md:px-6 md:py-2.5 md:text-sm"
          >
            目录
          </Link>

          {nextChapter ? (
            <Link
              to={`/reader/${payload.book.bookUid}/${nextChapter.uuid}`}
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-2 text-xs font-medium text-white transition-all hover:shadow-lg md:gap-2 md:rounded-xl md:px-6 md:py-2.5 md:text-sm"
            >
              <span className="hidden md:inline">下一章</span>
              <ChevronRightIcon className="h-4 w-4 md:h-5 md:w-5" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-2 text-xs font-medium text-white opacity-50 disabled:cursor-not-allowed md:gap-2 md:rounded-xl md:px-6 md:py-2.5 md:text-sm"
            >
              <span className="hidden md:inline">下一章</span>
              <ChevronRightIcon className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          )}
        </div>
      </nav>
    </div>
  )
}
