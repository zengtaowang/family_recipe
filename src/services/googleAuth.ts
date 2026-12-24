export interface GoogleSession {
  accessToken: string
  email: string
}

interface TokenResponse {
  access_token?: string
  error?: string
  error_description?: string
}

interface TokenClient {
  requestAccessToken(config?: { prompt?: '' | 'consent' }): void
}

interface GoogleAuthError { type: string; message?: string }

declare global {
  interface Window {
    google?: { accounts: { oauth2: { initTokenClient(config: { client_id: string; scope: string; callback: (response: TokenResponse) => void; error_callback?: (error: GoogleAuthError) => void }): TokenClient } } }
  }
}

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
const scopes = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/userinfo.email',
].join(' ')

export const isGoogleConfigured = Boolean(clientId)

let googleIdentityServicesPromise: Promise<void> | undefined

export function loadGoogleIdentityServices() {
  if (window.google?.accounts.oauth2) return Promise.resolve()
  if (googleIdentityServicesPromise) return googleIdentityServicesPromise
  googleIdentityServicesPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      googleIdentityServicesPromise = undefined
      reject(new Error('无法加载 Google 登录服务。请检查网络后重试。'))
    }
    document.head.append(script)
  })
  return googleIdentityServicesPromise
}

export async function signInWithGoogle(): Promise<GoogleSession> {
  if (!clientId) throw new Error('缺少 Google Client ID。请检查 .env.local。')
  await loadGoogleIdentityServices()
  const token = await new Promise<string>((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: scopes,
      callback: (response) => response.access_token ? resolve(response.access_token) : reject(new Error(response.error_description ?? response.error ?? 'Google 授权未完成。')),
    })
    // Reuse the Google account and permissions already granted to this app.
    // Google will still show its consent screen when authorization is needed.
    client.requestAccessToken({ prompt: '' })
  })
  const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } })
  if (!response.ok) throw new Error('已授权，但无法读取 Google 账户信息。')
  const profile = await response.json() as { email?: string }
  if (!profile.email) throw new Error('Google 没有返回账户邮箱。')
  return { accessToken: token, email: profile.email }
}

export function requestDriveAccess(): Promise<string> {
  if (!clientId) throw new Error('缺少 Google Client ID。请检查 .env.local。')
  // This call must remain synchronous with a tap. Mobile browsers block the
  // Google consent window if it runs after awaiting the file picker callback.
  if (!window.google?.accounts.oauth2) return Promise.reject(new Error('Google 登录服务仍在加载。请稍候再点“授权 Google Drive”。'))
  return new Promise((resolve, reject) => {
    let settled = false
    const timeout = window.setTimeout(() => finish(() => reject(new Error('Google Drive 授权没有响应。请检查浏览器是否拦截了弹出窗口，然后重试。'))), 45000)
    const finish = (callback: () => void) => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      callback()
    }
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/drive.file',
      callback: (response) => response.access_token
        ? finish(() => resolve(response.access_token!))
        : finish(() => reject(new Error(response.error_description ?? response.error ?? 'Google Drive 授权未完成。'))),
      error_callback: (error) => finish(() => reject(new Error(error.message ?? `Google 授权窗口无法打开（${error.type}）。请允许此网站打开弹出窗口后重试。`))),
    })
    client.requestAccessToken({ prompt: 'consent' })
  })
}
