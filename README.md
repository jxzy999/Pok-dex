# 全国图鉴 · Pokédex

打开[在线图鉴](https://niraya.top/)或查看[超级喷火龙 X 的普通与异色对比](https://niraya.top/#pokemon/6/10034/compare)。首页可按编号、名称、属性和世代浏览 1,025 个物种，在详情卡里能切换形态、查看种族值和进化链。

网站是独立的静态页面。本地预览、数据来源、插画覆盖情况和部署方法见 [SITE.md](SITE.md)。

## 宝可梦图片爬取与生成工具

这是一个用于爬取宝可梦数据并生成超清宫格图片的Python工具集。

## 功能特性

- 🔍 **数据爬取**: 从52poke.com爬取完整的宝可梦列表数据
- 🖼️ **图片获取**: 自动下载每个宝可梦的官方绘图
- 📄 **HTML生成**: 生成美观的宝可梦图鉴HTML页面
- 🎨 **宫格布局**: 将宝可梦排列成整齐的宫格布局
- 📸 **超清截图**: 生成4:3比例的超清宫格图片
- 🔧 **多种模式**: 支持完整流程、仅生成宫格、仅生成图片等多种运行模式

## 文件说明

### 主要文件

- **`pokemon.py`** - 主程序，包含所有核心功能
- **`generate_pokemon_image.py`** - 图片生成演示脚本
- **`test_clefairy_image.py`** - 图片获取测试脚本

### 生成的文件

- **`pokedex.html`** - 原始宝可梦图鉴HTML文件
- **`pokedex_grid.html`** - 宫格布局HTML文件
- **`pokedex_grid_4k.png`** - 生成的超清宫格图片

## 环境要求

- Python 3.7+
- Chrome浏览器
- 稳定的网络连接

## 安装依赖

### 1. 创建虚拟环境（推荐）

```bash
# 创建虚拟环境
python3 -m venv venv

# 激活虚拟环境
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate
```

### 2. 安装Python依赖

```bash
pip install requests beautifulsoup4 selenium pillow webdriver-manager
```

### 3. 依赖说明

- **requests** - HTTP请求库
- **beautifulsoup4** - HTML解析库
- **selenium** - 浏览器自动化库
- **pillow** - 图片处理库
- **webdriver-manager** - ChromeDriver自动管理

## 使用方法

### 1. 完整流程（数据爬取 + HTML生成）

```bash
python3 pokemon.py
```

这将执行完整的流程：

- 爬取所有宝可梦数据
- 下载宝可梦图片
- 生成HTML图鉴文件
- 生成宫格布局文件

### 2. 仅生成宫格布局

```bash
python3 pokemon.py --grid-only
```

从现有的`pokedex.html`文件生成宫格布局。

### 3. 生成超清图片

#### 基本用法（默认设置）

```bash
python3 pokemon.py --generate-image
```

#### 自定义宫格尺寸

```bash
python3 pokemon.py --generate-image --size=400
```

#### 自定义输出文件名

```bash
python3 pokemon.py --generate-image --output=my_pokemon_grid.png
```

#### 组合参数

```bash
python3 pokemon.py --generate-image --size=500 --output=ultra_hd_pokemon.png
```

### 4. 使用演示脚本

```bash
python3 generate_pokemon_image.py
```

### 5. 测试图片获取功能

```bash
python3 test_clefairy_image.py
```

## 命令行参数详解

### pokemon.py 参数

| 参数                 | 说明         | 示例                                    |
| ------------------ | ---------- | ------------------------------------- |
| 无参数                | 执行完整流程     | `python3 pokemon.py`                  |
| `--grid-only`      | 仅生成宫格布局    | `python3 pokemon.py --grid-only`      |
| `--generate-image` | 生成超清图片     | `python3 pokemon.py --generate-image` |
| `--size=数值`        | 设置宫格尺寸（像素） | `--size=400`                          |
| `--output=文件名`     | 设置输出文件名    | `--output=my_grid.png`                |

### 宫格尺寸建议

- **300px**（默认）- 标准清晰度，文件大小适中
- **400px** - 高清晰度，推荐用于打印
- **500px** - 超高清晰度，文件较大
- **最小值**: 100px

## 输出文件说明

### HTML文件

- **pokedex.html** - 包含所有宝可梦的详细信息，支持搜索和筛选
- **pokedex_grid.html** - 宫格布局版本，适合生成图片

### 图片文件

- **pokedex_grid_4k.png** - 默认输出的超清宫格图片
- 图片比例：4:3
- 包含所有1025个宝可梦
- 自动优化网格布局以减少空白

## 常见问题

### 1. 依赖安装失败

```bash
# 升级pip
pip install --upgrade pip

# 使用国内镜像源
pip install -i https://pypi.tuna.tsinghua.edu.cn/simple requests beautifulsoup4 selenium pillow webdriver-manager
```

### 2. Chrome浏览器问题

确保已安装Chrome浏览器。webdriver-manager会自动下载匹配的ChromeDriver。

### 3. 网络连接问题

- 确保网络连接稳定
- 程序会自动重试失败的请求
- 如果某些图片下载失败，程序会继续执行

### 4. 图片生成失败

```bash
# 检查依赖
python3 -c "import selenium, PIL; print('依赖正常')"

# 检查Chrome
which google-chrome || which chromium-browser
```

### 5. 内存不足

生成超大尺寸图片时可能遇到内存问题：

- 减小宫格尺寸（如使用300px而不是500px）
- 关闭其他占用内存的程序

## 技术特性

- **多线程下载**: 使用线程池加速图片下载
- **智能重试**: 自动重试失败的网络请求
- **错误处理**: 完善的异常处理机制
- **进度显示**: 实时显示下载进度
- **内存优化**: 优化大图片处理的内存使用
- **自动布局**: 智能计算最佳网格布局

## 许可证

本项目仅供学习和研究使用。请遵守相关网站的使用条款。

## 更新日志

- 修复了图片底部边距问题
- 优化了网格布局算法
- 改进了错误处理机制
- 添加了更多命令行参数选项
