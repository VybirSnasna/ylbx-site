# 《压力变形记》线上站

黄昏收藏家 · 心理健康教育游戏配套网站（静态站，支持离线安装）

## 目录结构

```
官网/
├── index.html          首页
├── experience.html     在线体验（单人版四轮会诊）
├── gallery.html        卡牌图鉴（39 张卡 + 档案卡）
├── host.html           主持模式（大屏计时 + 台词提示 + 全屏投影 + 打印包）
├── feedback.html       试玩反馈表（本地收集，可导出 CSV）
├── about.html          关于作品（设计故事、理论、团队、试玩数据）
├── manifest.webmanifest  PWA 清单
├── sw.js               离线缓存 Service Worker
├── css/
│   ├── site.css        全站样式
│   └── host-feedback.css  主持模式与反馈表样式
├── js/
│   ├── cards-data.js   全部卡面文字（改卡就在这里改）
│   ├── experience.js   体验流程逻辑
│   ├── gallery.js      图鉴翻转与筛选
│   ├── archive-canvas.js  档案卡图片生成（Canvas）
│   ├── host.js         主持模式计时与轮次
│   ├── feedback.js     反馈表收集与导出
│   └── site.js         导航高亮、滚动渐显、PWA 注册
└── assets/
    ├── cards/          卡牌正反面图片（来自实体卡电子版）
    ├── icons/          PWA 图标
    ├── manual/         说明书预览图
    └── print/          打印包 PDF（说明书 / 卡牌正反面 / 档案卡 / 单卡 A4 打印包）
```

## 本地打开

- 直接双击 `index.html` 即可（Chrome / Edge / Firefox），所有功能离线可用。
- 或本地服务器（推荐；PWA 只在 localhost / https 生效）：
  ```
  python -m http.server 8123
  ```
  然后访问 http://127.0.0.1:8123/

## 现场带活动怎么用

1. 笔记本连投影，打开 `host.html`；
2. 按 <b>空格</b> 推进轮次，<b>S</b> 开始/暂停计时，<b>R</b> 重置本轮，<b>F</b> 或"投影全屏"隐藏页面装饰；
3. 需要打印卡牌时，在主持模式右侧"打印包"里下载 PDF；单卡打印包选 A4、双面"长边翻转"，按四角标记裁切；
4. 活动结束后，让同学打开 `feedback.html` 填反馈；同一台设备"一人一提交"，带队同学点"导出已收集数据"得到 CSV。

## PWA 离线安装

部署到 https 后（Vercel / GitHub Pages 均可），浏览器会出现"安装"；装到桌面后整站离线可用，适合教室没网的情况。`file://` 直接打开时不注册 Service Worker，属正常。

## 部署（可选）

纯静态站，可直接拖到以下任意平台，几分钟上线：

- Vercel：新建项目 → 上传文件夹 → 自动得到 https 链接
- Netlify：拖拽文件夹即可
- GitHub Pages：推到仓库 → Settings → Pages

部署后把链接放进期末展示 PPT 和提交材料清单（作为"其他辅助材料"）。

## 常用修改

| 想改什么 | 去哪里改 |
|---|---|
| 卡牌文字（透镜、句式、资源、事件、随机事件） | `js/cards-data.js` |
| 团队名单与贡献率 | `about.html` 的"团队与分工"表格 |
| 试玩数据 | `about.html` 的"试玩数据"表格 |
| 首页文案、流程条 | `index.html` |
| 配色、字体、间距 | `css/site.css` 顶部 `:root` 变量 |

## 数据与隐私

- 在线体验中的文字只保存在浏览器 `localStorage`，不上传任何服务器；
- "下载档案卡"在本地生成 PNG；
- 页面无统计、无追踪代码。

## 版本规划

- 当前：首页 + 在线体验 + 卡牌图鉴 + 主持模式 + 反馈表 + 关于作品，支持 PWA 离线安装
- 下一步：主持模式接入手机遥控（需后端）
- v2（设想）：多人房间（扫码进房、主持人投屏）

## 安全边界

本游戏与网站用于心理健康教育，**不替代心理咨询或诊断**。求助渠道见"关于作品"页"边界与求助资源"。
