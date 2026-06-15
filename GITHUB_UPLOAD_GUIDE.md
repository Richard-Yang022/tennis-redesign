# 项目上传到 GitHub 完整指南

## 方法一：使用命令行（推荐）

### 1. 在本地初始化 Git 仓库

打开终端，进入项目目录：

```bash
cd d:\TREA\项目\tennis

# 初始化 Git 仓库
git init

# 添加所有文件到暂存区
git add .

# 提交（使用 -m 参数避免打开编辑器）
git commit -m "初始化网球装备图鉴项目 - 包含小程序前端和Node.js后端"
```

### 2. 在 GitHub 创建仓库

1. 打开 https://github.com/new
2. 填写仓库名称：`tennis-gear-guide`（或你喜欢的名字）
3. 选择 **Public**（公开）或 **Private**（私有）
4. **不要**勾选 "Initialize this repository with a README"
5. 点击 **Create repository**

### 3. 关联远程仓库并推送

在 GitHub 创建仓库后，复制页面上的命令（类似下面这样）：

```bash
# 添加远程仓库地址（替换 yourusername 为你的 GitHub 用户名）
git remote add origin https://github.com/yourusername/tennis-gear-guide.git

# 推送到 main 分支
git branch -M main
git push -u origin main
```

### 4. 输入 GitHub 凭据

- 如果提示输入用户名密码，输入你的 GitHub 用户名和 **Personal Access Token**（不是密码）
- 如果没有 Token，去 https://github.com/settings/tokens 创建一个

---

## 方法二：使用 VS Code 图形界面（更简单）

### 1. 初始化仓库

1. 打开 VS Code
2. 点击左侧的 **源代码管理** 图标（第三个图标，像分支一样）
3. 点击 **初始化仓库**

### 2. 提交代码

1. 在消息框输入：`初始化网球装备图鉴项目`
2. 点击 **提交** 按钮（✓）

### 3. 推送到 GitHub

1. 点击 **发布到 GitHub**
2. 选择 **Publish to GitHub public repository**（公开仓库）
3. 授权 VS Code 访问 GitHub
4. 等待上传完成

---

## 方法三：使用 GitHub Desktop（最简单）

1. 下载安装 GitHub Desktop：https://desktop.github.com/
2. 打开软件，登录 GitHub 账号
3. 点击 **File** → **Add local repository**
4. 选择你的项目文件夹 `d:\TREA\项目\tennis`
5. 点击 **Create a repository**
6. 填写描述，点击 **Create repository**
7. 点击 **Publish repository** 上传到 GitHub

---

## 常见问题解决

### 问题1：git commit 卡住/等待

**原因**：Git 默认会打开文本编辑器让你写提交信息

**解决**：使用 `-m` 参数直接写提交信息
```bash
git commit -m "你的提交信息"
```

### 问题2：提示 "Please tell me who you are"

**解决**：配置 Git 用户信息
```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱@example.com"
```

### 问题3：推送时提示权限不足

**解决**：使用 Personal Access Token
1. 去 https://github.com/settings/tokens
2. 点击 **Generate new token (classic)**
3. 勾选 **repo** 权限
4. 生成后复制 token
5. 推送时密码处输入这个 token

### 问题4：文件太大上传失败

**解决**：添加 .gitignore 忽略大文件
```bash
# 忽略 node_modules
echo "node_modules/" >> .gitignore
echo "uploads/" >> .gitignore
echo ".env" >> .gitignore

git add .gitignore
git commit -m "添加 gitignore"
```

---

## 验证上传成功

1. 打开浏览器访问：`https://github.com/yourusername/tennis-gear-guide`
2. 应该能看到所有代码文件
3. 包含：
   - `app.json`, `app.js`, `app.wxss`（小程序配置）
   - `pages/`（小程序页面）
   - `backend/`（后端代码）
   - `data/`（数据文件）

---

## 后续更新代码

以后修改代码后，执行：

```bash
# 查看修改状态
git status

# 添加修改的文件
git add .

# 提交
git commit -m "描述你的修改"

# 推送到 GitHub
git push
```

或者使用 VS Code：
1. 点击左侧源代码管理图标
2. 输入提交信息
3. 点击提交并推送
