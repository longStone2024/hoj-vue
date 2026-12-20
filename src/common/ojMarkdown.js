import { getSelectedOj } from '@/common/oj'

/** Prefix root-relative Markdown/HTML image URLs with the selected OJ base URL. */
export function rewriteRelativeMarkdownImageUrls(content) {
  const oj = getSelectedOj()
  if (!oj || typeof content !== 'string') return content || ''
  return content
    .replace(/(!\[[^\]]*\]\()\/(?!\/)/g, (match, prefix) => `${prefix}${oj}/`)
    .replace(/(<img\b[^>]*\bsrc\s*=\s*)(["'])\/(?!\/)([^"']*)\2/gi, (match, prefix, quote, path) => `${prefix}${quote}${oj}/${path}${quote}`)
}
