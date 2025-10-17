# 🚀 GitHub Pages 部署指南

## 📁 项目文件结构

```
空间计算家具设计软件/
├── dist/                    # 构建输出文件夹（上传到GitHub）
│   ├── assets/             # JS和CSS文件
│   ├── index.html          # 入口HTML
│   └── .nojekyll           # GitHub Pages配置
├── .github/
│   └── workflows/
│       └── deploy.yml      # 自动部署配置
├── AiDesignerPage.tsx      # AI设计器页面
├── App.tsx                 # 主应用组件
├── index.html              # 开发入口
├── vite.config.ts          # Vite配置
└── package.json            # 项目配置
```

## ✅ 已完成的配置

1. ✅ **Vite配置已更新** - 添加了 `base: './'` 用于相对路径
2. ✅ **构建脚本已创建** - `npm run build` 生成静态文件
3. ✅ **GitHub Actions已配置** - 自动部署工作流
4. ✅ **生产文件已构建** - `dist/` 文件夹包含所有静态资源

## 🌐 部署到GitHub Pages的步骤

### 方法1：手动部署（推荐快速测试）

1. **上传dist文件夹到GitHub仓库**
   ```bash
   # 如果还没有初始化Git仓库
   git init
   git add .
   git commit -m "Initial commit with built files"
   
   # 添加远程仓库（替换为您的仓库地址）
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git branch -M main
   git push -u origin main
   ```

2. **在GitHub仓库设置中启用Pages**
   - 进入仓库 Settings → Pages
   - Source 选择：GitHub Actions
   - 点击保存

3. **访问您的网站**
   - URL格式：`https://YOUR_USERNAME.github.io/YOUR_REPO/`
   - 等待1-2分钟部署完成

### 方法2：使用gh-pages分支（传统方法）

如果GitHub Actions不可用，可以使用gh-pages分支：

```bash
# 安装gh-pages工具
npm install --save-dev gh-pages

# 添加部署脚本到package.json
# "scripts": {
#   "predeploy": "npm run build",
#   "deploy": "gh-pages -d dist"
# }

# 执行部署
npm run deploy
```

## 🔧 如果页面显示空白，检查这些：

### 1. 检查GitHub Pages设置
- Settings → Pages → Source 设置为 "GitHub Actions"
- 确认Actions有执行权限（Settings → Actions → General）

### 2. 检查base路径配置
`vite.config.ts` 中的 base 配置：
```typescript
// 如果仓库名是 my-project
base: '/my-project/'  // 需要斜杠

// 如果是用户/组织的主页（如 username.github.io）
base: '/'
```

### 3. 检查构建输出
```bash
# 重新构建
npm run build

# 本地预览构建结果
npm run preview
```

### 4. 查看浏览器控制台
- 打开F12开发者工具
- 查看Console和Network标签
- 检查是否有404错误或路径错误

## 📝 获取您的临时域名

部署成功后，您的网站将在以下地址可访问：

```
https://YOUR_USERNAME.github.io/YOUR_REPO/
```

**例如：**
- 用户名：zhangsan
- 仓库名：furniture-design
- 访问地址：https://zhangsan.github.io/furniture-design/

## 🎯 快速命令参考

```bash
# 本地开发
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview

# 部署（如果使用gh-pages）
npm run deploy
```

## ⚠️ 注意事项

1. **API代理不可用**：GitHub Pages是静态托管，服务器端代理不会工作
2. **环境变量**：不要在前端暴露敏感的API密钥
3. **大文件**：避免上传超大文件，优化图片和资源
4. **缓存问题**：更新后可能需要强制刷新（Ctrl+F5）

## 💡 推荐的生产环境配置

对于需要API代理的应用，建议部署到：
- **Vercel** - 免费，支持服务器端功能
- **Netlify** - 免费，支持重定向和代理
- **Cloudflare Pages** - 免费，全球CDN

这些平台都支持从GitHub自动部署，并且可以处理您的API代理需求。

