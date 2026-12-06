/* 站点配置：docs/ 目录即站点，按需修改，未写的字段使用默认值 */
export default {
  // 站点信息
  title: 'KruDoc',
  description:
    '个人技术笔记知识库，记录编程学习与工程实践，涵盖后端、前端、框架、硬件、计算机原理与操作系统等方向。',
  keywords: '技术笔记,前端,后端,硬件,操作系统,计算机,电气工程',
  copyright: `© ${new Date().getFullYear()} KruDoc`,
  siteUrl: 'https://blog.cnkrru.top',

  // 内容目录
  docsDir: 'docs',
  maxDepth: 8,

  // 顶栏导航
  nav: [
    { text: '首页', link: '/' },
    { text: '课表', link: '/post/课表.html' },
  ],

  // 仓库外链：url 留空时文章页隐藏「编辑」入口
  repo: { url: 'Cnkrru/note', branch: 'main', docsDir: 'docs' },
}
