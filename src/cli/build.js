import fs from 'node:fs'
import path from 'node:path'
import { outDir } from '../config/path.js'
import { copy } from '../core/copy.js'
import { create } from '../core/create.js'
import { Log } from '../core/log.js'
import { readDocSite } from '../core/docTree.js'
import { searchCreate } from '../core/search.js'

/*
 * fn:清理产物
 * des:只删文件、不删目录本身：Windows 上删除仍被占用的目录会卡成 delete-pending，
 *      之后连 mkdir 都会 EPERM；单个文件删不掉就跳过，后面直接覆盖写
 * type:private
 * param:dir 要清理的目录
 * return：无
 */
function clean(dir) {
    if (!fs.existsSync(dir)) {
        return
    }

    let entries = []
    try {
        entries = fs.readdirSync(dir)
    }
    catch (error) {
        return
    }

    for (let name of entries) {
        let full = path.join(dir, name)
        let stat = null
        try {
            stat = fs.statSync(full)
        }
        catch (error) {
            continue
        }

        if (stat.isDirectory()) {
            clean(full)
            continue
        }

        try {
            fs.rmSync(full, { force: true })
        }
        catch (error) {
            // 被占用的文件留着，等下覆盖写
        }
    }
}

/*
 * fn:建产物目录
 * des:同 copy 里那份逻辑，产物根目录也可能刚被删成 delete-pending，重试几次再报错
 * type:private
 * return：无
 */
function ensureOutDir() {
    for (let i = 0; i < 10; i++) {
        try {
            fs.mkdirSync(outDir, { recursive: true })
            return
        }
        catch (error) {
            let end = Date.now() + 150
            while (Date.now() < end) {
                // 同步等一小会儿
            }
        }
    }

    throw new Error(`无法创建目录 ${outDir}`)
}

/*
 * fn:入口
 * des:先清空产物目录，再拷静态资源，随后生成首页与全部文档页，最后写搜索索引并输出耗时
 * type:private
 * return：无
 */
function main() {
    let startTime = Date.now()

    clean(outDir)
    ensureOutDir()
    copy()

    let site = readDocSite()
    create(site)
    searchCreate(site.pages)

    Log.info(`此次构建耗时${Date.now() - startTime}ms`)
}

main()
