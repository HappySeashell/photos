# HappySeashell Blog Photos

博客相册的独立图片仓库。图片与 Hexo 源码分开保存，博客通过 jsDelivr 加载图片，通过本仓库的 `photos.json` 获取相册分组和图片尺寸。

## 添加照片

1. 将新图片放入对应的四位年份目录，例如 `2026/`。
2. 使用博客专用的 Node.js 24 更新清单：

   ```powershell
   fnm exec --using=24.18.0 -- npm.cmd run album:update
   ```

3. 检查并提交照片与清单：

   ```powershell
   fnm exec --using=24.18.0 -- npm.cmd run album:check
   git add 2019 2020 photos.json
   git commit
   git push
   ```

提交其他年份时，将示例中的目录名替换为实际年份。CI 只验证清单，不会自动修改或提交文件。

## 缓存约定

- 不要用新内容覆盖已有图片文件；需要替换时使用新文件名，并删除旧文件。
- `photos.json` 是权威清单，由生成器完整重建，请勿手工编辑。
- 图片通过 `https://cdn.jsdelivr.net/gh/HappySeashell/photos@main/` 提供，清单优先从 GitHub Raw 读取。

## English

This repository stores the blog album separately from the Hexo source. Images are served through jsDelivr, while `photos.json` provides deterministic grouping and dimensions.

Add images to a four-digit year directory, run `npm run album:update` with Node.js 24.18.0, then commit the images and generated manifest together. CI verifies the manifest but never commits changes. Do not overwrite an existing image in place; use a new filename to avoid branch-cache ambiguity.
