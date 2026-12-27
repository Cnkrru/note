import path from 'node:path'

// 源码目录和输出目录
export const srcDir = path.dirname(import.meta.dirname)
export const outDir = path.join(import.meta.dirname, '..', '..', 'dist')

// 内容目录：首页与文档都放在仓库根目录的 content 下，与 src 平级
export const contentDir = path.join(srcDir, '..', 'content')
export const indexSrcPath = path.join(contentDir, 'index', 'index.md')
export const docSrcDir = path.join(contentDir, 'docs')

// 首页输出位置
export const indexOutPath = path.join(outDir, 'index.html')

// 文档输出目录：content/docs 下的目录层级原样映射到这里
export const docOutDir = path.join(outDir, 'docs')

// css 资源目录
export const cssSrcDir = path.join(srcDir, 'assets', 'css')
export const cssOutDir = path.join(outDir, 'css')

// js 资源目录
export const jsSrcDir = path.join(srcDir, 'assets', 'js')
export const jsOutDir = path.join(outDir, 'js')

// 搜索索引：构建期写进产物根目录，页面加载后再建索引
export const searchOutPath = path.join(outDir, 'search.json')

// minisearch 的浏览器端 ESM 产物，构建时原样拷进 dist/js，页面直接 import
export const miniSrcPath = path.join(srcDir, '..', 'node_modules', 'minisearch', 'dist', 'es', 'index.js')
export const miniOutPath = path.join(jsOutDir, 'minisearch.js')

// 每次构建换一个版本号拼在 css、js 链接后面，避免浏览器继续用旧缓存
export const assetTag = String(Date.now())
