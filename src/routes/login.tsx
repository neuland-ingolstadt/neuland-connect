import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { LogIn } from 'lucide-react'
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { NeulandPalm } from '#/components/brand/neuland-palm'
import { AppHeader } from '#/components/layout/app-header'
import { LegalFooter } from '#/components/layout/legal-footer'
import { PageShell } from '#/components/layout/page-shell'
import { Button } from '#/components/ui/button'
import { TerminalPanel } from '#/components/ui/terminal-panel'
import {
  APP_NAME,
  isLoginStartFlag,
  LOGIN_SEARCH_DEFAULTS,
  ROUTES,
} from '#/lib/constants'
import { useI18n } from '#/lib/i18n/locale-context'
import type { MessageKey } from '#/lib/i18n/messages'
import { cn } from '#/lib/utils'
import { hasActiveSessionFn } from '#/server/get-current-user'
import { getOidcAuthorizeUrlFn } from '#/server/oidc-login'

export const Route = createFileRoute('/login')({
  validateSearch: (search: Record<string, unknown>) => ({
    error: typeof search.error === 'string' ? search.error : undefined,
    start: isLoginStartFlag(search.start) ? true : undefined,
  }),
  beforeLoad: async () => {
    const hasSession = await hasActiveSessionFn()
    if (hasSession) {
      throw redirect({
        to: ROUTES.DASHBOARD,
        search: {
          integration: undefined,
          status: undefined,
          message: undefined,
        },
      })
    }
    return { user: null }
  },
  pendingComponent: LoginPending,
  component: LoginPage,
})

function LoginPending() {
  return (
    <LoginShell>
      <LoginAuthBody isWorking />
    </LoginShell>
  )
}

function LoginPage() {
  const { error, start } = Route.useSearch()
  const navigate = useNavigate()
  const [isWorking, setIsWorking] = useState(() => Boolean(start))
  const requestId = useRef(0)

  const beginAuthentik = useCallback(async () => {
    const id = ++requestId.current
    setIsWorking(true)

    try {
      const authorizeUrl = await getOidcAuthorizeUrlFn()
      if (id !== requestId.current) {
        return
      }

      window.location.assign(authorizeUrl)
    } catch {
      if (id !== requestId.current) {
        return
      }

      setIsWorking(false)
      await navigate({
        to: ROUTES.LOGIN,
        search: { ...LOGIN_SEARCH_DEFAULTS, error: 'login_failed' },
        replace: true,
      })
    }
  }, [navigate])

  useEffect(() => {
    if (!start) {
      return
    }

    void navigate({
      to: ROUTES.LOGIN,
      search: LOGIN_SEARCH_DEFAULTS,
      replace: true,
    })
    void beginAuthentik()
  }, [beginAuthentik, navigate, start])

  return (
    <LoginShell>
      <LoginAuthBody
        error={error}
        isWorking={isWorking}
        onStart={() => {
          void beginAuthentik()
        }}
      />
    </LoginShell>
  )
}

function LoginShell({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  return (
    <PageShell>
      <AppHeader showDashboardLink={false} />

      <div className="flex w-full min-w-0 flex-1 items-center justify-center p-4">
        <TerminalPanel title={t('login.panel')} className="w-full max-w-md">
          {children}
        </TerminalPanel>
      </div>

      <LegalFooter />
    </PageShell>
  )
}

/** Server `error` search param is a protocol code — translate at display. */
function loginErrorKey(error: string): MessageKey {
  if (error === 'oauth_session_missing')
    return 'login.error.oauth_session_missing'
  if (error === 'id_token_missing_sub')
    return 'login.error.id_token_missing_sub'
  if (error === 'login_failed') return 'login.error.login_failed'
  return 'login.error.generic'
}

const LOGIN_CTA_COLS = 48
const LOGIN_CTA_ROWS = 8
const LOGIN_CTA_CELLS = Array.from(
  { length: LOGIN_CTA_COLS * LOGIN_CTA_ROWS },
  (_, index) => index,
)

function LoginCtaGrid({ active }: { active: boolean }) {
  return (
    <span
      className="login-cta-grid"
      style={
        {
          '--login-cta-cols': LOGIN_CTA_COLS,
          '--login-cta-rows': LOGIN_CTA_ROWS,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      {LOGIN_CTA_CELLS.map(index => {
        const col = index % LOGIN_CTA_COLS
        return (
          <span
            key={index}
            className="login-cta-cell"
            style={
              active ? ({ '--login-cta-col': col } as CSSProperties) : undefined
            }
          />
        )
      })}
    </span>
  )
}

function LoginAuthBody({
  error,
  isWorking = false,
  onStart,
}: {
  error?: string
  isWorking?: boolean
  onStart?: () => void
}) {
  const { t } = useI18n()
  return (
    <div className="space-y-6 p-6 text-center">
      <div className="mx-auto flex justify-center">
        <NeulandPalm className="h-14 w-auto text-terminal-text" />
      </div>

      <div>
        <h1 className="font-mono text-xl font-semibold text-terminal-lightGreen">
          {APP_NAME}
        </h1>
        {isWorking ? (
          <p className="mt-2 text-sm leading-relaxed text-terminal-text/65">
            {t('login.working')}
          </p>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-terminal-text/65">
            {t('login.lead')}
          </p>
        )}
      </div>

      {error && !isWorking ? (
        <div className="border border-destructive/40 bg-destructive/10 px-3 py-2 text-left text-sm text-destructive-foreground">
          {t(loginErrorKey(error))}
        </div>
      ) : null}

      <Button
        variant="outline"
        className={cn(
          'login-cta relative w-full overflow-hidden',
          isWorking
            ? 'login-cta--working pointer-events-none disabled:opacity-100'
            : 'login-cta--ready',
        )}
        size="lg"
        type="button"
        disabled={isWorking}
        aria-busy={isWorking}
        onClick={onStart}
      >
        <LoginCtaGrid active={isWorking} />
        <span
          className={cn(
            'relative z-10 inline-flex items-center gap-2',
            isWorking && 'text-terminal-onAccent',
          )}
        >
          <LogIn />
          {isWorking ? t('login.waiting') : t('login.cta')}
        </span>
      </Button>
    </div>
  )
}
