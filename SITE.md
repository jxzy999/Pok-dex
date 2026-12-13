# 全国图鉴

[线上站点](https://niraya.top/) 使用 `site/` 里的静态文件。原来的 `pokedex.html`、`pokedex_grid.html` 和 Python 工具独立保留。没有服务端账号，收藏和视图偏好存放在当前浏览器中。详情地址可直接分享，例如 [伊布](https://niraya.top/#pokemon/133)。

## 本地预览

在 pokemon 目录运行以下命令，再打开 [本地预览](http://127.0.0.1:51327/)。

```sh
python3 -m http.server 51327 --bind 127.0.0.1 --directory site
```

搜索支持中文、英文和完整编号，包括 `#0025`。按 `/` 聚焦搜索框，只有一条结果时按回车打开。详情支持左右方向键切换、Esc 关闭和分支进化跳转。首批显示 40 个条目，距“加载更多”按钮约 600 像素时自动追加下一批，直至当前结果全部显示。插画按需加载，键盘用户和旧浏览器可使用按钮手动加载。

在详情卡里选择形态后，可以切换普通、异色和对比视图。示例为[超级喷火龙 X 对比](https://niraya.top/#pokemon/6/10034/compare)。网址会记录当前形态和视图。关闭卡片可返回原来的列表位置。开启系统的减少动态效果后，背景、光环和种族值条会静止。

## 详情卡场景

首次打开详情卡时加载 `site/habitats.js`。18 种属性共使用 45 张原创场景底图，每次按需加载当前场景。背景与精灵插画分别渲染。Canvas 绘制火焰、浪线、叶片、光波等动态效果，普通和异色对比共用同一个场景。

仅[标准形态喷火龙的普通视图](https://niraya.top/#pokemon/6)按需加载 `site/charizard.js`。参照项目原始宫格图中的喷火龙，用 Canvas 绘制振翅悬停、仰头咆哮、俯身喷火、挥爪前扑、甩尾五组动作。每组 3.2 秒，每轮随机播放全部五组。点击插画或「换动作」可提前切换。其他形态、异色、对比、开启减少动态效果或动作模块未加载时使用原插画。

选景优先使用形态专属设置，再使用相同主属性的物种设置，最后回退到主属性的默认场景。副属性叠加少量对应动效。场景是图鉴的美术选择，与游戏中的实际捕获地点无关。例如[小火龙](https://niraya.top/#pokemon/4)使用林间篝火，[喷火龙](https://niraya.top/#pokemon/6)使用熔岩火山，[超级喷火龙 X](https://niraya.top/#pokemon/6/10034)使用蓝焰山谷。

背景绘制上限约为每秒 30 次。切到后台或滚离可见区域后暂停，关闭或切换详情卡时释放绘制任务。修改选景规则后可用 Node.js 22.21 或更高版本运行 `node --test tools/habitats.test.mjs` 检查场景引用和形态切换。

## 数据与插画

- 编号和中文名来自项目原有的 `pokedex.html`。首页筛选、排序和收藏以 #0001 至 #1025 的默认形态为准。进化链展示物种关系，未区分所有地区形态和具体进化条件。
- 按快照中 `pokemon.csv` 的独立条目统计，224 个物种另有 326 个选项，共 1,351 个条目。包含地区形态、超级进化、超极巨化等。只有外观区别且没有独立条目的样式未纳入。世代沿用物种首次登场的世代。
- 1,347 个条目有普通插画，其中 1,340 个提供异色对比。4 个条目缺少两种插画，另有 7 个缺少异色插画。5 个条目缺少特性数据。缺图时禁用对应选项，特性缺少中文译名时显示英文。异色插画的收录与游戏中能否获得该异色无关。
- 英文名、分类、属性、世代、体型、特性、种族值和进化关系来自 [PokéAPI 数据快照](https://github.com/PokeAPI/pokeapi/tree/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv)。
- 插画来自 [PokéAPI sprites 的 official-artwork 目录](https://github.com/PokeAPI/sprites/tree/d7b009d97244ac1454f6ef44ed808ad5b9f8edab/sprites/pokemon/other/official-artwork)，使用 cwebp 编码。风景图 `site/valley.webp` 是生成的水彩背景。本站为非官方图鉴，宝可梦角色和插画权益归各自权利人所有。
- 详情卡的 `site/dial.webp` 和 `site/scenes/` 为生成的刻度环纹理和环境底图。普通和异色插画均来自上面的数据源。
- 使用 Python 3.9 或更高版本运行 `python3 tools/build_catalog.py` 可重建 `site/dex.json` 和 `site/forms.json`。指定 `--csv-dir` 可读取已下载的 CSV。加 `--art` 可配合 cwebp 补齐缺少的图片。站点运行无需 Python 和外部 API。

## 线上维护

网站只发布 `site/` 下的静态文件，包括 `art/`、`shiny/` 和 `scenes/` 三个图片目录。禁止将证书、密钥、部署配置和备份放入站点根目录。

- 网站目录为 `/opt/niraya/releases/`。Nginx 使用 `current` 相对软链接选择当前版本。更新静态内容时先上传到新子目录，在该目录运行 SHA-256 校验，再用同一文件系统的 `mv -T` 原子替换软链接。回滚时指向已验证的旧版本。无需重启 Nginx。
- `deploy/first-start.sh` 仅用于已备好初始站点、域名证书和配置的空环境。它会先检测端口、证书和 Nginx 配置，再在独立网络命名空间验证 HTTP 跳转、HTTPS 和静态内容。已有 `niraya-web` 时脚本会退出。
- `/opt/niraya/nginx.conf` 对应 `deploy/nginx.conf`。如需变更配置，应先用同镜像及挂载项在隔离环境检查，应用前还需确认 `docker exec niraya-web nginx -t` 成功。不要重启 Docker、服务器或其他服务。
- 定时调用 `/opt/niraya/renew.sh`，用 Certbot 和 HTTP-01 检查续期。只有证书发生变化并且证书链、域名、有效期、Nginx 配置均通过检查时，才会平滑重载 `niraya-web` 并回查证书。失败时查看 `journalctl -t niraya-renew`。
- Docker 镜像按摘要固定。升级 Nginx 或 Certbot 前应在隔离环境验证。
