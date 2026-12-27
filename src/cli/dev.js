import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { contentDir, outDir, srcDir } from '../config/path.js'

// 端口固定一个，方便浏览器书签
const port = Number(process.env.PORT ?? 5173)

// 静态文件类型，够用就行
const mimeType = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
}

// 所有挂着的浏览器标签页，构建完成后逐个推消息让它们刷新
let clients = []

/*
 * fn:通知刷新
 * des:向每个 EventSource 连接推一条消息，页面里的脚本收到后执行 location.reload
 * type:private
 * return：无
 */
function notifyReload() {
    for (let i = 0; i < clients.length; i++) {
        clients[i].write('data: reload\n\n')
    }
}

/*
 * fn:构建一次
 * des:另起一个 node 进程跑 build，避免常驻进程里缓存了模块；失败只打日志，不让监听退出
 * type:private
 * return：无
 */
function build() {
    let startTime = Date.now()
    let child = spawn(process.execPath, [path.join(srcDir, 'cli', 'build.js')], { stdio: 'inherit' })

    child.on('close', (code) => {
        if (code === 0) {
            console.log(`[DEV] 重建完成 ${Date.now() - startTime}ms`)
            notifyReload()
        }
        else {
            console.log(`[DEV] 构建失败，退出码 ${code}，改完文件会自动重试`)
        }
    })
}

/*
 * fn:读静态文件
 * des:把 URL 映射到 dist 里的文件，目录自动补 index.html，找不到就是 404
 * type:private
 * param:url 请求地址
 * return：{ file, data } 或 null
 */
function readAsset(url) {
    let pathname = decodeURIComponent(url.split('?')[0])
    let file = path.join(outDir, pathname)

    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        file = path.join(file, 'index.html')
    }
    if (!fs.existsSync(file)) {
        return null
    }

    return { file: file, data: fs.readFileSync(file) }
}

/*
 * fn:注入刷新脚本
 * des:开发时给每个 HTML 响应末尾塞一段监听 /__dev 的脚本，文件一改就整页刷新，模板不用改
 * type:private
 * param:data HTML 原始内容
 * return：注入后的 HTML 文本
 */
function injectReload(data) {
    let html = data.toString('utf8')
    let script = `
    <script>
        new EventSource('/__dev').onmessage = () => location.reload()
    </script>
`
    if (html.includes('</body>')) {
        return html.replace('</body>', script + '</body>')
    }
    return html + script
}

let server = http.createServer((req, res) => {
    // 刷新通道：长连接，一直挂着等构建完成
    if (req.url === '/__dev') {
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
        })
        res.write('\n')
        clients.push(res)
        req.on('close', () => {
            clients = clients.filter((item) => item !== res)
        })
        return
    }

    let asset = readAsset(req.url)
    if (!asset) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('404 ' + decodeURIComponent(req.url))
        return
    }

    let type = mimeType[path.extname(asset.file)] ?? 'application/octet-stream'
    if (type.startsWith('text/html')) {
        res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' })
        res.end(injectReload(asset.data))
        return
    }

    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' })
    res.end(asset.data)
})

/*
 * fn:监听目录
 * des:src 与 content 任一文件变动就防抖重建，dist 是构建产物不监听
 * type:private
 * return：无
 */
function watch() {
    let timer = null
    let onChange = (fileName) => {
        console.log(`[DEV] 变动 ${fileName ?? ''}`)
        clearTimeout(timer)
        timer = setTimeout(build, 150)
    }

    fs.watch(srcDir, { recursive: true }, (event, fileName) => onChange(fileName))
    fs.watch(contentDir, { recursive: true }, (event, fileName) => onChange(fileName))
}

server.listen(port, () => {
    console.log(`[DEV] 预览地址 http://localhost:${port}`)
    build()
    watch()
})
