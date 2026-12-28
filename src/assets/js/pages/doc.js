import { toastOpen } from '../toast.js'

/*
 * fn:图片灯箱
 * des:点正文图片把地址填进 dialog 大图并打开，点大图或遮罩关闭，Esc 交给 dialog 原生处理；
 *      包在链接里的图片保持原跳转，不拦截
 * type:private
 * return：无
 */
function lightboxInit() {
    let dialog = document.createElement('dialog')
    dialog.className = 'lightbox'

    let image = document.createElement('img')
    image.className = 'lightbox-img'
    dialog.appendChild(image)
    document.body.appendChild(dialog)

    document.addEventListener('click', (event) => {
        let target = event.target.closest('.content img')
        if (!target || target.closest('a')) {
            return
        }
        image.src = target.src
        image.alt = target.alt
        dialog.showModal()
        dialog.classList.add('is-open')
    })

    dialog.addEventListener('click', () => {
        dialog.close()
    })

    dialog.addEventListener('close', () => {
        dialog.classList.remove('is-open')
    })
}

/*
 * fn:代码复制
 * des:点顶栏的复制按钮，把该代码块的源码写入剪贴板，结果用右下角 toast 提示
 * type:private
 * return：无
 */
function copyInit() {
    let buttons = document.querySelectorAll('.code-block .code-copy')
    for (let i = 0; i < buttons.length; i++) {
        let button = buttons[i]
        button.addEventListener('click', () => {
            let code = button.closest('.code-block').querySelector('pre code')
            // 非 https 或局域网 http 下没有 clipboard，直接提示手动复制
            if (!navigator.clipboard) {
                toastOpen('error', '当前环境不支持自动复制，请手动选中复制')
                return
            }
            navigator.clipboard
                .writeText(code ? code.textContent : '')
                .then(() => {
                    toastOpen('success', '代码已复制')
                })
                .catch(() => {
                    toastOpen('error', '复制失败，请手动选中复制')
                })
        })
    }
}

// 右侧本页目录的条目
let outlineItems = document.querySelectorAll('.doc-outline-item')

/*
 * fn:目录高亮
 * des:观察正文各级标题，标题进入视口上部时把对应目录项标为当前章节
 * type:private
 * return：无
 */
function outlineInit() {
    if (!outlineItems.length) {
        return
    }

    let pairs = []
    for (let i = 0; i < outlineItems.length; i++) {
        let target = document.getElementById(outlineItems[i].getAttribute('href').slice(1))
        if (target) {
            pairs.push({ item: outlineItems[i], target: target })
        }
    }

    let observer = new IntersectionObserver(
        (entries) => {
            for (let i = 0; i < entries.length; i++) {
                if (!entries[i].isIntersecting) {
                    continue
                }
                for (let j = 0; j < pairs.length; j++) {
                    pairs[j].item.classList.toggle('is-active', pairs[j].target === entries[i].target)
                }
            }
        },
        { rootMargin: '0px 0px -70% 0px', threshold: 0 },
    )

    for (let i = 0; i < pairs.length; i++) {
        observer.observe(pairs[i].target)
    }
}

/*
 * fn:目录平滑滚动
 * des:点右侧目录项时滚到对应标题，而不是整页跳转；地址栏只换 hash，不新增历史记录
 * type:private
 * return：无
 */
function outlineScrollInit() {
    if (!outlineItems.length) {
        return
    }

    document.addEventListener('click', (event) => {
        let link = event.target.closest('.doc-outline-item')
        if (!link) {
            return
        }

        let id = link.getAttribute('href').slice(1)
        let target = document.getElementById(id)
        if (!target) {
            return
        }

        event.preventDefault()
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        history.replaceState(null, '', `#${id}`)
    })
}

// 文档树浮层与窄屏目录弹层
let docSide = document.querySelector('.doc-side')
let docMenuBtn = document.querySelector('.doc-menu-btn')
let docTocBtn = document.querySelector('.doc-toc-btn')
let docTocDialog = document.querySelector('.doc-toc-dialog')
let docMask = document.querySelector('.doc-mask')

/*
 * fn:抽屉开合
 * des:窄屏下文档树从左侧滑出，汉堡按钮切换成叉号，遮罩跟着淡入，同时锁住页面滚动
 * type:private
 * param:open 是否打开
 * return：无
 */
function drawerToggle(open) {
    docSide.classList.toggle('is-open', open)
    docMenuBtn.classList.toggle('is-open', open)
    if (docMask) {
        docMask.classList.toggle('is-open', open)
    }
    document.body.classList.toggle('is-lock', open)
}

/*
 * fn:抽屉事件
 * des:点汉堡开合；点遮罩、按 Esc、点文档树里任意链接都收起
 * type:private
 * return：无
 */
function drawerInit() {
    if (!docSide || !docMenuBtn) {
        return
    }

    docMenuBtn.addEventListener('click', () => {
        drawerToggle(!docSide.classList.contains('is-open'))
    })

    if (docMask) {
        docMask.addEventListener('click', () => drawerToggle(false))
    }

    docSide.addEventListener('click', (event) => {
        if (event.target.closest('a')) {
            drawerToggle(false)
        }
    })

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            drawerToggle(false)
        }
    })
}

/*
 * fn:目录弹层
 * des:窄屏点悬浮按钮用原生 dialog 打开目录；点关闭、点遮罩、点某一条、Esc 都会关掉
 * type:private
 * return：无
 */
function tocDialogInit() {
    if (!docTocBtn || !docTocDialog) {
        return
    }

    docTocBtn.addEventListener('click', () => {
        docTocDialog.showModal()
        docTocDialog.classList.add('is-open')
    })

    docTocDialog.addEventListener('close', () => {
        docTocDialog.classList.remove('is-open')
    })

    docTocDialog.addEventListener('click', (event) => {
        let hitClose = event.target.closest('.doc-toc-close')
        let hitItem = event.target.closest('.doc-outline-item')
        if (event.target === docTocDialog || hitClose || hitItem) {
            docTocDialog.close()
        }
    })
}

copyInit()
lightboxInit()
outlineInit()
outlineScrollInit()
drawerInit()
tocDialogInit()
