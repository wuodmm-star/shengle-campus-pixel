# 像素盛乐校区

内蒙古师范大学盛乐校区的像素风三维地图。按真人比例搭建（1 格 = 1 米，眼睛离地 1.65 米），可以第一人称走进去，也可以从高处看；春夏秋冬随时切换，时间也能拖。

### [⬇ 国内下载（Gitee）](https://gitee.com/aguda-mu/shengle-campus-pixel/releases/download/latest/shengle-campus-pixel.html) · [GitHub 下载](https://github.com/wuodmm-star/shengle-campus-pixel/releases/latest/download/shengle-campus-pixel.html)

两个链接是同一个文件，5.9 MB，下载后双击就能看，不用登录。

![秋天傍晚的钟楼](docs/tower.jpg)

| | |
|---|---|
| ![图书馆](docs/library.jpg) | ![行知楼院子的木桥](docs/bridge.jpg) |
| ![东操场](docs/field.jpg) | ![北门](docs/gate.jpg) |
| ![从高处看](docs/bird.jpg) | ![冬天，雪地里的车辙](docs/snow.jpg) |
| ![冬天的师盛湖](docs/lake.jpg) | ![图书馆南门台阶上的雪](docs/steps.jpg) |

## 怎么打开

1. 下载这个文件：[国内（Gitee）](https://gitee.com/aguda-mu/shengle-campus-pixel/releases/download/latest/shengle-campus-pixel.html) 或 [GitHub](https://github.com/wuodmm-star/shengle-campus-pixel/releases/latest/download/shengle-campus-pixel.html)。
2. 双击打开。只有这一个文件，不用装东西，也不用联网。
3. 等 10 秒左右，慢一点的电脑要半分钟。楼、树和影子都是当场算出来的。

请用新版 Edge 或 Chrome 打开。如果提示找不到显卡，在浏览器设置里打开“图形加速”，再打开一次。

### 电脑配置低也能跑

画面分四档。第一次打开时，地图会先试一下这台电脑有多快，自动选一档；走着走着变慢，还会自动降档。也可以自己点右上角的“画面”换。

| 档位 | 适合 | 实测每秒画面数 |
|---|---|---|
| 省电 | 老电脑、办公本 | 190～310 |
| 流畅 | 普通笔记本 | 200～240 |
| 标准 | 较新的笔记本 | 60～80 |
| 精细 | 有独立显卡的电脑 | 40～45 |

数字是在一台没用独立显卡的笔记本上测的（AMD 780M，画面 1600×900，不限帧）。很老的电脑没有实测过，按性能推算，“省电”档每秒大约 30 张。

| 操作 | 按键 |
|---|---|
| 走路 / 跑 / 跳 | `W A S D` / `Shift` / 空格 |
| 转头 | 点一下画面，再动鼠标 |
| 走得更快 | `F` |
| 藏起按钮 | `H` |
| 从高处看 | 右上角“俯瞰”；拖动平移，滚轮远近，右键旋转，双击地面就站到那里 |

## 里面有什么

- **照实拍改的楼和院子**：图书馆、行知楼、理工楼、钟楼、北门、群鸿餐厅、宿舍区、体育馆和东操场、师盛湖一带等。每一处都先算出照片是在哪里拍的，量出尺寸，再建成三维模型；没有把照片贴上去。
- **四季**：树叶、草地、落叶和天空都会变。
- **有厚度的积雪**：雪堆在台阶、石头、屋顶和树枝上，路上有车辙，湖面结冰；人走在雪上，不是一层白颜色。第一次点“冬”要等十几秒，雪才慢慢积起来。
- **光影**：太阳按真实位置走，影子逐条光线计算；晚上窗户和路灯会亮。
- **有厚度的云**：低处的团云、中间的薄云、高处的丝状云，会随风飘。

## 准不准

- 楼和路的位置来自卫星图，尺寸来自照片，高度是估算的。
- 照片没拍到的墙面和院子，是按卫星图或对称关系推测的。
- 有几栋新楼的名字没有查到，标的是描述，不是正式名称。
- 这是个人作品，不是学校官方地图，请不要用来测量或导航。

## 自己拼一遍

需要 Node.js 和 Python 3：

```sh
cd src
npm ci
sh build.sh      # 生成上一级的 index.html
```

| 文件夹 | 内容 |
|---|---|
| `src/app` | 程序：走路、画面、四季、云、建模用的零件 |
| `src/engine` | Texel Splatting 引擎 |
| `src/data` | 从卫星图描出来的地面、楼的轮廓、树的位置（不含卫星图本身） |
| `parts` | 一栋一栋的楼和院子 |

## 用到的开源作品

- 画面引擎：[Texel Splatting](https://github.com/dylanebert/texel-splatting)，© 2026 Dylan Ebert，MIT 许可，见 [`src/engine/LICENSE`](src/engine/LICENSE)
- 路上的人：[Quaternius](https://quaternius.com) 的 Ultimate Modular Men / Women，CC0

其余部分 © 2026 wuodmm-star。
