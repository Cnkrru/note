import { createHomePage } from '../template/pages/home.js'
import { createDocPages } from '../template/pages/doc.js'

/*
 * fn:生成全部页面
 * des:首页与文档页共用 build 里扫好的同一份文档数据，避免重复读盘
 * type:public
 * param:site 文档站数据，含平铺的 pages 与侧边栏用的 tree
 * return：无
 */
export function create(site) {
    createHomePage(site)
    createDocPages(site)
}
