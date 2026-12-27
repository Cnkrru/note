import fs from 'node:fs'
import { header } from '../common/header.js'
import { footer } from '../common/footer.js'
import { backToTop } from '../common/bttBtn.js'
import { logo } from '../../config/site.js'
import { mdParseFile, mdTitle } from '../../core/pkgplugins/mdParse.js'
import { indexOutPath, indexSrcPath, assetTag } from '../../config/path.js'

/*
 * fn:首页外壳
 * des:与文档页同一套头部页脚，正文区单列铺满，样式对齐文档正文
 * type:private
 * param:title 页面标题
 * param:content 正文 HTML 文本
 * param:docEntry 文档入口地址
 * return：整页 HTML 文本
 */
function homePage(title, content, docEntry) {
    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - ${logo}</title>
    <link rel="stylesheet" href="css/theme.css?v=${assetTag}">
    <link rel="stylesheet" href="css/init.css?v=${assetTag}">
    <link rel="stylesheet" href="css/header.css?v=${assetTag}">
    <link rel="stylesheet" href="css/footer.css?v=${assetTag}">
    <link rel="stylesheet" href="css/content.css?v=${assetTag}">
    <link rel="stylesheet" href="css/toast.css?v=${assetTag}">
    <link rel="stylesheet" href="css/pages/home.css?v=${assetTag}">
</head>
<body>
${header('', docEntry)}
    <main class="main">
        <article class="home">
            <h1 class="home-title">${title}</h1>
            <div class="content">${content}
            </div>
        </article>
    </main>
${footer()}
${backToTop()}
    <script type="module" src="js/theme.js?v=${assetTag}"></script>
    <script type="module" src="js/search.js?v=${assetTag}"></script>
    <script type="module" src="js/common.js?v=${assetTag}"></script>
    <script type="module" src="js/pages/doc.js?v=${assetTag}"></script>
</body>
</html>
`
}

/*
 * fn:生成首页
 * des:读 content/index/index.md 渲染正文，正文开头的一级标题去掉，标题由页头输出
 * type:public
 * param:site 文档站数据，取第一篇文档当「文档」导航的入口
 * return：无
 */
export function createHomePage(site) {
    let { data, content, html } = mdParseFile(indexSrcPath)
    let title = mdTitle(data, content, logo)
    let body = html.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/, '')
    let docEntry = site.pages[0]?.outRel ?? 'index.html'

    fs.writeFileSync(indexOutPath, homePage(title, body, docEntry))
}
