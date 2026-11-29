# 呼麦发声剖面 · Khoomei Cutaway

一个可交互的图瓦呼麦（Khoomei / Sygyt / Kargyraa）发声原理剖面图：拖动舌尖、舌根和嘴唇，看声道形状怎样把声带的一个泛音挑出来，变成浮在低音上的哨音。界面支持中文、English、日本語、Тыва。

An interactive midsagittal cutaway of Tuvan throat singing. Drag the tongue tip, tongue root and lips to see how the vocal tract merges F2 and F3 into one sharp resonance that picks a single harmonic out of the drone. UI in Chinese, English, Japanese and Tuvan.

**在线体验 / Live demo:** https://fingerliu.github.io/khoomei-cutaway/

[![screenshot](docs/screenshot.png)](https://fingerliu.github.io/khoomei-cutaway/)

## 打开 / Run

在线版：https://fingerliu.github.io/khoomei-cutaway/

本地使用时，`index.html` 是单个自包含文件，直接用浏览器打开即可，不需要服务器或构建。

Online: https://fingerliu.github.io/khoomei-cutaway/

Locally, `index.html` is self-contained. Open it in a browser; no server or build step is needed.

## 页面里有什么 / What's in it

- **声道剖面**：舌尖、舌根、唇三个可拖动的点；亮区是被聚焦泛音在声道里的声压驻波，圆环标出正在振动的声源。
- **四种风格**：普通元音（按界面语言显示该语言的元音）、呼麦、西奇、卡基拉。
- **频谱**：各次泛音与声道传递函数，显示聚焦的是第几泛音、比相邻泛音高多少 dB，以及 e<sub>R</sub> 聚焦度。
- **面积函数**：沿声道的截面积，标出 MRI 文献里两个收紧点的位置范围。
- **喉部慢动作**：声带与室带在普通、挤压、卡基拉三种嗓音下的配合。
- **发声**：按计算出的频谱逐个泛音加法合成，可以直接听。

## 模型 / Model

- 声道：88 段 × 0.2 cm 的一维声管，逐频率求唇端与声门的体积速度比；损耗按 Sondhi & Schroeter (1987) 的黏滞与软壁项。
- 声源：参数化声门气流脉冲（普通 / 挤压 / 卡基拉半频）。
- 选「旋律泛音」时，程序同时调节舌根口径与唇口，找出让该泛音最突出的组合。

这是示意模型：面积函数和舌头轮廓不是照 MRI 描的；没有模拟梨状窝、鼻腔和三维形状；元音的目标共振峰是通用参考值，不是各语言的实测数据；图瓦语译文未经母语者校对。

This is a schematic model. The area functions and tongue outline are not traced from MRI; piriform sinuses, the nasal tract and 3-D shape are not modelled; vowel targets are generic reference values; the Tuvan translation has not been reviewed by a native speaker.

## 目录 / Layout

| 文件 | 作用 |
|---|---|
| `index.html` | 构建好的页面 |
| `template.html` | 页面结构、样式和交互代码 |
| `core.js` | 声学核心：面积函数、传递函数、声门源、聚焦搜索 |
| `i18n.js` | 四种语言的文字 |
| `tables.json` | 预先算好的聚焦参数表（呼麦、西奇） |
| `vowels_all.json` | 中文、英文、图瓦语元音口形的拟合结果（日语口形直接写在 `template.html` 的 `VPAR` 里） |
| `tools/build.py` | 把 `core.js`、`tables.json`、`i18n.js` 填进 `template.html`，生成 `index.html` |
| `tools/bake.js` | 重新计算 `tables.json` |
| `tools/fit_all.js` | 重新拟合元音口形 |

修改后重新生成：

```sh
node tools/bake.js      # 改了 core.js 或预设时
python3 tools/build.py
```

## 参考文献 / References

- Bergevin C. et al. (2020). Overtone focusing in biphonic Tuvan throat singing. *eLife* 9:e50476. https://elifesciences.org/articles/50476
- Levin T. & Edgerton M. (1999). The Throat Singers of Tuva. *Scientific American* 281(3).
- Adachi S. & Yamada M. (1999). An acoustical study of sound production in biphonic singing, Xöömij. ATR TR-H-0265.
- Sakakibara K. et al. (2002). Observation of laryngeal movements for throat singing. ASA lay-language paper.
- Lindestad P.-Å. et al. (2001). Voice source characteristics in Mongolian “throat singing”. *Journal of Voice* 15(1):78–85.
- Bailly L., Henrich N. & Pelorson X. (2010). Vocal fold and ventricular fold vibration in period-doubling phonation. *JASA* 127(5):3212–3222.
- Grawunder S. (2009). *On the Physiology of Voice Production in South-Siberian Throat Singing*. Frank & Timme.
- Sondhi M. M. & Schroeter J. (1987). A hybrid time-frequency domain articulatory speech synthesizer. *IEEE Trans. ASSP* 35(7).

图示方式受 Jameson Hodge 的 [CHIMERA](https://www.chimera.audio/) 启发，未使用其代码。

The visual layout was inspired by Jameson Hodge's [CHIMERA](https://www.chimera.audio/); no code from it is used.

## License

MIT
