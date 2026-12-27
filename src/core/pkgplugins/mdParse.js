import fs from 'node:fs'
import matter from 'gray-matter'
import { mdToHtml } from './mdToHtml.js'

/*
 * fn:解析 markdown 文件
 * des:拆出 front matter 与正文，再把正文交给 mdToHtml 渲染；文件不存在时返回空结果
 * type:public
 * param:filePath markdown 文件的绝对路径
 * return：{ data, content, html }
 */
export function mdParseFile(filePath) {
    if (!fs.existsSync(filePath)) {
        return { data: {}, content: '', html: '' }
    }

    let { data, content } = matter(fs.readFileSync(filePath, 'utf8'))
    return { data, content, html: mdToHtml(content) }
}

/*
 * fn:文档标题
 * des:front matter 的 title 优先，其次正文首个一级标题，最后用传入的兜底名字
 * type:public
 * param:data front matter
 * param:content 未渲染的正文
 * param:fallback 兜底标题，一般是文件名
 * return：标题文本
 */
export function mdTitle(data, content, fallback = '') {
    if (data.title) {
        return data.title
    }

    let match = (content ?? '').match(/^\s*#\s+(.+)$/m)
    if (match) {
        return match[1].trim()
    }

    return fallback
}
