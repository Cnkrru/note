import fs from 'node:fs'
import path from 'node:path'
import { header } from '../common/header.js'
import { footer } from '../common/footer.js'
import { backToTop } from '../common/bttBtn.js'
import { logo, navList } from '../../config/site.js'
import { IconToc } from '../icons/toc.icon.js'
import { docOutDir, assetTag } from '../../config/path.js'

/*
 * fn:侧边栏链接
 * des:把产物根目录下的相对地址换算成当前页面到它的相对地址
 * type:private
 * param:current 当前页面的相对地址
 * param:outRel 目标页面的相对地址
 * return：href 用的相对路径
 */
function docHref(current, outRel) {
    let rel = path.posix.relative(path.posix.dirname(current), outRel)
    return rel.startsWith('.') ? rel : `./${rel}`
}

/*
 * fn:是否含当前页
 * des:判断一个目录节点下面是否有当前页，用来决定侧边栏分组要不要默认展开
 * type:private
 * param:node 树节点
 * param:current 当前页面的相对地址
 * return：布尔值
 */
function hasCurrent(node, current) {
    if (!node.isDir) {
        return node.outRel === current
    }

    return node.children.some((child) => hasCurrent(child, current))
}

/*
 * fn:侧边栏列表
 * des:按文档树递归输出嵌套列表，目录节点是可折起的层级分组，默认收起，只有包含当前页的分组
 *      才默认展开；各分组互不影响
 * type:private
 * param:tree 文档树节点数组
 * param:current 当前页面的相对地址
 * return：侧边栏列表的 HTML 文本
 */
function docSide(tree, current) {
    let html = ''

    for (let node of tree) {
        if (node.isDir) {
            let open = hasCurrent(node, current) ? ' open' : ''
            html += `
                        <li class="doc-group">
                            <details class="doc-group-drawer"${open}>
                                <summary class="doc-group-title">${node.title}</summary>
                                <ul class="doc-list">${docSide(node.children, current)}
                                </ul>
                            </details>
                        </li>`
            continue
        }

        let active = node.outRel === current ? ' is-active' : ''
        html += `
                        <li><a class="doc-item${active}" href="${docHref(current, node.outRel)}">${node.title}</a></li>`
    }

    return html
}

/*
 * fn:本页目录
 * des:桌面端右侧常驻目录，取正文二三级标题；没有标题时整块不输出，正文自然占满右侧
 * type:private
 * param:headings 正文标题数组
 * return：本页目录的 HTML 文本，没有标题时为空串
 */
function docOutline(headings) {
    if (!headings.length) {
        return ''
    }

    let items = ''
    for (let item of headings) {
        items += `
                        <a class="doc-outline-item doc-outline-item-l${item.level}" href="#${item.id}">${item.text}</a>`
    }

    return `
            <aside class="doc-aside">
                <div class="doc-outline-bar">本页目录</div>
                <nav class="doc-outline-nav">${items}
                </nav>
            </aside>`
}

/*
 * fn:目录弹层
 * des:窄屏用悬浮按钮 + 原生 dialog 展示目录，和博客文章页同一套形式；没有标题时整块不输出
 * type:private
 * param:headings 正文标题数组
 * return：目录按钮与弹层的 HTML 文本，没有标题时为空串
 */
function docTocArea(headings) {
    if (!headings.length) {
        return ''
    }

    let items = ''
    for (let item of headings) {
        items += `
                <a class="doc-outline-item doc-outline-item-l${item.level}" href="#${item.id}">${item.text}</a>`
    }

    return `
    <button class="doc-toc-btn" type="button">${IconToc}</button>
    <dialog class="doc-toc-dialog">
        <div class="doc-toc-head">
            <span class="doc-toc-title">本页目录</span>
            <button class="doc-toc-close" type="button">×</button>
        </div>
        <nav class="doc-toc-list">${items}
        </nav>
    </dialog>`
}

/*
 * fn:文档页
 * des:左侧文档树、右侧本页目录，中间正文复用文章正文样式；两块在窄屏都收成吸顶折叠条
 * type:private
 * param:doc 单篇文档数据
 * param:tree 文档树
 * param:docEntry 文档入口地址
 * return：整页 HTML 文本
 */
function docPage(doc, tree, docEntry) {
    let prefix = '../'.repeat(doc.outRel.split('/').length - 1)
    let crumb = (doc.group ?? '').split('/').filter(Boolean).join(' / ') || '文档'

    // 窄屏顶栏放不下站内导航，把同样的链接挪到文档树浮层顶部
    let topNav = ''
    for (let item of navList) {
        let src = item.src === '/' ? docEntry : item.src
        topNav += `
                    <a class="nav-item" href="${prefix}${src}">${item.page}</a>`
    }

    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${doc.title} - ${logo}</title>
    <link rel="stylesheet" href="${prefix}css/theme.css?v=${assetTag}">
    <link rel="stylesheet" href="${prefix}css/init.css?v=${assetTag}">
    <link rel="stylesheet" href="${prefix}css/header.css?v=${assetTag}">
    <link rel="stylesheet" href="${prefix}css/footer.css?v=${assetTag}">
    <link rel="stylesheet" href="${prefix}css/content.css?v=${assetTag}">
    <link rel="stylesheet" href="${prefix}css/toast.css?v=${assetTag}">
    <link rel="stylesheet" href="${prefix}css/pages/doc.css?v=${assetTag}">
</head>
<body class="doc-body">
${header(prefix, docEntry, true)}
    <main class="main doc-layout">
        <div class="doc-main">
            <aside class="doc-side">
                <nav class="doc-side-topnav">${topNav}
                </nav>
                <nav class="doc-side-nav">
                    <ul class="doc-list">${docSide(tree, doc.outRel)}
                    </ul>
                </nav>
            </aside>
            <article class="doc">
                <div class="doc-crumb">${crumb}</div>
                <h1 class="doc-title">${doc.title}</h1>
                <div class="content">${doc.html}
                </div>
            </article>${docOutline(doc.headings)}
        </div>
    </main>${docTocArea(doc.headings)}
    <div class="doc-mask"></div>
${footer()}
${backToTop()}
    <script type="module" src="${prefix}js/theme.js?v=${assetTag}"></script>
    <script type="module" src="${prefix}js/search.js?v=${assetTag}"></script>
    <script type="module" src="${prefix}js/common.js?v=${assetTag}"></script>
    <script type="module" src="${prefix}js/pages/doc.js?v=${assetTag}"></script>
</body>
</html>
`
}

/*
 * fn:生成全部文档页
 * des:文档树里的相对地址形如 docs/前端/http/index.html，去掉 docs 前缀后落到 dist 同名目录
 * type:public
 * param:site 文档站数据，含平铺的 pages 与侧边栏用的 tree
 * return：无
 */
export function createDocPages(site) {
    let docEntry = site.pages[0]?.outRel ?? 'index.html'

    for (let doc of site.pages) {
        let outPath = path.join(docOutDir, doc.outRel.replace(/^docs\//, ''))
        fs.mkdirSync(path.dirname(outPath), { recursive: true })
        fs.writeFileSync(outPath, docPage(doc, site.tree, docEntry))
    }
}
