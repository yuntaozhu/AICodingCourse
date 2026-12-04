import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  FlaskConical,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { stopRevealKey, stopRevealWheel } from "./revealEvents";

interface AiCoachSanityLabProps {
  compact?: boolean;
  onOpenPaper?: () => void;
}

type CoachDomainPreset = "squash" | "transfer";

interface PipelineSwitches {
  homographyCalibrated: boolean;
  explicitFloatSqlite: boolean;
  stableTrackReId: boolean;
  physicsBoundAndCitation: boolean;
}

const DEFAULT_BROKEN_SWITCHES: PipelineSwitches = {
  homographyCalibrated: false,
  explicitFloatSqlite: false,
  stableTrackReId: false,
  physicsBoundAndCitation: false,
};

const ALL_FIXED_SWITCHES: PipelineSwitches = {
  homographyCalibrated: true,
  explicitFloatSqlite: true,
  stableTrackReId: true,
  physicsBoundAndCitation: true,
};

interface DiagnosticPreview {
  stageTitle: string;
  imageUrl: string;
  imageAlt: string;
  metricUnit: string;
  distanceWinner: string;
  avgSpeedWinner: string;
  dynamicSpeedWinner: string;
  blobRowCount: number;
  idSwitchCount: number;
  maxSpeedObservedMps: number;
  cliReport: string[];
  failureReason: string | null;
}

function evaluateSquashPipeline(sw: PipelineSwitches): DiagnosticPreview {
  if (!sw.explicitFloatSqlite && sw.homographyCalibrated) {
    return {
      stageTitle: "SQLite <BLOB> 静默损坏 · 浮点未转标量",
      imageUrl: "/assets/aistudio/image_c5bc92da.png",
      imageAlt: "SQLite x/y 列显示为 BLOB 字节块且 frame_id 出现缺口",
      metricUnit: "m (受 <BLOB> 解析污染)",
      distanceWinner: "NaN / 字节串",
      avgSpeedWinner: "异常跳变",
      dynamicSpeedWinner: "不可聚合",
      blobRowCount: 34,
      idSwitchCount: sw.stableTrackReId ? 0 : 2,
      maxSpeedObservedMps: 0,
      cliReport: [
        "$ python scripts/sanity_check.py --db squash.db",
        "fps=24.95 | rows=34 | unique_frames=18 | duration=0.72s",
        "[FAIL] typeof(x) == 'blob' (34/34 rows) -> NumPy float64 未显式 float() 转标量",
        "[BLOCK] 拦截聚合报告生成，禁止将未可读 BLOB 喂给 AI 教练。",
      ],
      failureReason: "Python 将 np.float64 直接绑定进 SQLite，x/y 被存为 <BLOB> 二进制块；表面库里有表有行，实则数值不可计算。",
    };
  }

  if (!sw.homographyCalibrated) {
    return {
      stageTitle: "阶段 A · 无单应性标定（像素伪指标）",
      imageUrl: "/assets/aistudio/image_deecacf2.png",
      imageAlt: "像素距离 13390.55 px 与 9431.89 px/s 伪指标",
      metricUnit: "px / (px/s)",
      distanceWinner: "13390.55 px",
      avgSpeedWinner: "752.42 px/s",
      dynamicSpeedWinner: "9431.89 px/s (峰值)",
      blobRowCount: sw.explicitFloatSqlite ? 0 : 34,
      idSwitchCount: sw.stableTrackReId ? 0 : 3,
      maxSpeedObservedMps: 14.2,
      cliReport: [
        "$ python scripts/sanity_check.py --db squash.db",
        "fps=24.95 | rows=34 | unique_frames=18 | duration=0.72s",
        "[FAIL] 缺少 10 点球场角点单应性矩阵：输出单位为像素 (px)，随透视近大远小失真",
        sw.explicitFloatSqlite
          ? "[PASS] SQLite scalar_check: 0 BLOB rows"
          : "[FAIL] SQLite typeof(x) == 'blob' 未显式标量化",
        "[BLOCK] 拒绝让 AI 教练解读无物理意义的像素速度。",
      ],
      failureReason: "直接用 YOLO 框中心像素差除以帧时间，近端与远端 1 像素对应的真实地面距离差数倍，完全无法指导真实步法。",
    };
  }

  if (!sw.stableTrackReId) {
    return {
      stageTitle: "阶段 B · 交叉遮挡导致 Track ID 翻转/漂移",
      imageUrl: "/assets/aistudio/image_4337bff9.png",
      imageAlt: "两名壁球选手交叉时 Player ID 1 与 2 互换",
      metricUnit: "m & m/s (含 ID 瞬移污染)",
      distanceWinner: "8.29 m (偏高)",
      avgSpeedWinner: "6.46 m/s (超常)",
      dynamicSpeedWinner: "8.88 m/s (含跨人跳变)",
      blobRowCount: 0,
      idSwitchCount: 4,
      maxSpeedObservedMps: 11.4,
      cliReport: [
        "$ python scripts/sanity_check.py --db squash.db",
        "fps=24.95 | rows=34 | unique_frames=18 | duration=0.72s",
        "[PASS] Homography calibration: 10 court keypoints -> meters",
        "[PASS] SQLite scalar_check: 0 BLOB rows",
        "[FAIL] ID Switch 检测到 4 次 (ID 1↔2 互换 / ID 漂移至 9, 22, 25)",
        "[FAIL] 瞬时位移出现 11.4 m/s 跨人跳变，超过人类壁球启动上界。",
      ],
      failureReason: "两名球员在 T 区交叉遮挡后，Tracker 把黑衣和白衣选手 ID 对调或重开 9/22/25 新号，导致统计把“瞬移距离”算成球员奔跑速度。",
    };
  }

  if (!sw.physicsBoundAndCitation) {
    return {
      stageTitle: "阶段 C · 缺少物理上界熔断与论文依据锁定",
      imageUrl: "/assets/aistudio/image_b2fc962c.png",
      imageAlt: "首版米制输出 6.46 m/s 与 8.88 m/s 物理违和",
      metricUnit: "m & m/s (缺物理边界校验)",
      distanceWinner: "3.25 m",
      avgSpeedWinner: "5.07 m/s (未标定偏高)",
      dynamicSpeedWinner: "5.71 m/s",
      blobRowCount: 0,
      idSwitchCount: 0,
      maxSpeedObservedMps: 9.6,
      cliReport: [
        "$ python scripts/sanity_check.py --db squash.db",
        "fps=24.95 | rows=34 | unique_frames=18 | duration=0.72s",
        "[PASS] Homography calibration + scalar float() + stable_track_id",
        "[FAIL] 峰值速度 9.60 m/s > 物理上界 9.0 m/s（疑似帧号漏步 dt 偏小）",
        "[FAIL] 未启用 Buote et al. (2016) 论文 KPI 锚点，AI 建议可能空泛编造。",
      ],
      failureReason: "即使 ID 稳定、单位成米，若不做 `<= 9.0 m/s` 物理极限断言和论文 KPI 约束，模型仍会把 0.72 秒短切片里的异常高速当“爆发力优异”来夸。",
    };
  }

  return {
    stageTitle: "阶段 D · 全链路通过 Data Sanity Check，解锁可信 AI 教练归因",
    imageUrl: "/assets/aistudio/image_40c245da.png",
    imageAlt: "单应性标定与标量校准后的真实统计 1.58m / 2.47 m/s / 3.36 m/s",
    metricUnit: "m & m/s (已物理校准)",
    distanceWinner: "1.58 m (败方 1.74 m)",
    avgSpeedWinner: "2.47 m/s (败方 2.42 m/s)",
    dynamicSpeedWinner: "3.36 m/s (败方 3.43 m/s)",
    blobRowCount: 0,
    idSwitchCount: 0,
    maxSpeedObservedMps: 4.82,
    cliReport: [
      "$ python scripts/sanity_check.py --db squash.db",
      "fps=24.95 | rows=34 | unique_frames=18 | duration=0.72s",
      "[PASS] Homography 10-point court calibration -> world meters",
      "[PASS] SQLite scalar schema: 0 BLOB rows | stable_track_id 0 switches",
      "[PASS] Physics invariant: max_speed 4.82 m/s <= 9.0 m/s upper bound",
      "[READY] 已注入论文基线 Buote et al. (2016) -> 允许生成 AI 教练复盘",
    ],
    failureReason: null,
  };
}

export default function AiCoachSanityLab({ compact = false, onOpenPaper }: AiCoachSanityLabProps) {
  const [preset, setPreset] = useState<CoachDomainPreset>("squash");
  const [switches, setSwitches] = useState<PipelineSwitches>(DEFAULT_BROKEN_SWITCHES);

  const preview = useMemo(() => evaluateSquashPipeline(switches), [switches]);
  const allPassed =
    switches.homographyCalibrated &&
    switches.explicitFloatSqlite &&
    switches.stableTrackReId &&
    switches.physicsBoundAndCitation;

  const toggleSwitch = (key: keyof PipelineSwitches) => {
    setSwitches((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      onWheel={stopRevealWheel}
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm text-slate-900 text-xs space-y-4 ${
        compact ? "p-4" : "p-5"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="space-y-1">
          <div className="font-mono text-[11px] text-sky-700 font-semibold inline-flex items-center gap-1.5">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>INTERACTIVE COACH LAB · AI 教练 DATA SANITY CHECK 与物理标定实验室</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            动手排错：为什么不能直接把视觉输出丢给 AI 教练做复盘？
          </h3>
          <p className="text-slate-600 leading-relaxed max-w-3xl">
            依次开关下方 4 项工程门禁，观察系统如何拦截像素伪指标、SQLite &lt;BLOB&gt; 静默损坏与 Track ID 翻转，并在全链路验证通过后解锁有论文依据的 AI 教练建议。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPreset("squash")}
            onKeyDown={stopRevealKey}
            className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] cursor-pointer whitespace-nowrap transition-colors ${
              preset === "squash"
                ? "bg-sky-700 text-white font-semibold"
                : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
            }`}
          >
            壁球实战实录 (Case 07)
          </button>
          <button
            type="button"
            onClick={() => setPreset("transfer")}
            onKeyDown={stopRevealKey}
            className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] cursor-pointer whitespace-nowrap transition-colors ${
              preset === "transfer"
                ? "bg-violet-700 text-white font-semibold"
                : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200"
            }`}
          >
            通用个人 AI 教练迁移公式
          </button>
          <a
            href="/assets/aistudio/QUANTIFYING_MOTION_AND_T_DOMINANCE_2902a567.pdf"
            target="_blank"
            rel="noreferrer"
            onClick={onOpenPaper}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-mono text-emerald-700 font-medium inline-flex items-center gap-1 whitespace-nowrap"
          >
            <FileText className="w-3 h-3" />
            <span>论文 PDF</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {preset === "transfer" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
            <div className="font-mono text-[11px] text-violet-700 font-semibold">
              跨领域复刻公式（4 步把兴趣爱好做成个人 AI 教练）
            </div>
            <ol className="space-y-2 text-slate-700 leading-relaxed">
              <li>
                <span className="font-mono text-sky-700 font-semibold">01. 先找领域权威文献（M1）：</span>
                壁球找 <em>&apos;T&apos; Dominance</em> 论文；深蹲/跑步找关节力矩与触地时间基线；网球找分腿垫步（Split-step）时机研究——先定 KPI 再开写代码。
              </li>
              <li>
                <span className="font-mono text-sky-700 font-semibold">02. 确定性物理/客观采集层（M5）：</span>
                视频做单应性平面标定、传感器做采样率去噪、音频做 VAD 切分；强制写进强类型 SQLite/Postgres，杜绝隐式 &lt;BLOB&gt;。
              </li>
              <li>
                <span className="font-mono text-sky-700 font-semibold">03. Data Sanity Check 门禁（M5/M8）：</span>
                每次模型升级先跑硬阈值校验（速度/帧率/空值/ID 切换次数），不通过直接熔断，不许用假数据喂给大模型。
              </li>
              <li>
                <span className="font-mono text-sky-700 font-semibold">04. 论文溯源 AI 教练（M11–M13-Eng）：</span>
                LLM 只做已核验数值的归因解说，每条建议附文献出处与置信度，并明示不替代专业教练/医师诊断。
              </li>
            </ol>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
            <div className="font-mono text-[11px] text-emerald-700 font-semibold">
              典型个人域 AI 教练可迁移样例对照
            </div>
            <div className="space-y-2 text-[11px]">
              <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                <div className="font-semibold text-slate-900">壁球 / 羽毛球步法教练（本案例已实证）</div>
                <div className="text-slate-600 mt-0.5">
                  论文指标：&apos;T&apos; Dominance &amp; 动态速度 (&gt;1.0 m/s) · Sanity 门禁：单应性米制 + &lt;= 9.0 m/s + 0 BLOB
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                <div className="font-semibold text-slate-900">力量训练 / 深蹲轨迹教练</div>
                <div className="text-slate-600 mt-0.5">
                  基准指标：杠铃垂直轨迹偏移 (cm) &amp; 髋角最低点 · Sanity 门禁：杠铃片直径标定 + 关节置信度 &gt; 0.75
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                <div className="font-semibold text-slate-900">演讲 / 英语口语节奏教练</div>
                <div className="text-slate-600 mt-0.5">
                  基准指标：WPM 语速方差、停顿分布与语法错误类型 · Sanity 门禁：ASR 时间戳对齐校验 + 不虚构未说出词汇
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Interactive Repair Switches + Screenshot Evidence */}
          <div className="lg:col-span-5 space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-slate-900 font-semibold">
                  工程修复开关（点击切换排查效果）
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSwitches(DEFAULT_BROKEN_SWITCHES)}
                    onKeyDown={stopRevealKey}
                    className="px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-[10px] font-mono text-slate-700 cursor-pointer inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-2.5 h-2.5" /> 重置故障
                  </button>
                  <button
                    type="button"
                    onClick={() => setSwitches(ALL_FIXED_SWITCHES)}
                    onKeyDown={stopRevealKey}
                    className="px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[10px] font-mono text-emerald-700 font-semibold cursor-pointer"
                  >
                    一键全修
                  </button>
                </div>
              </div>

              {(
                [
                  {
                    key: "homographyCalibrated",
                    label: "01. 启用 10 点球场单应性标定 (px → m)",
                    hint: "把图像像素映射到真实 6.4m × 9.75m 球场平面",
                  },
                  {
                    key: "explicitFloatSqlite",
                    label: "02. SQLite float() 显式标量落库 (禁 <BLOB>)",
                    hint: "防止 NumPy np.float64 隐式存成不可聚合二进制块",
                  },
                  {
                    key: "stableTrackReId",
                    label: "03. 启用 stable_track_id 外观/球衣重识别",
                    hint: "消除选手在 T 点交叉遮挡时的 ID 1↔2 互换与漂移",
                  },
                  {
                    key: "physicsBoundAndCitation",
                    label: "04. 开启 <= 9.0 m/s 物理门禁 & 论文 KPI 引用",
                    hint: "对齐 Buote et al. (2016) 并拦截漏帧异常高速",
                  },
                ] as const
              ).map((item) => {
                const enabled = switches[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleSwitch(item.key)}
                    onKeyDown={stopRevealKey}
                    className={`w-full p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      enabled
                        ? "border-emerald-300 bg-emerald-50"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{item.label}</div>
                      <div className="text-[11px] text-slate-600 mt-0.5">{item.hint}</div>
                    </div>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0 border ${
                        enabled
                          ? "text-emerald-700 bg-emerald-100 border-emerald-200 font-semibold"
                          : "text-rose-700 bg-rose-50 border-rose-200 font-semibold"
                      }`}
                    >
                      {enabled ? "已开启" : "未开启"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Real Screenshot Preview matching current state */}
            <figure className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
              <img
                src={preview.imageUrl}
                alt={preview.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-40 object-contain bg-slate-100"
              />
              <figcaption className="px-3 py-2 border-t border-slate-200 text-[11px] text-slate-700 bg-white">
                <span className="font-mono text-sky-700 font-semibold block">{preview.stageTitle}</span>
                <span className="text-slate-600">{preview.imageAlt}</span>
              </figcaption>
            </figure>
          </div>

          {/* Right: Live Data Sanity Output + Grounded AI Coach Response */}
          <div className="lg:col-span-7 space-y-3">
            {/* Deterministic Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono tabular-nums">
              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="text-[10px] text-slate-500">总移动距离</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">{preview.distanceWinner}</div>
              </div>
              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="text-[10px] text-slate-500">动态速度 (&gt;1.0 m/s)</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">{preview.dynamicSpeedWinner}</div>
              </div>
              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="text-[10px] text-slate-500">SQLite BLOB 行数</div>
                <div
                  className={`text-sm font-bold mt-0.5 ${
                    preview.blobRowCount === 0 ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {preview.blobRowCount} 行
                </div>
              </div>
              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="text-[10px] text-slate-500">ID 翻转 / 漂移</div>
                <div
                  className={`text-sm font-bold mt-0.5 ${
                    preview.idSwitchCount === 0 ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {preview.idSwitchCount} 次
                </div>
              </div>
            </div>

            {/* CLI Sanity Log */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-700 font-semibold inline-flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-sky-700" />
                  <span>Data Sanity Check 确定性诊断输出</span>
                </span>
                {allPassed ? (
                  <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> 门禁全部通过
                  </span>
                ) : (
                  <span className="text-rose-600 font-semibold inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> 已熔断拦截
                  </span>
                )}
              </div>
              <pre className="font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5">
                {preview.cliReport.join("\n")}
              </pre>
            </div>

            {/* Grounded AI Coach Output vs Blocked */}
            {allPassed ? (
              <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-emerald-800 font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5" />
                    <span>AI 教练归因复盘（已绑定确定性指标 + 论文引用）</span>
                  </span>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-slate-900 leading-relaxed">
                  <strong>关键观察：</strong>在本段标定切片（<span className="font-mono tabular-nums">0.72s · 24.95 FPS</span>）中，胜方（<span className="font-mono">stable_track_id=1</span>）总位移 <span className="font-mono tabular-nums">1.58 m</span> 反而少于败方的 <span className="font-mono tabular-nums">1.74 m</span>，动态速度均控制在 <span className="font-mono tabular-nums">3.36 vs 3.43 m/s</span> 合理区间。
                </p>
                <p className="text-slate-700 leading-relaxed">
                  <strong>训练建议 [引用: Buote et al., 2016 §4.2 &apos;T&apos; Dominance]：</strong>胜方用更少的绝对跑动距离完成了回位，重点优化目标应放在“击球后 0.6s 内回到 T 区圆心站位”，而非盲目加量折返跑。
                </p>
                <div className="text-[11px] text-emerald-800 border-t border-emerald-200 pt-2">
                  诚实边界：本结论仅基于当前已通过 Sanity Check 的标定切片输出，不替代职业教练现场战术指点或运动医学评估。
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-rose-700 font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>AI 教练输出已熔断（Sanity Check 未通过，禁止大模型看脏数据瞎编）</span>
                </div>
                <p className="text-slate-900 leading-relaxed">
                  <strong>当前拦截原因：</strong>
                  {preview.failureReason}
                </p>
                <p className="text-[11px] text-rose-800">
                  请先开启左侧对应的全部 4 项工程修复，通过确定性物理/Schema 断言后再解锁 AI 教练建议。
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
