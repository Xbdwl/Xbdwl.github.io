/**
 * 标题里如果写了公式，KaTeX 会输出两份（MathML + HTML），
 * 侧边栏目录取标题文字时就会重复成 "O(n!)O(n!)O(n!)"。
 * 这里把标题内的 MathML 副本去掉，只保留可见的一份。
 */
'use strict'

hexo.extend.filter.register('after_post_render', function (data) {
  if (!data || typeof data.content !== 'string') return data
  data.content = data.content.replace(
    /<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/g,
    function (match, level, attrs, inner) {
      const cleaned = inner.replace(/<span class="katex-mathml">[\s\S]*?<\/span>/g, '')
      return '<h' + level + attrs + '>' + cleaned + '</h' + level + '>'
    }
  )
  return data
})
