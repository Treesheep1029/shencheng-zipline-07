# 申城飞索 07 · 环境与动作音效

2026 年 12 月 27 日用项目的 `vibe-motion/sound` 从 Freesound 检索。本次采用的 9 份素材均为 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。表中下载量、五星均分和评分人数为检索时的快照。许可只涵盖这 9 个音源，原有音乐、语音和其他音效不在此列。

| 游戏文件 | Freesound ID 与原作 | 作者 | 下载量 | 均分（人数） | 许可 | 录制来源与剪辑 |
|---|---|---|---:|---:|---|---|
| `engine-loop.wav` | [401552 · SFX_Car_Engine_Outside_Idle.wav](https://freesound.org/people/GiocoSound/sounds/401552/) | GiocoSound | 1,559 | 4.7（24） | CC0 | BMW 120d 车外怠速，Earthworks QTC30 和 Røde NT4。削减过强的 28 Hz 分量，按发动机周期对齐循环。 |
| `skid.wav` | [104026 · Tires Squeaking.aif](https://freesound.org/people/RutgerMuller/sounds/104026/) | RutgerMuller | 94,222 | 4.5（580） | CC0 | 荷兰希尔弗瑟姆街头刹车，Røde NT4 和 Zoom H4。切掉低能量尾段，使连续漂移时前后两声错开。 |
| `wind.wav` | [156414 · Wind blowing into some cactus spine…](https://freesound.org/people/felix.blume/sounds/156414/) | felix.blume | 13,111 | 4.9（246） | CC0 | 阿塔卡马山顶风吹仙人掌，Schoeps CCM41、CCM8 和 Sound Devices 744T。截取两次自然起伏，削减低频风压。 |
| `city.wav` | [240233 · Piccadilly_Circus_Ambience.WAV](https://freesound.org/people/habbis92/sounds/240233/) | habbis92 | 25,946 | 4.6（89） | CC0 | 伦敦皮卡迪利广场，Zoom H6。选取相对平稳的远景，避开 32 秒处的突发强音，减弱高频以给对白留空间。 |
| `latch.wav` | [50900 · car seatbelt clicking.wav](https://freesound.org/people/RutgerMuller/sounds/50900/) | RutgerMuller | 2,317 | 3.9（17） | CC0 | 安全带入扣，Edirol R-1 和 Sennheiser ME66。截取金属扣合瞬间，用于飞索等机械动作。 |
| `door.wav` | [208695 · car door close.wav](https://freesound.org/people/monotraum/sounds/208695/) | monotraum | 17,878 | 4.5（88） | CC0 | 奥迪关门。保留锁舌和车门低沉的余响，去除前置空白。 |
| `impact.wav` | [329516 · Hood Impact](https://freesound.org/people/LPA134/sounds/329516/) | LPA134 | 2,963 | 4.8（28） | CC0 | 地下车库引擎盖重合声，Røde NT4。截取金属撞击，淡出长混响，作为车身碰撞拟音。 |
| `ui.wav` | [257357 · Button click.wav](https://freesound.org/people/brnck/sounds/257357/) | brnck | 7,714 | 4.7（61） | CC0 | 按键短响。去除末尾空白，柔化高频，供手机和菜单操作。 |
| `tune.wav` | [552160 · Radio tuning-static-interference](https://freesound.org/people/quantumriver/sounds/552160/) | quantumriver | 4,684 | 4.9（70） | CC0 | Edirol R-09 收音机扫频。截取约 220 毫秒静电噪声，淡入淡出，供换台反馈。 |

## 编辑与验收

`sfx_raw/` 保存脚本批量下载的高质量 MP3 预览，`sources.json` 记录原始标题、作者、网址、统计和源文件 SHA-256。检索优先看与动作相符的录音、下载量和评分人数。排除口技按钮声、8 kHz 低采样率按键和带玻璃破碎声的复合车祸音。实测两段发动机的低频分布后，选用 56 Hz、112 Hz 谐波较清楚的 BMW 录音。碰撞用车身金属拟音，避免每次轻碰都出现碎裂声。

输出均为单声道 48 kHz、16 位线性 PCM WAV。原始音源为有损预览。下表单位依次为秒、dBFS 和 16 位整数采样值。RMS 按完整成片计算。

| 文件 | 时长 | RMS | 峰值 | 首尾采样差 | 包络 |
|---|---:|---:|---:|---:|---|
| engine-loop | 2.762 | −19.0 | −8.3 | 6 | 220 ms 相位匹配交叉淡化 |
| wind | 10.500 | −24.0 | −9.1 | 4 | 850 ms 等功率交叉淡化 |
| city | 14.000 | −26.0 | −12.1 | 1 | 1100 ms 等功率交叉淡化 |
| skid | 1.180 | −20.0 | −5.6 | 0 | 6 / 90 ms 淡入淡出 |
| latch | 0.126 | −25.5 | −5.0 | 0 | 3 / 28 ms |
| door | 0.367 | −20.0 | −4.0 | 0 | 4 / 55 ms |
| impact | 0.713 | −25.7 | −4.0 | 0 | 3 / 175 ms |
| ui | 0.041 | −28.4 | −9.0 | 0 | 2 / 8 ms |
| tune | 0.220 | −23.0 | −11.0 | 0 | 14 / 56 ms |

## 复现剪辑

从项目根目录运行。已随项目提供成片，仅重新剪辑才需要 Python 依赖。当前沙箱中 `afconvert` 直接解 MP3 返回 `fmt?`，因此固定用 miniaudio 解码，再由 `/usr/bin/afconvert` 混单声道和重采样，用 Python 标准库处理波形。脚本先生成并检查全部成片，只有内容改变才替换，自动将未保存的旧版备份到 `work/_audio_backup/` 下的独立目录。

```sh
deps=$(mktemp -d)
python3 -m pip install --target "$deps" --only-binary=:all: miniaudio==1.61
PYTHONPATH="$deps" python3 work/prepare_sfx.py
for f in work/{engine-loop,skid,wind,city,latch,door,impact,ui,tune}.wav; do
  /usr/bin/afinfo "$f"
done
```

如需重找来源，可用以下检索词刷新同一临时缓存，再一次性下载。已有文件时 `get` 跳过下载。Freesound 排序和下载量会变化。

```sh
(
  export HOME=$(mktemp -d)
  S=.agents/skills/sound/scripts/sfx.py
  for q in 'car idle' 'tire screech' 'wind blowing' 'city ambience' 'seatbelt' \
           'car door close' 'metal impact car' 'button click' 'radio static'; do
    python3 -B "$S" freesound "$q" --license cc0 -n 12
  done
  python3 -B "$S" get work/sfx_raw fs:401552 fs:104026 fs:156414 fs:240233 \
    fs:50900 fs:208695 fs:329516 fs:257357 fs:552160
)
```
