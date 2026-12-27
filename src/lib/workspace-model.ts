export const noteKinds = ['note', 'link', 'check'] as const
export const packetKinds = ['music', 'place', 'radio', 'walk', 'album', 'key'] as const
export const packetAgents = ['音乐助手', '出行助手', '相册助手', '车辆助手'] as const
export const preferenceOptions = {
  skin: ['flow', 'apple', 'tencent', 'douyin', 'xline'],
  background: ['plain', 'dots', 'grid'],
  workspaceIcon: ['skydive', 'outline'],
} as const
export const defaultFigma = 'https://www.figma.com/design/ET9ad1ywbrvTweMn55dkJZ/LIVO-DESIGN?node-id=0-1'

export function validateFigma(value: string) {
  if (value.length > 2048) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && ['figma.com', 'www.figma.com'].includes(url.host) &&
      !url.username && !url.password && /^\/(?:design|file|make|board|slides|proto)\/[^/]+/.test(url.pathname)
  } catch { return false }
}

export function phoneUsername(raw: string) {
  if (raw.length > 35) return null
  const value = raw.trim().replace(/[ ()-]/g, '')
  if (/^1[3-9]\d{9}$/.test(value)) return `86${value}`
  return /^\+[1-9]\d{7,14}$/.test(value) ? value.slice(1) : null
}
