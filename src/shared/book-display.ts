import type { BookListItem } from '../lib/supabase/books'

const categoryRules = [
  {
    label: '科幻',
    keywords: ['星', '宇宙', '未来', '机械', '时空', '文明', '探索'],
  },
  { label: '玄幻', keywords: ['剑', '龙', '神', '魂', '灵', '天命', '长生'] },
  { label: '仙侠', keywords: ['仙', '修', '道', '宗门', '飞升', '剑尊', '丹'] },
  { label: '都市', keywords: ['都市', '集团', '总裁', '职场', '校园', '重生'] },
  { label: '悬疑', keywords: ['夜', '谜', '案', '诡', '迷雾', '真相'] },
  { label: '历史', keywords: ['王朝', '乱世', '将军', '江山', '国运'] },
]

const fallbackCategories = ['玄幻', '科幻', '都市', '仙侠', '悬疑', '历史']

function hashSeed(seed: string) {
  let hash = 0

  for (const char of seed) {
    hash = (hash << 5) - hash + char.charCodeAt(0)
    hash |= 0
  }

  return Math.abs(hash)
}

export function getBookCategory(
  book: Pick<BookListItem, 'bookUid' | 'title' | 'description' | 'chapterCount'>
) {
  const searchableText = `${book.title} ${book.description}`

  for (const rule of categoryRules) {
    if (rule.keywords.some((keyword) => searchableText.includes(keyword))) {
      return rule.label
    }
  }

  return fallbackCategories[hashSeed(book.bookUid) % fallbackCategories.length]
}

export function getBookRating(book: Pick<BookListItem, 'bookUid'>) {
  return (4.4 + (hashSeed(book.bookUid) % 7) * 0.1).toFixed(1)
}

export function getBookViews(
  book: Pick<BookListItem, 'bookUid' | 'chapterCount'>
) {
  const base = 18 + (hashSeed(book.bookUid) % 330)
  const popularityBoost = Math.max(0, Math.round(book.chapterCount * 0.6))
  return `${base + popularityBoost}万`
}

export function getBookStatus(book: Pick<BookListItem, 'chapterCount'>) {
  if (book.chapterCount >= 100) {
    return '连载中'
  }

  if (book.chapterCount >= 20) {
    return '稳定更新'
  }

  return '新作上线'
}

export function getBookTags(
  book: Pick<BookListItem, 'bookUid' | 'title' | 'description' | 'chapterCount'>
) {
  const category = getBookCategory(book)
  const tagPoolByCategory: Record<string, string[]> = {
    科幻: ['星际', '未知文明', '冒险'],
    玄幻: ['热血成长', '世界观', '命运逆袭'],
    仙侠: ['修行', '宗门', '破境'],
    都市: ['强者归来', '现实博弈', '节奏快'],
    悬疑: ['谜团推进', '氛围感', '反转'],
    历史: ['大局叙事', '群像', '权谋'],
  }
  const dynamicTags: string[] = []

  if (book.chapterCount >= 80) {
    dynamicTags.push('长线追更')
  } else if (book.chapterCount > 0) {
    dynamicTags.push('短线可入')
  }

  if (book.description.length >= 40) {
    dynamicTags.push('设定完整')
  } else {
    dynamicTags.push('轻量开读')
  }

  const seedTags = tagPoolByCategory[category] ?? [
    '值得一试',
    '故事感',
    '沉浸阅读',
  ]

  return [...new Set([category, ...seedTags, ...dynamicTags])].slice(0, 3)
}

export function formatUpdateDate(input: string) {
  return new Date(input).toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  })
}
