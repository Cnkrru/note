import fs from 'node:fs'
import { searchOutPath } from '../config/path.js'

/*
 * fn:生成搜索索引
 * des:把文档清单裁成检索需要的字段，写成 dist/search.json，页面加载后由前端建索引；
 *      分组取所在目录路径，搜到结果时能看出它在文档树的哪个位置
 * type:public
 * param:pages 文档页清单
 * return：无
 */
export function searchCreate(pages) {
    let docs = []
    for (let i = 0; i < pages.length; i++) {
        let page = pages[i]
        docs.push({
            id: page.outRel,
            url: page.outRel,
            title: page.title ?? '',
            group: (page.group ?? '').split('/').filter(Boolean).join(' / '),
        })
    }

    fs.writeFileSync(searchOutPath, JSON.stringify(docs))
}
