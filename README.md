# Notes

个人技术笔记站点，架构与 [blog-v2](../blog/blog-v2) 一致，只保留首页与文档两种页面。

```sh
npm install
npm run build   # 生成静态站点到 dist/
```

## 目录

```txt
content/
    index/index.md      首页正文
    docs/               文档，目录层级即侧边栏层级
    public/             favicon 与图片，原样铺到产物根目录
src/
    cli/build.js        构建入口
    config/             路径与站点配置
    core/               markdown 渲染、文档树扫描、静态资源拷贝
    template/           首页与文档页模板
    assets/             样式与脚本，构建时整目录拷进 dist
```

## 写文档

- 在 `content/docs` 下新建 `.md`，文件放在哪个目录，侧边栏就出现在哪个分组里。
- 标题优先取 front matter 的 `title`，没写就用正文第一个一级标题，再没有就用文件名。
- 需要固定顺序时在 front matter 写 `order: 1`，数字小的靠前。
- 正文支持 `::: tip` / `::: info` / `::: warning` / `::: danger` 提示块。
