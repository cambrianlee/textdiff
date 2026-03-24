# 文本比对工具 - TextDiff

一个简洁、高效的在线文本比对工具，参考 json.cn 的设计理念，专注于文本差异对比功能。

## ✨ 特性

- 🚀 **纯前端实现** - 所有处理在浏览器中完成，保护隐私
- ⚡ **即时比对** - 支持字符级和行级差异检测
- 🎨 **暗色模式** - 自动适配系统主题
- 📱 **响应式设计** - 完美适配移动端和桌面端
- ⌨️ **键盘快捷键** - Ctrl/Cmd + Enter 执行比对，Escape 清空
- 🔍 **差异统计** - 实时显示新增和删除的字符数
- 💾 **本地存储** - 自动记住暗色模式偏好

## 🚀 使用方法

### 在线使用

访问：[你的域名]

### 本地运行

```bash
# 克隆项目
git clone https://github.com/YOUR_USERNAME/textdiff.git
cd textdiff

# 直接用浏览器打开 index.html
# 或使用本地服务器
npx serve .
```

## 🛠️ 技术栈

- **前端框架**: 纯 JavaScript (Vanilla JS)
- **Diff 算法**: [diff](https://github.com/kpdecker/jsdiff) - Myers diff algorithm
- **部署**: Vercel / GitHub Pages

## 📦 部署

### Vercel 部署（推荐）

1. 将代码推送到 GitHub
2. 访问 [Vercel](https://vercel.com)
3. 导入项目，一键部署

### GitHub Pages 部署

1. 仓库设置 → Pages
2. 选择分支（通常为 main）
3. 访问 `https://username.github.io/textdiff`

## 🎯 功能说明

- **字符级对比**: 精确到字符的差异检测
- **逐行对比**: 按行进行差异对比
- **一键清空**: 快速清除所有内容
- **示例文本**: 帮助快速体验功能
- **复制功能**: 方便复制对比结果

## 📝 开发计划

- [ ] 支持文件上传（.txt, .json, .xml 等）
- [ ] 并排对比模式
- [ ] 导出对比报告（PDF/HTML）
- [ ] 历史记录功能
- [ ] 分享链接功能
- [ ] 多语言支持（英文、日文等）

## 📄 License

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**Star ⭐️ 如果这个项目对你有帮助**
