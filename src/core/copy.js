import fs from 'node:fs'
import { cssOutDir, cssSrcDir, jsOutDir, jsSrcDir, miniOutPath, miniSrcPath } from '../config/path.js'

/*
 * fn:建目录
 * des:目录刚被删除时会短暂处于 delete-pending 状态，mkdir 会报 EPERM，等一会儿重试几次
 * type:private
 * param:dir 目标目录
 * return：无
 */
function ensureDir(dir) {
    for (let i = 0; i < 10; i++) {
        try {
            fs.mkdirSync(dir, { recursive: true })
            return
        }
        catch (error) {
            let end = Date.now() + 150
            while (Date.now() < end) {
                // 同步等一小会儿
            }
        }
    }

    throw new Error(`无法创建目录 ${dir}`)
}

/*
 * fn:拷贝静态资源
 * des:css、js 两个目录整棵复制到 dist，目录结构保持一致
 * type:public
 * return：无
 */
export function copy() {
    ensureDir(cssOutDir)
    fs.cpSync(cssSrcDir, cssOutDir, { recursive: true })

    ensureDir(jsOutDir)
    fs.cpSync(jsSrcDir, jsOutDir, { recursive: true })

    fs.copyFileSync(miniSrcPath, miniOutPath)
}
