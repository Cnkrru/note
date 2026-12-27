# fs 文件系统

| 函数名 | 参数 | 作用 |
| --- | --- | --- |
| `readdirSync` | `path` | 读取目录，返回条目名数组 |
| `readFileSync` | `path`, `encoding` | 读文件，传 `'utf8'` 返回字符串，不传返回 Buffer |
| `writeFileSync` | `file`, `data` | 覆盖写入，不存在则创建 |
| `mkdirSync` | `path`, `{ recursive }` | 建目录，`recursive: true` 可建多级且目录已存在不报错 |
| `cpSync` | `src`, `dest`, `{ recursive }` | 复制文件或整个目录 |
