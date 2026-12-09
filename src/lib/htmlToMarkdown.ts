/**
 * Small, deterministic HTML → Markdown converter used as an offline preview
 * when the live BizStack API is unreachable. Uses DOMParser (no script execution).
 */
export function htmlToMarkdown(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('script,style,noscript,iframe,template').forEach((n) => n.remove())
  const out = walk(doc.body, { list: [] })
  return out.replace(/\n{3,}/g, '\n\n').trim() + '\n'
}

interface Ctx { list: ('ul' | 'ol')[]; olIndex?: number[] }

function inline(text: string) {
  return text.replace(/\s+/g, ' ')
}

function walk(node: Node, ctx: Ctx): string {
  let s = ''
  node.childNodes.forEach((child) => {
    s += convert(child, ctx)
  })
  return s
}

function convert(node: Node, ctx: Ctx): string {
  if (node.nodeType === Node.TEXT_NODE) return inline(node.textContent ?? '')
  if (node.nodeType !== Node.ELEMENT_NODE) return ''
  const el = node as Element
  const tag = el.tagName.toLowerCase()
  const inner = () => walk(el, ctx).trim()

  switch (tag) {
    case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
      return `\n\n${'#'.repeat(Number(tag[1]))} ${inner()}\n\n`
    case 'p': case 'section': case 'article': case 'header': case 'footer': case 'main':
      return `\n\n${inner()}\n\n`
    case 'div':
      return `\n${inner()}\n`
    case 'br':
      return '  \n'
    case 'hr':
      return '\n\n---\n\n'
    case 'strong': case 'b': {
      const t = inner(); return t ? `**${t}**` : ''
    }
    case 'em': case 'i': {
      const t = inner(); return t ? `_${t}_` : ''
    }
    case 'del': case 's':
      return `~~${inner()}~~`
    case 'code':
      return el.parentElement?.tagName.toLowerCase() === 'pre' ? el.textContent ?? '' : `\`${el.textContent ?? ''}\``
    case 'pre': {
      const code = el.querySelector('code')
      const lang = (code?.className.match(/language-(\w+)/) ?? [])[1] ?? ''
      return `\n\n\`\`\`${lang}\n${(el.textContent ?? '').replace(/\n$/, '')}\n\`\`\`\n\n`
    }
    case 'blockquote':
      return `\n\n${inner().split('\n').map((l) => `> ${l}`).join('\n')}\n\n`
    case 'a': {
      const href = el.getAttribute('href') ?? ''
      const t = inner()
      if (!href || /^javascript:/i.test(href)) return t
      return `[${t || href}](${href})`
    }
    case 'img': {
      const src = el.getAttribute('src') ?? ''
      if (/^javascript:/i.test(src)) return ''
      return `![${el.getAttribute('alt') ?? ''}](${src})`
    }
    case 'ul': case 'ol': {
      const sub: Ctx = { list: [...ctx.list, tag], olIndex: [...(ctx.olIndex ?? []), 0] }
      let s = ''
      el.childNodes.forEach((c) => { s += convert(c, sub) })
      return ctx.list.length ? `\n${s}` : `\n\n${s}\n`
    }
    case 'li': {
      const depth = ctx.list.length - 1
      const kind = ctx.list[depth]
      let marker = '-'
      if (kind === 'ol' && ctx.olIndex) {
        ctx.olIndex[depth] += 1
        marker = `${ctx.olIndex[depth]}.`
      }
      return `${'  '.repeat(Math.max(depth, 0))}${marker} ${walk(el, ctx).trim()}\n`
    }
    case 'table': {
      const rows = Array.from(el.querySelectorAll('tr')).map((tr) =>
        Array.from(tr.children).map((c) => inline(c.textContent ?? '').trim().replace(/\|/g, '\\|')),
      )
      if (!rows.length) return ''
      const head = rows[0]
      const body = rows.slice(1)
      return `\n\n| ${head.join(' | ')} |\n| ${head.map(() => '---').join(' | ')} |\n${body.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n\n`
    }
    default:
      return walk(el, ctx)
  }
}
