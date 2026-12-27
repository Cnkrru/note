# shiki

| 函数名 | 参数 | 作用 |
| --- | --- | --- |
| `createHighlighter` | `{ themes, langs }` | 创建高亮器，返回 Promise，需 `await` |
| `codeToHtml` | `code`, `{ lang, theme }` | 把源码转成带高亮样式的 HTML 字符串 |
