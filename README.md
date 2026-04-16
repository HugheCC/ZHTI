# ZHTI · 甄嬛传人格测试

24 道题，5 分钟，测出你是后宫里的哪一位。

## 项目特点

- **纯前端单页**：无需后端、无需数据库、无需登录
- **24 道选择题**：4 个维度（黑化/纯良、野心/安分、清醒/深情、硬刚/装乖）
- **16 种角色人格**：每种都有专属台词、定位标签、性格解析、本命 CP、天敌克星
- **一键生成分享海报**：含二维码，可直接保存发朋友圈/小红书
- **分享链接自带结果**：通过 `?r=XXXX` 参数可直接打开对应结果页

## 文件结构

```
.
├── index.html    # 页面结构
├── styles.css    # 古风视觉样式
├── app.js        # 答题与结果逻辑
├── data.js       # 题目库 + 16 人格数据
└── README.md     # 本文档
```

## 本地预览

如果你有 Node.js：

```bash
npx serve .
# 或
npx http-server . -p 3000
```

然后浏览器打开 `http://localhost:3000`。

也可以直接双击 `index.html` 用浏览器打开（分享海报功能需要本地服务器才能正常截图，直接双击打开时 html2canvas 可能受限）。

## 部署上线（推荐 Vercel / Netlify）

### 方案 A：Vercel（免费 + 国内访问较快）

1. 把本文件夹推送到 GitHub
2. 登录 [vercel.com](https://vercel.com)，Import 这个仓库
3. Framework Preset 选 **Other**（纯静态 HTML）
4. 点击 Deploy，1 分钟后即可上线
5. 绑定自己的域名（可选）：在 Vercel Dashboard → Domains 里添加

### 方案 B：Netlify（同样免费）

1. 登录 [netlify.com](https://netlify.com)
2. 拖拽本文件夹到 Netlify 网站上传区域
3. 立刻获得 `.netlify.app` 域名

### 方案 C：Cloudflare Pages

1. 登录 [dash.cloudflare.com](https://dash.cloudflare.com)
2. Pages → Create a project → Upload assets
3. 拖拽本文件夹上传

## 自定义内容

### 修改题目

编辑 `data.js` 里的 `QUESTIONS` 数组。每道题两个选项，分别对应维度的两个方向：

- 黑化 ↔ 纯良：`H` / `L`
- 野心 ↔ 安分：`Y` / `A`
- 清醒 ↔ 深情：`Q` / `S`
- 硬刚 ↔ 装乖：`G` / `Z`

### 修改角色/人格

编辑 `data.js` 里的 `TYPES` 对象。Key 是 4 位字母组合（如 `HYQG`），对应 4 个维度的取值。

每个角色包含：
- `name`：角色名
- `role`：宫斗定位标签
- `emoji`：结果页表情
- `quote`：经典台词
- `short`：一句话总结
- `desc`：详细分析
- `cp` / `rival`：对应其他人格的 Key

### 修改二维码域名

结果页海报右下角会自动读取当前域名生成二维码。如果想固定成某个域名（如 `zhti.fun`），可修改 `app.js` 中 `renderQR` 函数里的链接。

## 技术依赖（CDN）

- [html2canvas](https://html2canvas.hertzen.com/)：生成海报截图
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)：生成分享二维码

## 版权与声明

本项目为粉丝二创娱乐作品，仅供学习交流使用。甄嬛传相关角色、台词版权归原著作权人所有。
