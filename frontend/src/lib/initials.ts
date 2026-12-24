const MAX_INITIALS = 2

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)

  if (words.length === 0) {
    return ''
  }

  const firstWord = words[0]
  const lastWord = words[words.length - 1]

  if (words.length === 1) {
    return firstWord.slice(0, MAX_INITIALS).toUpperCase()
  }

  return `${firstWord[0]}${lastWord[0]}`.toUpperCase()
}
