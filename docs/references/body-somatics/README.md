# Body（躯干）· 体能觉醒与感知健康参考资料库

本目录存放 `Body（躯干）· 体能觉醒 —— 感知与健康` 模块的本地论文、开放获取全文与开源仓库文档快照，支撑两门核心课程：
1. **课 05 · `05-ai-sports-coach`（青少年体育专项 AI 教练）**：借孩子的体育爱好（壁球、网球、篮球、皮划艇球等），用 AI Coding 搭建专项动作、球体落点与 30 秒专注力测评助手；
2. **课 06 · `06-ai-fitness-coach`（个人 AI 健身教练）**：面向健身爱好者与高管，结合单目姿态评估、`NeuroKit2` HRV 解析、`Gabbett ACWR` 负荷管理与神经代谢抗衰协议，自建个人训练与恢复私教。

---

## 一、本地论文资源库（`papers/`）

### 1. 计算机视觉、姿态估计与高速小球追踪（5 篇 arXiv PDF）
1. `papers/2006.10204_blazepose.pdf` — *BlazePose: On-device Real-time Body Pose tracking*（Bazarevsky et al., 2020，解释 33 关键点、ROI 边界框与手机端实时推理）
2. `papers/2204.06806_yolo_pose.pdf` — *YOLO-Pose: Enhancing YOLO for Multi Person Pose Estimation Using Object Keypoint Similarity Loss*（Maji et al., 2022，多人遮挡与 OKS 损失）
3. `papers/2012.13392_pose_estimation_survey.pdf` — *Deep Learning-based Human Pose Estimation: A Survey*（Zheng et al., 2023，单目 2D 转 3D 与遮挡综述）
4. `papers/2308.11874_wasb_sports_ball.pdf` — *Widely Applicable Strong Baseline for Sports Ball Detection and Tracking (WASB)*（Tarashima et al., 2023，高速小球通用追踪强基线）
5. `papers/1907.03698_tracknet.pdf` — *TrackNet: A Deep Learning Network for Tracking High-speed and Tiny Objects in Sports Applications*（Huang et al., 2019，高速小球追踪基础网络）

### 2. 负荷管理、脑科学抗衰与身心流（5 篇 PMC 开放获取全文 Markdown）
6. `papers/PMC4789704_gabbett2016_acwr_paradox.md` — *The training—injury prevention paradox: should athletes be training smarter and harder?*（Gabbett, 2016，急慢性负荷比 ACWR 模型）
7. `papers/PMC3041121_erickson2011_hippocampus_exercise.md` — *Exercise training increases size of hippocampus and improves memory*（Erickson et al., 2011，有氧运动逆转海马体萎缩）
8. `papers/PMC3804895_pedersen2013_muscle_secretory_organ.md` — *Muscle as a secretory organ*（Pedersen, 2013，骨骼肌分泌肌细胞因子 Myokines 抗炎综述全文）
9. `papers/PMC4055508_wayne2014_taichi_cognition.md` — *The Impact of Tai Chi on Cognitive Performance in Older Adults*（Wayne et al., 2014，太极与执行功能荟萃分析）
10. `papers/PMC6971819_gothe2019_yoga_brain_health.md` — *Yoga Effects on Brain Health: A Systematic Review*（Gothe et al., 2019，瑜伽与前额叶/海马体可塑性）

### 3. 出版受限期刊论文索引（9 篇书目与要点）
11. `papers/paywalled_papers_catalog.md` — 收录 `TrackNetV2 (2020)`、`Vučković et al. (2009)`（壁球 T 点控制率）、`Glazier (2017)`（动作约束理论）、`Hillman et al. (2008)`、`Hashimoto et al. (2018)`、`Brooks (2018)`（乳酸穿梭理论）、`Magistretti & Allaman (2018)`、`Pedersen & Febbraio (2012)` 与 `Thayer et al. (2009)`（HRV 神经内脏整合模型）。

---

## 二、开源仓库本地快照（`repos/`，共 13 份）

1. `repos/roboflow_supervision.md` — `https://github.com/roboflow/supervision`（**教学 SDK 核心底座**：`HeatMapAnnotator`、`TraceAnnotator`、`PolygonZone` 与 `ByteTrack`）
2. `repos/roboflow_sports.md` — `https://github.com/roboflow/sports`（SigLIP + UMAP + K-Means 球衣分队与单应性 2D 俯视雷达图）
3. `repos/davidpagnon_Sports2D.md` — `https://github.com/davidpagnon/Sports2D`（单视频 2D 关节角度与速度计算）
4. `repos/perfanalytics_pose2sim.md` — `https://github.com/perfanalytics/pose2sim`（多视角姿态接入 OpenSim 计算肌肉发力与关节力矩）
5. `repos/stanfordnmbl_opencap_core.md` — `https://github.com/stanfordnmbl/opencap-core`（手机端 3D 运动动力学评估标杆）
6. `repos/floodlight_sports.md` — `https://github.com/floodlight-sports/floodlight`（团队运动时空分析与 Voronoi 空间控制权）
7. `repos/PySport_kloppy.md` — `https://github.com/PySport/kloppy`（位置与事件数据统一接口）
8. `repos/SoccermaticsForPython.md` — `https://github.com/Friends-of-Tracking-Data-FoTD/SoccermaticsForPython`（体育数据科学教学 Notebooks）
9. `repos/neuropsychology_NeuroKit.md` — `https://github.com/neuropsychology/NeuroKit`（**生理信号引擎**：HRV、呼吸波形与心率恢复率解析）
10. `repos/tryolabs_norfair.md` — `https://github.com/tryolabs/norfair`（非标物体追踪：桨叶、壶铃轨迹）
11. `repos/google_gemini_cookbook.md` — `https://github.com/google-gemini/cookbook`（Gemini 长视频多模态推理与结构化 JSON 输出）
12. `repos/open_mmlab_mmpose.md` — `https://github.com/open-mmlab/mmpose`（进阶 3D 骨骼与动作识别）
13. `repos/nttcom_WASB_SBDT.md` — `https://github.com/nttcom/WASB-SBDT`（高速小球检测与追踪官方实现）

---

## 三、课程映射说明
- **课 05（青少年体育专项 AI 教练）**：以 `BlazePose`、`WASB/TrackNetV2`、`supervision`、`Sports2D` 与 `floodlight` 封装底层 SDK，结合三大供能系统与 30 秒 Stroop 认知测评，让孩子通过喜欢的体育运动学透 AI Coding。
- **课 06（个人 AI 健身教练）**：以 `Sports2D` / `norfair`（力量与壶铃姿态检查）、`NeuroKit2`（HRV 生理基线）、`Gabbett ACWR`（防伤病负荷比）与 `Pedersen Myokines` / `Wayne` / `Gothe` 恢复协议为核心，自建个人训练私教并在疲劳过载时联动 `Logic / Will` 降载。
