import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getReaderPayload, type ReaderPayload } from '../lib/supabase/books'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MenuIcon,
  PauseIcon,
  PlayIcon,
  StopIcon,
  VolumeIcon,
} from '../shared/icons'
import { ThemeToggle } from '../shared/theme'
import { useAuth } from '../shared/auth-context'
import { recordReadHistory } from '../lib/supabase/read-history'

type TtsStatus = 'unsupported' | 'idle' | 'speaking' | 'paused'

const browserSupportsTts =
  typeof window !== 'undefined' && 'speechSynthesis' in window

function pickPreferredVoice(voices: SpeechSynthesisVoice[]) {
  return (
    voices.find(
      (voice) => voice.lang.toLowerCase().startsWith('zh') && voice.default
    ) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith('zh')) ??
    voices.find((voice) => voice.default) ??
    voices[0] ??
    null
  )
}

export function ReaderPage() {
  const { user } = useAuth()
  const { bookId, chapterId } = useParams()
  const [payload, setPayload] = useState<ReaderPayload | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [fontSize, setFontSize] = useState(16)
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>(
    browserSupportsTts ? 'idle' : 'unsupported'
  )
  const [ttsMessage, setTtsMessage] = useState<string | null>(
    browserSupportsTts ? null : '当前浏览器不支持朗读功能。'
  )
  const [speechRate, setSpeechRate] = useState(1)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    browserSupportsTts ? window.speechSynthesis.getVoices() : []
  )
  const [manualVoiceURI, setManualVoiceURI] = useState('')
  const [activeParagraphIndex, setActiveParagraphIndex] = useState<
    number | null
  >(null)
  const speechSynthesisRef = useRef<SpeechSynthesis | null>(null)
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const activeParagraphIndexRef = useRef(0)
  const cancelSpeechRef = useRef(false)
  const ttsChapterIdRef = useRef<string | null>(chapterId ?? null)
  const lastSavedProgressRef = useRef<string | null>(null)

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

  const selectedVoiceURI = useMemo(() => {
    if (
      manualVoiceURI &&
      voices.some((voice) => voice.voiceURI === manualVoiceURI)
    ) {
      return manualVoiceURI
    }

    return pickPreferredVoice(voices)?.voiceURI ?? ''
  }, [manualVoiceURI, voices])

  const selectedVoice = useMemo(
    () => voices.find((voice) => voice.voiceURI === selectedVoiceURI) ?? null,
    [selectedVoiceURI, voices]
  )

  const stopSpeech = useCallback((resetProgress = true) => {
    cancelSpeechRef.current = true
    currentUtteranceRef.current = null
    speechSynthesisRef.current?.cancel()

    if (resetProgress) {
      activeParagraphIndexRef.current = 0
      setActiveParagraphIndex(null)
    }

    setTtsStatus((currentStatus) =>
      currentStatus === 'unsupported' ? 'unsupported' : 'idle'
    )
  }, [])

  const speakParagraph = useCallback(
    function playParagraph(index: number) {
      const synthesis = speechSynthesisRef.current

      if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        setTtsStatus('unsupported')
        setTtsMessage('当前浏览器不支持朗读功能。')
        return
      }

      const paragraph = paragraphList[index]?.trim()

      if (!paragraph) {
        currentUtteranceRef.current = null
        activeParagraphIndexRef.current = 0
        setActiveParagraphIndex(null)
        setTtsStatus('idle')
        return
      }

      if (synthesis.speaking || synthesis.pending) {
        cancelSpeechRef.current = true
        synthesis.cancel()
      }

      cancelSpeechRef.current = false

      const utterance = new SpeechSynthesisUtterance(paragraph)
      currentUtteranceRef.current = utterance
      activeParagraphIndexRef.current = index
      ttsChapterIdRef.current = chapterId ?? null
      setActiveParagraphIndex(index)
      setTtsStatus('speaking')
      setTtsMessage(null)

      if (selectedVoice) {
        utterance.voice = selectedVoice
        utterance.lang = selectedVoice.lang
      } else {
        utterance.lang = 'zh-CN'
      }

      utterance.rate = speechRate

      utterance.onend = () => {
        if (cancelSpeechRef.current) {
          return
        }

        const nextIndex = index + 1

        if (nextIndex < paragraphList.length) {
          playParagraph(nextIndex)
          return
        }

        currentUtteranceRef.current = null
        activeParagraphIndexRef.current = 0
        setActiveParagraphIndex(null)
        setTtsStatus('idle')
      }

      utterance.onerror = (event) => {
        if (
          cancelSpeechRef.current ||
          event.error === 'canceled' ||
          event.error === 'interrupted'
        ) {
          return
        }

        currentUtteranceRef.current = null
        setTtsStatus('idle')
        setTtsMessage('朗读启动失败，请切换音色后重试。')
      }

      synthesis.speak(utterance)
    },
    [chapterId, paragraphList, selectedVoice, speechRate]
  )

  const visibleTtsStatus =
    ttsStatus === 'unsupported' || ttsChapterIdRef.current === chapterId
      ? ttsStatus
      : 'idle'
  const visibleTtsMessage =
    ttsStatus === 'unsupported' || ttsChapterIdRef.current === chapterId
      ? ttsMessage
      : null
  const visibleParagraphIndex =
    ttsChapterIdRef.current === chapterId ? activeParagraphIndex : null

  const handleToggleTts = useCallback(() => {
    const synthesis = speechSynthesisRef.current

    if (!synthesis) {
      setTtsStatus('unsupported')
      setTtsMessage('当前浏览器不支持朗读功能。')
      return
    }

    if (visibleTtsStatus === 'speaking') {
      synthesis.pause()
      setTtsStatus('paused')
      return
    }

    if (visibleTtsStatus === 'paused') {
      synthesis.resume()
      setTtsStatus('speaking')
      return
    }

    speakParagraph(activeParagraphIndexRef.current)
  }, [speakParagraph, visibleTtsStatus])

  const handleStopTts = useCallback(() => {
    stopSpeech(true)
    setTtsMessage(null)
  }, [stopSpeech])

  useEffect(() => {
    if (!browserSupportsTts) {
      return
    }

    const synthesis = window.speechSynthesis
    speechSynthesisRef.current = synthesis

    const loadVoices = () => {
      setVoices(synthesis.getVoices())
    }

    loadVoices()
    synthesis.addEventListener('voiceschanged', loadVoices)

    return () => {
      synthesis.removeEventListener('voiceschanged', loadVoices)
    }
  }, [])

  useEffect(() => {
    cancelSpeechRef.current = true
    currentUtteranceRef.current = null
    activeParagraphIndexRef.current = 0
    ttsChapterIdRef.current = null
    speechSynthesisRef.current?.cancel()
  }, [chapterId])

  useEffect(() => {
    return () => {
      stopSpeech(true)
    }
  }, [stopSpeech])

  const ttsStatusLabel =
    visibleTtsStatus === 'speaking'
      ? '朗读中'
      : visibleTtsStatus === 'paused'
        ? '已暂停'
        : visibleTtsStatus === 'unsupported'
          ? '不可用'
          : '未开始'

  useEffect(() => {
    if (!user?.id || !payload) {
      return
    }

    const progressKey = `${user.id}:${payload.book.bookUid}:${payload.currentChapter.uuid}`

    if (lastSavedProgressRef.current === progressKey) {
      return
    }

    lastSavedProgressRef.current = progressKey

    void recordReadHistory({
      userId: user.id,
      bookUid: payload.book.bookUid,
      chapterUid: payload.currentChapter.uuid,
      lines: paragraphList.length,
    }).catch((error: unknown) => {
      console.error(error)
      lastSavedProgressRef.current = null
    })
  }, [paragraphList.length, payload, user?.id])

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
            <p className="line-clamp-1 text-[10px] text-gray-400 dark:text-gray-500 md:text-xs">
              {user ? '已登录，阅读进度会自动同步' : '登录后可同步阅读进度'}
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
            <div className="rounded-2xl border border-purple-100 bg-purple-50/70 p-4 dark:border-purple-900/60 dark:bg-purple-950/20">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <VolumeIcon className="h-5 w-5 text-purple-500" />
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      浏览器朗读
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      状态：{ttsStatusLabel}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleToggleTts}
                    disabled={visibleTtsStatus === 'unsupported'}
                    className="flex items-center gap-2 rounded-full bg-purple-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:bg-gray-300 dark:disabled:bg-gray-700"
                  >
                    {visibleTtsStatus === 'speaking' ? (
                      <PauseIcon className="h-4 w-4" />
                    ) : (
                      <PlayIcon className="h-4 w-4" />
                    )}
                    {visibleTtsStatus === 'speaking'
                      ? '暂停'
                      : visibleTtsStatus === 'paused'
                        ? '继续'
                        : '开始'}
                  </button>
                  <button
                    type="button"
                    onClick={handleStopTts}
                    disabled={
                      visibleTtsStatus === 'unsupported' ||
                      visibleTtsStatus === 'idle'
                    }
                    className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <StopIcon className="h-4 w-4" />
                    停止
                  </button>
                </div>
              </div>
              <div className="mb-4">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  语音音色
                </label>
                <select
                  value={selectedVoiceURI}
                  onChange={(event) => setManualVoiceURI(event.target.value)}
                  disabled={
                    visibleTtsStatus === 'unsupported' || voices.length === 0
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none transition-colors focus:border-purple-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  {voices.length > 0 ? (
                    voices.map((voice) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} · {voice.lang}
                      </option>
                    ))
                  ) : (
                    <option value="">当前浏览器还没有可用音色</option>
                  )}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  语速：{speechRate.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.8"
                  max="1.6"
                  step="0.1"
                  value={speechRate}
                  onChange={(event) =>
                    setSpeechRate(Number(event.target.value))
                  }
                  disabled={visibleTtsStatus === 'unsupported'}
                  className="w-full accent-purple-600"
                />
              </div>
              {visibleTtsMessage ? (
                <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
                  {visibleTtsMessage}
                </p>
              ) : (
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                  朗读按段落顺序进行，切换章节时会自动停止当前播报。
                </p>
              )}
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
                className={`mb-4 rounded-xl px-3 py-2 leading-relaxed text-gray-800 transition-colors dark:text-gray-200 md:mb-6 md:leading-loose ${
                  visibleParagraphIndex === index
                    ? 'bg-amber-100 text-gray-900 dark:bg-amber-500/20 dark:text-white'
                    : ''
                }`}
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
              <span className="hidden md:inline text-white">下一章</span>
              <ChevronRightIcon className="h-4 w-4 md:h-5 md:w-5 text-white" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-2 text-xs font-medium text-white opacity-50 disabled:cursor-not-allowed md:gap-2 md:rounded-xl md:px-6 md:py-2.5 md:text-sm"
            >
              <span className="hidden md:inline text-white">下一章</span>
              <ChevronRightIcon className="h-4 w-4 md:h-5 md:w-5 text-white" />
            </button>
          )}
        </div>
      </nav>
    </div>
  )
}
