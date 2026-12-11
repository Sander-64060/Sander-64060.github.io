# Sander. · 个人主页 & Gemini 提示词工坊

> 在线访问：<https://Sander-64060.github.io/>

一个基于纯原生 **HTML5 + CSS3 + ES Modules JS** 构建的轻量级静态站点，融合个人主页与 Gemini 提示词工作台，零构建依赖，直接托管于 GitHub Pages。

## 核心功能

- **个人主页名片**：展示技术方向、关注领域、GitHub 入口与未来轻量小工具作品位。
- **Gemini 提示词卡片库**：
  - 预置 8 条通用模板（覆盖 Nano Banana 3 生图、无损局部改图、Gemini AI 写歌与轻量工具拆解）；
  - 支持分类切换、实时关键词检索（快捷键 `/`）、星标收藏与一键复制；
  - 支持在浏览器本地新建、编辑、删除自定义提示词（仅存储在本地 `localStorage`，不上传公开仓库），支持一键 JSON 导出备份与导入恢复。
- **双模式积木拼装器**：
  - **生图 / 改图拼装**：通过可视化标签组合画风、光线、镜头、细节与避坑约束，支持中文与中英混合强化版切换；
  - **AI 写歌风格拼装**：按曲风、乐器、人声情绪与节奏层次快速生成 Gemini 音乐提示词；
  - 生成结果支持一键复制或直接存入本地卡片库。
- **深浅双主题**：默认极简浅色工作台，支持一键切换深色暗夜模式并自动记住偏好。

## 本地预览与测试

使用 Node.js 运行核心逻辑单元测试（零外部依赖）：

```powershell
node --test tests/core.test.mjs
```

本地启动静态服务预览（需 Node.js 或 Python）：

```powershell
python -m http.server 8080
```

浏览器打开 `http://127.0.0.1:8080` 即可预览。

## 目录结构

```text
.
├── index.html          # 页面结构与交互模态框
├── styles.css          # 双主题视觉系统与响应式样式
├── assets/
│   └── favicon.svg     # 几何 SVG 站点徽标
├── js/
│   ├── data.js         # 预置提示词模板与拼装标签配置
│   ├── core.js         # 纯函数核心逻辑（检索、拼装、备份校验）
│   ├── storage.js      # 本地存储与 JSON 导入导出
│   └── app.js          # 页面渲染与事件控制
├── tests/
│   └── core.test.mjs   # Node 原生单元测试
└── .nojekyll           # GitHub Pages 纯静态发布标记
```
