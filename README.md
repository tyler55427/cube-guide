# 魔方图解

使用 Codex，利用 Vite 和 Three.js 的中文三阶魔方学习工具，主要包含记号和公式两部分。

- **记号指南**：标注六个面，并展示随视角更新的 XYZ 坐标轴，支持拖拽观察、缩放和重置视角。
- **CFOP 公式库**：包含 F2L、OLL、PLL，选择情况后可以查看个人解法。

## 本地使用

- `npm ci` 安装依赖
- `npm run dev` 启动本地预览
- `npm run build` 生成静态文件

## 发布后维护公式

1. 在最新的 main 分支运行 `npm run dev`。打开本地公式详情页，添加或删除解法。
2. 返回 CFOP 局面总览，点击右上角的「导出待发布公式库」，把下载的 `published-solutions.json` 替换到 `src/core/published-solutions.json`。
3. 首次提交本项目的代码及 Pages 工作流后，日常更新只需提交这份数据文件。

```sh
git add src/core/published-solutions.json
git commit -m "更新 CFOP 公式库"
git push origin main
```
