# 魔方图解

使用 Vite 和 Three.js 的中文三阶魔方学习工具，可构建为静态文件部署到 GitHub Pages。

- **记号指南**标注六个面，并展示随视角更新的 XYZ 坐标轴，支持拖拽观察、缩放和重置视角。
- **CFOP 公式库**包含 F2L、OLL、PLL 三组情况。选择情况后可以切换解法、逐步前进、后退或自动播放。

使用 `npm ci` 安装依赖，`npm run dev` 启动本地预览，`npm run build` 生成静态文件。

公式序列参考 [andyjudson/cfop](https://github.com/andyjudson/cfop/tree/main/cfop-app/public/data)。每个初始局面由第一种解法的逆序列生成，备选解法从同一个局面演示。F2L 的目标为右前槽，OLL 的目标为顶面朝向一致，PLL 的目标为各面颜色一致。


## 发布后维护公式

1. 在最新的 main 分支运行 `npm run dev`。打开本地公式详情页，添加或删除解法。使用原来的浏览器和本地地址可继续处理首次发布前保存的草稿。
2. 点击「导出待发布公式库」，把下载的 `published-solutions.json` 替换到 `src/core/published-solutions.json`。一次导出包含三个阶段的修改。空解法列表会保留局面。
3. 首次提交本项目的代码及 Pages 工作流后，日常更新只需提交这份数据文件。

```sh
git add src/core/published-solutions.json
git commit -m "更新 CFOP 公式库"
git push origin main
```

Pages 工作流部署成功后，访客刷新页面即可看到新版本。线上页面只展示仓库发布的数据。需要回退时，可以在 Git 中还原相应的数据提交并再次发布。
