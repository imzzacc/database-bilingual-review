# 数据库双语伴读

[打开三天复习计划](https://imzzacc.github.io/database-bilingual-review/#home) · [下载离线版](https://github.com/imzzacc/database-bilingual-review/archive/refs/heads/main.zip)

按课件页码阅读英文原页和中文讲解，共 9 份课件、580 页，含 5 张隐藏页、300 个词条和 20 道自编英文练习。首页按三天安排复习时间。网页版按需加载原图，适合在电脑和手机上看。

## 一起复习

- [第 1 章第 3 页，四个基本概念](https://imzzacc.github.io/database-bilingual-review/#page=3)
- [第 3 章第 66 页，用 NOT EXISTS 表达“选齐所有课程”](https://imzzacc.github.io/database-bilingual-review/#page=216)
- [第 8 章第 43 页，手算属性闭包](https://imzzacc.github.io/database-bilingual-review/#page=526)
- [第 1 道英文练习](https://imzzacc.github.io/database-bilingual-review/#quiz=1)

点“分享本页”或“分享本题”即可复制直达链接。链接里只有位置，已读页、待复习标记和答案保存在各自的浏览器中。

| 时间 | 复习范围 | 页数 |
|---|---|---|
| 第一天 | 第 1、2、6 章和第 3 章第 1 至 42 页 | 192 |
| 第二天 | 第 3 章第 43 至 89 页、第 4、5 章 | 185 |
| 第三天 | 第 7、8、13–14 章 | 203 |

左右方向键翻页，空格切换中文，M 标记待复习，斜杠打开搜索。原页为静态画面，可点击放大。第 1 章第 46、56 页默认显示提取文字，图表和公式以原课件为准。

## 本地运行和修改

下载 ZIP 后完整解压，用现代浏览器打开根目录的 `index.html`，保留其余文件与目录。无须安装依赖或登录。也可以在项目根目录运行 `python -m http.server 8000`，访问 `http://localhost:8000/`。

| 文件 | 用途 |
|---|---|
| `index.html` | 页面结构和弹窗 |
| `styles.css` | 样式和移动端布局 |
| `app.js` | 阅读、搜索、标记、分享和自测 |
| `content.js` | P 为逐页笔记，C 为章节索引，V 为词表，Q 为自测 |
| `slides/` | 001.png 至 580.png，与全课页序一一对应 |

修改讲解时编辑 `content.js` 的对应条目。内容索引从 0 开始，网址的全课页号从 1 开始。部署为静态网站时保留相对路径。如迁移站点，请把 `app.js` 中用于离线分享的 `shareBase` 改成自己的网址。

## 资料说明

课程原页由太原理工大学降爱莲老师主讲，包含《Database System Concepts》教材配套内容。原作者与教材的署名保留在原页中。中文讲解、词表和自测用于复习，自测题为另编练习。课件及教材内容的权利归相应权利人所有。
