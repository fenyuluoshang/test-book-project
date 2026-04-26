import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { isSupabaseConfigured } from '../lib/supabase/client'
import { useAuth } from '../shared/auth-context'
import { SparkIcon, UserIcon } from '../shared/icons'
import { SiteLogoMark } from '../shared/site-logo'
import { ThemeToggle } from '../shared/theme'

type AuthMode = 'login' | 'register'

const featureItems = [
  '同步你的阅读历史与章节进度',
  '为收藏和书架功能预留账号体系',
  '后续可继续接入评论、提醒与个性推荐',
]

function resolveAuthMode(value: string | null): AuthMode {
  return value === 'register' ? 'register' : 'login'
}

function resolveRedirectPath(value: string | null) {
  return value && value.startsWith('/') ? value : '/'
}

function formatJoinedAt(createdAt?: string) {
  if (!createdAt) {
    return '刚刚加入'
  }

  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(createdAt))
}

function getAuthErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  return '操作失败，请稍后重试。'
}

export function LoginPage() {
  const { isLoading, user, signIn, signOut, signUp } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [mode, setMode] = useState<AuthMode>(() =>
    resolveAuthMode(searchParams.get('mode'))
  )
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const redirectPath = useMemo(
    () => resolveRedirectPath(searchParams.get('redirect')),
    [searchParams]
  )

  const updateModeSearchParam = (nextMode: AuthMode) => {
    const nextSearchParams = new URLSearchParams(searchParams)
    nextSearchParams.set('mode', nextMode)
    setSearchParams(nextSearchParams, { replace: true })
  }

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode)
    setErrorMessage(null)
    setSuccessMessage(null)
    updateModeSearchParam(nextMode)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim() || !password) {
      setErrorMessage('请输入邮箱和密码。')
      return
    }

    if (mode === 'register' && password !== confirmPassword) {
      setErrorMessage('两次输入的密码不一致。')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      if (mode === 'login') {
        await signIn({
          email: email.trim(),
          password,
        })

        navigate(redirectPath, { replace: true })
        return
      }

      const result = await signUp({
        email: email.trim(),
        password,
      })

      if (result.requiresEmailConfirmation) {
        setPassword('')
        setConfirmPassword('')
        setMode('login')
        updateModeSearchParam('login')
        setSuccessMessage('注册成功，请先前往邮箱确认，再回来登录。')
        return
      }

      navigate(redirectPath, { replace: true })
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#fef3c7,transparent_28%),radial-gradient(circle_at_85%_20%,#fbcfe8,transparent_22%),linear-gradient(180deg,#fffdf7_0%,#f8fafc_50%,#eef2ff_100%)] px-4 py-6 transition-colors dark:bg-[radial-gradient(circle_at_top,#4c1d95,transparent_24%),radial-gradient(circle_at_85%_20%,#831843,transparent_20%),linear-gradient(180deg,#020617_0%,#111827_55%,#190b2c_100%)] md:px-6 md:py-10">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col justify-center gap-6 md:min-h-[calc(100vh-5rem)] md:flex-row md:items-stretch">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 md:flex md:w-[48%] md:flex-col md:justify-between md:p-8">
          <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/80 to-transparent dark:via-fuchsia-400/60" />
          <div className="flex items-start justify-between gap-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <SiteLogoMark className="h-12 w-12 shrink-0" />
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.28em] text-gray-500 dark:text-gray-400">
                  Reader Space
                </p>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  阅界账号
                </h1>
              </div>
            </Link>
            <ThemeToggle className="border border-gray-200 bg-white/80 shadow-sm dark:border-gray-700 dark:bg-gray-900/80" />
          </div>

          <div className="mt-8 md:mt-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              <SparkIcon className="h-4 w-4" />
              阅读进度即将支持跨设备同步
            </div>
            <h2 className="mt-4 max-w-md text-3xl font-semibold leading-tight text-gray-900 dark:text-white md:text-4xl">
              把你的书架、进度和阅读习惯，慢慢留在这里。
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-gray-600 dark:text-gray-300 md:text-base">
              这个登录页先为账号体系打底，后面我们可以在同一套用户态上继续接阅读历史、收藏、订阅提醒和 AI 辅助能力。
            </p>
          </div>

          <div className="mt-8 grid gap-3 md:mt-12">
            {featureItems.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-gray-200/80 bg-white/80 px-4 py-3 text-sm text-gray-700 shadow-sm dark:border-gray-800 dark:bg-gray-900/70 dark:text-gray-200"
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[2rem] border border-gray-200/70 bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.14)] backdrop-blur-xl dark:border-gray-800 dark:bg-slate-950/75 md:w-[52%] md:p-8">
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-8 w-40 animate-pulse rounded-full bg-gray-200 dark:bg-gray-800" />
              <div className="h-56 animate-pulse rounded-[1.5rem] bg-gray-100 dark:bg-gray-900" />
            </div>
          ) : user ? (
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 text-lg font-semibold text-white shadow-lg shadow-sky-500/20">
                    {(user.email?.[0] ?? 'U').toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-gray-500 dark:text-gray-400">
                      Account
                    </p>
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                      已登录
                    </h2>
                  </div>
                </div>

                <div className="mt-6 rounded-[1.5rem] border border-sky-100 bg-sky-50/70 p-5 dark:border-sky-500/20 dark:bg-sky-500/10">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    当前账号
                  </p>
                  <p className="mt-2 break-all text-lg font-semibold text-gray-900 dark:text-white">
                    {user.email ?? '未命名用户'}
                  </p>
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                    加入时间：{formatJoinedAt(user.created_at)}
                  </p>
                </div>
              </div>

              <div className="grid gap-3">
                <button
                  type="button"
                  onClick={() => navigate(redirectPath)}
                  className="rounded-2xl bg-gray-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
                >
                  继续前往
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="rounded-2xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                >
                  退出登录
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-gray-500 dark:text-gray-400">
                    Access
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">
                    {mode === 'login' ? '欢迎回来' : '创建账号'}
                  </h2>
                </div>
                <div className="flex rounded-full border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-900">
                  <button
                    type="button"
                    onClick={() => handleModeChange('login')}
                    className={`rounded-full px-4 py-2 text-sm transition ${
                      mode === 'login'
                        ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    登录
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeChange('register')}
                    className={`rounded-full px-4 py-2 text-sm transition ${
                      mode === 'register'
                        ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    注册
                  </button>
                </div>
              </div>

              {!isSupabaseConfigured ? (
                <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
                  还没有检测到 Supabase 环境变量。请先配置
                  `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`，登录功能才能正常使用。
                </div>
              ) : null}

              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                    <UserIcon className="h-4 w-4" />
                    邮箱
                  </span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-gray-400 focus:ring-4 focus:ring-gray-200 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-gray-500 dark:focus:ring-gray-800"
                    placeholder="you@example.com"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                    密码
                  </span>
                  <input
                    type="password"
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-gray-400 focus:ring-4 focus:ring-gray-200 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-gray-500 dark:focus:ring-gray-800"
                    placeholder="至少 6 位密码"
                  />
                </label>

                {mode === 'register' ? (
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      确认密码
                    </span>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-gray-400 focus:ring-4 focus:ring-gray-200 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-gray-500 dark:focus:ring-gray-800"
                      placeholder="再输入一次密码"
                    />
                  </label>
                ) : null}

                {errorMessage ? (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100">
                    {errorMessage}
                  </div>
                ) : null}

                {successMessage ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100">
                    {successMessage}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={isSubmitting || !isSupabaseConfigured}
                  className="w-full rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? '提交中...'
                    : mode === 'login'
                      ? '登录账号'
                      : '创建并登录'}
                </button>
              </form>

              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                {mode === 'login'
                  ? '还没有账号？'
                  : '已经有账号了？'}{' '}
                <button
                  type="button"
                  onClick={() =>
                    handleModeChange(mode === 'login' ? 'register' : 'login')
                  }
                  className="font-medium text-orange-600 hover:underline dark:text-orange-300"
                >
                  {mode === 'login' ? '去注册' : '去登录'}
                </button>
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
