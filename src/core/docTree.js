import fs from 'node:fs'
import path from 'node:path'
import { mdParseFile, mdTitle } from './pkgplugins/mdParse.js'
import { getHeadings } from './pkgplugins/mdToHtml.js'
import { docSrcDir } from '../config/path.js'

/*
 * fn:排序用的名字比较
 * des:中文按拼音、数字按大小，避免 js-10 排在 js-2 前面
 * type:private
 * param:a 名字一
 * param:b 名字二
 * return：比较结果
 */
function byName(a, b) {
    return String(a).localeCompare(String(b), 'zh-CN', { numeric: true })
}

/*
 * fn:读单篇文档
 * des:解析 front matter 与正文，正文开头的一级标题去掉，标题统一由页面模板输出；
 *      同时抽出二三级标题给右侧目录，记下所在目录给搜索结果显示分组
 * type:private
 * param:filePath markdown 文件的绝对路径
 * param:outRel 产物根目录下的相对地址，形如 docs/前端/http/index.html
 * param:group 所在目录相对 content/docs 的路径
 * return：{ title, order, group, headings, html, outRel }
 */
function readDoc(filePath, outRel, group) {
    let { data, content, html } = mdParseFile(filePath)
    let body = html.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/, '')

    return {
        title: mdTitle(data, content, path.parse(filePath).name),
        order: data.order ?? Number.MAX_SAFE_INTEGER,
        group: group,
        headings: getHeadings(body).filter((item) => item.level >= 2 && item.level <= 3),
        html: body,
        outRel: outRel,
    }
}

/*
 * fn:扫描一个目录
 * des:递归读 content/docs，目录节点带子节点，文件节点只留标题与地址；排序时目录在前、
 *      文件按 order 升序，order 相同按名字自然序
 * type:private
 * param:dir 当前目录的绝对路径
 * param:relDir 相对 content/docs 的目录路径，根目录为空串
 * param:pages 文档页平铺数组，扫描过程中回填
 * return：当前目录的侧边栏节点数组
 */
function scanDir(dir, relDir, pages) {
    let dirs = []
    let docs = []

    for (let name of fs.readdirSync(dir)) {
        let full = path.join(dir, name)

        if (fs.statSync(full).isDirectory()) {
            let children = scanDir(full, path.posix.join(relDir, name), pages)
            // 空目录或目录里没有 markdown 时不占侧边栏
            if (children.length) {
                dirs.push({ isDir: true, title: name, children: children })
            }
            continue
        }

        if (!name.endsWith('.md')) {
            continue
        }

        let rel = path.posix.join(relDir, name).replace(/\.md$/, '.html')
        let doc = readDoc(full, `docs/${rel}`, relDir)
        pages.push(doc)
        docs.push({
            isDir: false,
            title: doc.title,
            order: doc.order,
            outRel: doc.outRel,
        })
    }

    dirs.sort((a, b) => byName(a.title, b.title))
    docs.sort((a, b) => a.order - b.order || byName(a.title, b.title))
    return dirs.concat(docs)
}

/*
 * fn:读整个文档站
 * des:文档树给侧边栏用，平铺的 pages 给逐页渲染用，两者出自同一次读盘
 * type:public
 * return：{ pages, tree }
 */
export function readDocSite() {
    let pages = []
    let tree = fs.existsSync(docSrcDir) ? scanDir(docSrcDir, '', pages) : []
    return { pages, tree }
}
