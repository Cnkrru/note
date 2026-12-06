import { stat, lstat, access } from 'node:fs/promises'

const s = await stat('./manifest-1-系统元数据.md')
s.size        // 字节数
s.birthtime   // 创建时间
s.mtime       // 修改时间
s.atime       // 访问时间
s.ctime       // 元数据变更时间（注意不是创建时间）
s.mode        // 权限位，Unix 下 s.mode & 0o777
s.isDirectory()

console.log(s)
