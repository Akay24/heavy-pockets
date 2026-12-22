export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
export const PALETTE = { bgDeep: 0x0a1412, panel: 0x12221e, accent: 0xeab308, accentLight: 0xfef08a, danger: 0xf43f5e, bank: 0x10b981, textPrimary: '#f8fafc', textSecondary: '#a7c4bc', textMuted: '#6b877f', accentCss: '#eab308' } as const;
export const GAME_CONSTANTS = { GAME_ID: 'GAME-006', TITLE: 'HEAVY POCKETS', STORAGE_KEY: 'heavy_pockets_v1', FONT_FAMILY: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif", MONO_FAMILY: "'SF Mono', 'Fira Code', Consolas, monospace" } as const;
export const SCENES = { BOOT: 'BootScene', PRELOAD: 'PreloadScene', MENU: 'MenuScene', GAME: 'GameScene', PAUSE: 'PauseScene', GAME_OVER: 'GameOverScene' } as const;
