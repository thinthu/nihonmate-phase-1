export type Lang = 'ja' | 'en' | 'my'
export type Theme = 'light' | 'dark' | 'system'
export type JlptLevel = 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | 'ADVANCED'

export interface TokenPair { accessToken: string; refreshToken: string; expiresInSeconds: number }
export interface Preferences {
  interfaceLanguage: Lang; theme: Theme; saveHistory: boolean; allowLocationHistory: boolean
  saveAudio: boolean; saveImages: boolean; shareAnonymousAnalytics: boolean
}
export interface Me {
  id: string; email: string; role: string; displayName: string
  nativeLanguage: Lang; jlptLevel: JlptLevel; preferences: Preferences
}
export interface ApiErrorBody { code: string; message: string; fields?: Record<string, string> | null }
