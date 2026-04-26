export type Chapter = {
  id: string
  title: string
  content: string
}

export type Book = {
  id: string
  title: string
  author: string
  description: string
  intro: string
  category: string
  status: string
  wordCount: string
  updateLabel: string
  coverPalette: string
  quote: string
  chapters: Chapter[]
}

const midnightChapters: Chapter[] = [
  {
    id: 'chapter-01',
    title: '午夜',
    content: `你推开那扇不应该存在的门。

门后没有走廊，也没有墙，只有一座沉睡在午夜里的图书馆。穹顶高得看不到尽头，暗金色的灯光从极远的地方垂落下来，像落进深井里的月色。书架像森林一样向四面八方延伸，层层叠叠，密得仿佛能把人的呼吸都藏进去。空气中飘着旧纸、灰尘和檀香混合的味道，让你忽然想起许多说不清来处的梦。

你的脚步声很轻，却依然在空旷中被放大，一下一下，像有人在更深处替你回应。你下意识回头，门已经不见了，身后只剩一片静默的书海。于是你只能向前。

前台摆在一束幽黄的灯下，灯罩边缘有细小的裂纹，像被时间反复摩挲过。一个白发老人坐在那里，手边摊着一本没有字的登记册。他的手指瘦而稳，像压着某种你看不见的秩序。你走近时，他抬起头，眼睛并不锐利，却让你有种被看穿许多年的错觉。

“你来了。”他说。

他的声音很轻，像书页翻过去时发出的响动，却清晰地落在你耳边。“每个人一生只能来一次。”

你想问这里是什么地方，为什么偏偏是你，又为什么自己会在深夜穿过一扇不存在的门来到这里。可那些问题还没出口，就像被无形的风吹散了。老人只是看着你，像早已知道你会沉默，也知道你迟早会继续往前走。

然后他抬起手，慢慢指向图书馆深处。那一刻你忽然明白，今夜并不是偶然。你来到这里，是为了找到一本只属于你的书。`,
  },
  {
    id: 'chapter-02',
    title: '三本书',
    content: `老人没有起身，只把手杖般修长的手指抬了抬，示意你往前看。原本整齐延展的书架竟在不知不觉间分开三条路，每一条都通向不同的微光，像命运把自己摆成了可以被挑选的形状。

左边那条路尽头，悬着一本金色封面的书。它不像被人放在架上，更像自己浮在空气里，封面纹路缓慢流动，像被日光打磨过的河面。你甚至还没有靠近，就已经感到一种近乎炫目的温暖，仿佛只要翻开它，所有遗憾都会被替换成圆满，所有失去都能被重新命名。

右边那本书则完全相反。它的封面黑得过分，像把灯光都吞了进去。没有书名，没有作者，甚至没有一丝反光。你多看它一眼，心里就生出一点难以言说的寒意，好像那不是一本书，而是一口安静等待的井。你本能地知道，那里藏着某种真相，只是代价不会温柔。

而在中间，摆着一本再普通不过的旧笔记本。磨损的布面封皮卷了边，线装处有反复翻阅后的松动痕迹，像曾经被谁长期带在身边。它没有任何神秘的光，也没有迫人的气息，安安静静躺在木台上，像一件会被大多数人忽略的旧物。

老人终于开口：“你可以打开三本书中的一本，但只能读一本。”

“左边是什么？”你问。

“别人最想成为的自己。”

“右边呢？”

“别人不敢承认的自己。”

你看向中间那本旧笔记本，问出了最后一个问题：“那它呢？”

老人沉默了片刻，像在等你自己明白。随后他说：“那是你真正失去过的东西。”`,
  },
  {
    id: 'chapter-03',
    title: '记忆',
    content: `旧笔记本比你想象中更沉，像纸页之间夹着许多年没有说出口的时光。你把它翻开，第一页只有两个字，是你的名字。字迹与你现在的笔迹并不完全相同，却带着一种熟悉的骨架，像是很久以前的你写给如今的你的一封信。

第二页开始，记忆便扑面而来。

那不是简单的叙述，而是完整的回返。你看见七岁那年的夏末，自己站在小镇旧广场边，手里攥着一枚快要化掉的薄荷糖。天色闷得像要下雨，你追着一只被风吹走的纸风车跑过石阶，拐进一条小巷，然后在一扇陌生院门前停下。你曾经以为自己忘记的，只是一个无关紧要的下午，可笔记本让你重新听见那扇门里传来的琴声，也重新看见那个站在门后的女孩。她把你捡到的纸风车递还给你，笑着说：“下次别再跑丢了。”原来你从那时起，就已经学会了如何错过一个人。

你继续翻页。

十五岁的冬天从纸上站了起来。教室窗外落着细雪，黑板上写着下节课的公式，你把练习册压在臂弯下，站在走廊尽头，明明只要再往前走一步，就能把那句准备了很久的话说出口。可你看见她和同学一起笑着转身，忽然觉得自己的心意像一张过于单薄的纸，既怕被风吹走，也怕被人当面看穿。于是你沉默着让她从身边经过，连名字都没喊。很多年后你一直以为，青春里的遗憾都该轻一点，可这一页告诉你，原来最久的回声正来自那些最小的退缩。`,
  },
  {
    id: 'chapter-04',
    title: '落笔',
    content: `最后一页是空白的。

空白页旁边放着一支笔，笔尖微亮，像在等一句迟到了太久的话。

你把手放在那支笔上，指尖碰到它的一刻，图书馆里所有书架都轻微震动了一下，像有无数沉睡的故事同时翻身。你忽然明白，这最后一页并不是让你许愿的地方。愿望总带着索取，而这里要你做的是选择，是承担，是把那些曾经错过的东西重新写进自己的人生。

最后你写下的，只是一行很简单的话。

不是愿望，而是一个约定。

你写：如果还能相遇，我会在下雨的黄昏，去去年错过的那个路口，站到最后一盏路灯熄灭之前。

那一行字落定的瞬间，笔尖仿佛扎进了某种无形的水面，整座图书馆荡开一圈又一圈的波纹。远处的书架开始变得透明，灯光像被风吹散的尘埃，木地板的纹理则一点点拉长，变成了潮湿街面的反光。

老人仍坐在前台，身影在逐渐消融的空间里显得格外平静。他没有阻止你，也没有祝福你，只在最后朝你轻轻点头，像一位负责看守门的人，终于把该归还的东西交还给了原主。`,
  },
]

const chapterTemplates = [
  {
    id: 'chapter-01',
    title: '第一章',
    content:
      '故事从一个极小的误会开始。主角并没有意识到，那天多看的一眼、迟到的一分钟，会在往后的日子里变成命运回头时最清晰的证据。',
  },
  {
    id: 'chapter-02',
    title: '第二章',
    content:
      '当线索逐渐靠近真相，人物之间的关系也开始摇晃。那些原本被藏起来的情绪，一点点从沉默里浮出水面。',
  },
  {
    id: 'chapter-03',
    title: '第三章',
    content:
      '每个人都以为自己在选择道路，后来才发现，是心里最不愿承认的那个念头，悄悄把人带到了这里。',
  },
  {
    id: 'chapter-04',
    title: '第四章',
    content:
      '结局并不急着到来。它更像一道缓慢亮起的光，让所有前面的伏笔和伤口都获得了新的解释。',
  },
]

const baseBooks: Omit<Book, 'id' | 'title'>[] = [
  {
    author: '林雾',
    description:
      '深夜误入一座神秘图书馆后，主角在三本书之间看见自己遗失的人生岔路，故事带着梦境感、悬疑感和柔软的情绪回声。',
    intro:
      '偏文学悬疑的中篇故事，用图书馆作为命运隐喻，适合做成首页主打样本和阅读器沉浸体验。',
    category: '悬疑 / 治愈',
    status: '连载中',
    wordCount: '12.8 万字',
    updateLabel: '昨夜更新',
    coverPalette: 'from-slate-900 via-emerald-900 to-amber-600',
    quote: '每个人一生只能来一次。',
    chapters: midnightChapters,
  },
  {
    author: '沈遥',
    description:
      '失眠电台每晚都会接到一通来自“明天”的来电，主持人开始在声音碎片里拼凑一场尚未发生的失踪案。',
    intro:
      '都市悬疑题材，适合强化站内的夜色气质，也方便后续扩充章节列表和相关推荐位。',
    category: '都市 / 悬疑',
    status: '已完结',
    wordCount: '24.3 万字',
    updateLabel: '完结典藏',
    coverPalette: 'from-sky-950 via-cyan-800 to-emerald-400',
    quote: '如果明天先打来电话，你会先相信谁？',
    chapters: chapterTemplates,
  },
  {
    author: '周枝',
    description:
      '一间只在黄昏营业的花店，替人保管没说出口的话。有人来买花，有人来赎回遗憾，也有人在香气里重新决定人生。',
    intro:
      '温柔治愈向故事，适合平衡书库的题材分布，也能展示更生活化的详情页氛围。',
    category: '治愈 / 都市',
    status: '连载中',
    wordCount: '18.6 万字',
    updateLabel: '2 小时前',
    coverPalette: 'from-rose-300 via-orange-200 to-stone-100',
    quote: '花会替人记住那些不敢开口的句子。',
    chapters: chapterTemplates,
  },
  {
    author: '梁川',
    description:
      '一列永远不会准点进站的旧火车，载着不同年代的乘客往返于记忆与现实之间，每节车厢都藏着一次没有完成的告别。',
    intro:
      '偏奇幻叙事，画面感强，适合做更有张力的封面卡片和详情页视觉延展。',
    category: '奇幻 / 群像',
    status: '已完结',
    wordCount: '31.2 万字',
    updateLabel: '站内热门',
    coverPalette: 'from-stone-800 via-amber-800 to-orange-500',
    quote: '有些列车不是送你到站，而是送你回头。',
    chapters: chapterTemplates,
  },
  {
    author: '顾言',
    description:
      '旧城区即将拆迁，记录员在整理居民口述史时，意外发现每个人都在反复提起一条从未出现在地图上的巷子。',
    intro:
      '现实感和谜团并存，适合作为“悬疑感但不惊悚”的推荐项。',
    category: '现实 / 悬疑',
    status: '连载中',
    wordCount: '20.1 万字',
    updateLabel: '今日更新',
    coverPalette: 'from-zinc-900 via-slate-700 to-yellow-500',
    quote: '地图会遗漏的，往往是最不该被忘记的路。',
    chapters: chapterTemplates,
  },
  {
    author: '夏时',
    description:
      '毕业前夕，五个朋友约定写下十年后的自己。十年后他们真的收到了回信，只是寄件人署名里多了一个已经失联的人。',
    intro:
      '青春群像和时间错位并行，详情页可以突出人物关系和章节时间线。',
    category: '青春 / 群像',
    status: '已完结',
    wordCount: '16.4 万字',
    updateLabel: '高收藏',
    coverPalette: 'from-indigo-500 via-sky-300 to-amber-100',
    quote: '原来长大，就是读懂当年没看完的信。',
    chapters: chapterTemplates,
  },
]

const palettes = [
  'from-slate-900 via-emerald-900 to-amber-600',
  'from-sky-950 via-cyan-800 to-emerald-400',
  'from-rose-300 via-orange-200 to-stone-100',
  'from-stone-800 via-amber-800 to-orange-500',
  'from-zinc-900 via-slate-700 to-yellow-500',
  'from-indigo-500 via-sky-300 to-amber-100',
]

const titles = [
  '午夜图书馆来信',
  '失眠电台',
  '黄昏花店',
  '慢站列车',
  '第七条旧巷',
  '十年后请回信',
  '月光档案室',
  '凌晨四点的海',
  '云层里的灯塔',
  '纸鹤停在雨里',
  '冬夜录音带',
  '星屑便利店',
  '未寄出的车票',
  '晚风里的证词',
  '流浪地图集',
  '无声告白簿',
  '夜航日记',
  '灰蓝色长街',
  '半梦咖啡馆',
  '回声邮局',
  '逆时针剧场',
  '河岸拾光人',
  '遗失物与春天',
  '风停在屋檐下',
]

export const mockBooks: Book[] = titles.map((title, index) => {
  const base = baseBooks[index % baseBooks.length]
  const suffix = String(index + 1).padStart(2, '0')

  return {
    ...base,
    id: `book-${suffix}`,
    title,
    coverPalette: palettes[index % palettes.length],
    chapters:
      index === 0
        ? midnightChapters
        : chapterTemplates.map((chapter, chapterIndex) => ({
            ...chapter,
            id: `chapter-${String(chapterIndex + 1).padStart(2, '0')}`,
            content: `${title}\n\n${chapter.content}`,
          })),
  }
})

export const PAGE_SIZE = 20

export function getPaginatedBooks(page: number) {
  const totalBooks = mockBooks.length
  const totalPages = Math.ceil(totalBooks / PAGE_SIZE)
  const safePage = Math.min(Math.max(page, 1), totalPages)
  const start = (safePage - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE

  return {
    books: mockBooks.slice(start, end),
    totalBooks,
    totalPages,
    currentPage: safePage,
  }
}

export function getBookById(bookId: string) {
  return mockBooks.find((book) => book.id === bookId)
}
