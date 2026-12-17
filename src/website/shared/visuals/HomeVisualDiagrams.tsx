export function SecondBrainFlowSvg() {
  return (
    <svg
      viewBox="0 0 720 156"
      role="img"
      aria-label="一次性聊天与 AI Coding 第二外脑对比流向图"
      className="w-full h-auto rounded-xl border border-slate-200 bg-[#F8FAFC]"
    >
      {/* Top track: Chat only */}
      <text x="20" y="34" fontSize="11" fontWeight="700" fill="#BE123C">
        表面聊天 / 手点按钮
      </text>
      <rect x="20" y="44" width="144" height="32" rx="7" fill="#FFF1F2" stroke="#FECDD3" />
      <text x="92" y="64" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#881337">
        对话框反复粘贴背景
      </text>

      <line x1="168" y1="60" x2="210" y2="60" stroke="#FDA4AF" strokeWidth="1.75" />
      <polygon points="210,56 218,60 210,64" fill="#FDA4AF" />

      <rect x="222" y="44" width="152" height="32" rx="7" fill="#FFF1F2" stroke="#FECDD3" />
      <text x="298" y="64" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#881337">
        幻觉 / 偷改 / 算错边界
      </text>

      <line x1="378" y1="60" x2="420" y2="60" stroke="#FDA4AF" strokeWidth="1.75" />
      <polygon points="420,56 428,60 420,64" fill="#FDA4AF" />

      <rect x="432" y="44" width="152" height="32" rx="7" fill="#FFE4E6" stroke="#FDA4AF" />
      <text x="508" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9F1239">
        关窗归零 · 换模型重来
      </text>

      <text x="602" y="64" fontSize="11" fontWeight="600" fill="#BE123C">
        × 留不下资产
      </text>

      {/* Bottom track: Coding Everything */}
      <text x="20" y="102" fontSize="11" fontWeight="700" fill="#0369A1">
        AI Coding 驾驭第二外脑
      </text>
      <rect x="20" y="112" width="144" height="32" rx="7" fill="#F0F9FF" stroke="#BAE6FD" />
      <text x="92" y="132" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0C4A6E">
        规则与校验脚本上锁
      </text>

      <line x1="168" y1="128" x2="210" y2="128" stroke="#38BDF8" strokeWidth="1.75" />
      <polygon points="210,124 218,128 210,132" fill="#38BDF8" />

      <rect x="222" y="112" width="152" height="32" rx="7" fill="#F0F9FF" stroke="#BAE6FD" />
      <text x="298" y="132" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0C4A6E">
        三层抽屉外脑（只读/依据）
      </text>

      <line x1="378" y1="128" x2="420" y2="128" stroke="#34D399" strokeWidth="1.75" />
      <polygon points="420,124 428,128 420,132" fill="#34D399" />

      <rect x="432" y="112" width="152" height="32" rx="7" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="508" y="132" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#065F46">
        模型越强 · 产出越稳
      </text>

      <text x="602" y="132" fontSize="11" fontWeight="700" fill="#047857">
        ✓ 跨周期复利
      </text>
    </svg>
  );
}

export function PillarTriangleSvg() {
  return (
    <svg
      viewBox="0 0 360 92"
      role="img"
      aria-label="工程规则从约束新手转向驾驭大模型"
      className="w-full h-auto rounded-lg border border-slate-200 bg-slate-50"
    >
      <rect x="12" y="24" width="96" height="44" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="60" y="43" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
        工程护栏
      </text>
      <text x="60" y="58" textAnchor="middle" fontSize="9.5" fill="#475569">
        边界 · 接口 · 单测
      </text>

      <line x1="112" y1="46" x2="146" y2="46" stroke="#0369A1" strokeWidth="1.75" />
      <polygon points="146,42 154,46 146,50" fill="#0369A1" />

      <rect x="158" y="14" width="92" height="28" rx="6" fill="#F1F5F9" stroke="#CBD5E1" />
      <text x="204" y="32" textAnchor="middle" fontSize="10" fill="#64748B">
        过去：管住新手
      </text>

      <rect x="158" y="50" width="92" height="28" rx="6" fill="#F0F9FF" stroke="#7DD3FC" />
      <text x="204" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369A1">
        现在：驾驭大模型
      </text>

      <line x1="254" y1="64" x2="276" y2="64" stroke="#047857" strokeWidth="1.75" />
      <polygon points="276,60 284,64 276,68" fill="#047857" />

      <rect x="286" y="46" width="62" height="36" rx="6" fill="#ECFDF5" stroke="#6EE7B7" />
      <text x="317" y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">
        人机可控
      </text>
    </svg>
  );
}

export function FourGatesFlowSvg() {
  return (
    <svg
      viewBox="0 0 360 92"
      role="img"
      aria-label="黑盒外部四道人机交接面"
      className="w-full h-auto rounded-lg border border-slate-200 bg-slate-50"
    >
      <rect x="10" y="18" width="76" height="56" rx="7" fill="#F0F9FF" stroke="#BAE6FD" />
      <text x="48" y="39" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369A1">
        ① 意图权限
      </text>
      <text x="48" y="56" textAnchor="middle" fontSize="9.5" fill="#334155">
        定输入与禁区
      </text>

      <line x1="88" y1="46" x2="96" y2="46" stroke="#64748B" strokeWidth="1.5" />

      <rect x="98" y="18" width="76" height="56" rx="7" fill="#F0F9FF" stroke="#BAE6FD" />
      <text x="136" y="39" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369A1">
        ② 自动验真
      </text>
      <text x="136" y="56" textAnchor="middle" fontSize="9.5" fill="#334155">
        脚本查错回传
      </text>

      <line x1="176" y1="46" x2="184" y2="46" stroke="#64748B" strokeWidth="1.5" />

      <rect x="186" y="18" width="76" height="56" rx="7" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="224" y="39" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
        ③ 人工拍板
      </text>
      <text x="224" y="56" textAnchor="middle" fontSize="9.5" fill="#334155">
        改定稿前确认
      </text>

      <line x1="264" y1="46" x2="272" y2="46" stroke="#64748B" strokeWidth="1.5" />

      <rect x="274" y="18" width="76" height="56" rx="7" fill="#FFFFFF" stroke="#CBD5E1" />
      <text x="312" y="39" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
        ④ 全程留痕
      </text>
      <text x="312" y="56" textAnchor="middle" fontSize="9.5" fill="#334155">
        快照可回滚
      </text>
    </svg>
  );
}

export function DirectVsWrapperSvg() {
  return (
    <svg
      viewBox="0 0 360 92"
      role="img"
      aria-label="跳过多层黑盒外壳，直连大模型"
      className="w-full h-auto rounded-lg border border-slate-200 bg-slate-50"
    >
      <rect x="12" y="12" width="154" height="68" rx="7" fill="#FFF1F2" stroke="#FECDD3" />
      <text x="89" y="33" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#BE123C">
        黑盒套黑盒（第三方外壳）
      </text>
      <text x="89" y="51" textAnchor="middle" fontSize="9.5" fill="#881337">
        出错看不清哪步坏
      </text>
      <text x="89" y="66" textAnchor="middle" fontSize="9.5" fill="#9F1239">
        只能盲猜，攒思维欠账
      </text>

      <rect x="182" y="12" width="166" height="68" rx="7" fill="#F0F9FF" stroke="#7DD3FC" />
      <text x="265" y="33" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369A1">
        AI Coding 直连大模型
      </text>
      <text x="265" y="51" textAnchor="middle" fontSize="9.5" fill="#0C4A6E">
        先自己猜 → 反例揪错
      </text>
      <text x="265" y="66" textAnchor="middle" fontSize="9.5" fill="#047857" fontWeight="600">
        亲眼看清过程并改对规则
      </text>
    </svg>
  );
}

export function CompoundingCurveSvg() {
  return (
    <svg
      viewBox="0 0 360 92"
      role="img"
      aria-label="跨模型周期资产复利曲线对比"
      className="w-full h-auto rounded-lg border border-slate-200 bg-slate-50"
    >
      <line x1="28" y1="76" x2="340" y2="76" stroke="#CBD5E1" strokeWidth="1" />
      <line x1="28" y1="14" x2="28" y2="76" stroke="#CBD5E1" strokeWidth="1" />

      {/* Depreciating dashed line: prompt tricks */}
      <path
        d="M 32 30 Q 150 42 332 68"
        fill="none"
        stroke="#E11D48"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <text x="225" y="70" fontSize="9.5" fill="#BE123C" fontWeight="600">
        提示词套路（随换代贬值）
      </text>

      {/* Compounding solid curve: second brain + evals */}
      <path
        d="M 32 66 Q 160 54 332 18"
        fill="none"
        stroke="#0369A1"
        strokeWidth="2.5"
      />
      <circle cx="332" cy="18" r="3.5" fill="#047857" />
      <text x="165" y="25" fontSize="10" fill="#0369A1" fontWeight="700">
        外脑 + 验真集（跨周期复利）
      </text>
    </svg>
  );
}

export function PersonaStepStripSvg({
  accent = "sky",
}: {
  accent?: "sky" | "emerald" | "indigo";
}) {
  const strokeColor =
    accent === "emerald"
      ? "#047857"
      : accent === "indigo"
        ? "#4338CA"
        : "#0369A1";
  const fillSoft =
    accent === "emerald"
      ? "#ECFDF5"
      : accent === "indigo"
        ? "#EEF2FF"
        : "#F0F9FF";

  return (
    <svg
      viewBox="0 0 300 28"
      aria-hidden="true"
      className="w-full h-auto"
    >
      <rect x="0" y="3" width="72" height="22" rx="11" fill="#FFF1F2" stroke="#FECDD3" />
      <text x="36" y="17.5" textAnchor="middle" fontSize="10" fontWeight="600" fill="#BE123C">
        1. 真实卡点
      </text>

      <line x1="75" y1="14" x2="106" y2="14" stroke="#CBD5E1" strokeWidth="1.5" />
      <polygon points="106,11 112,14 106,17" fill="#94A3B8" />

      <rect x="114" y="3" width="72" height="22" rx="11" fill={fillSoft} stroke={strokeColor} strokeOpacity="0.4" />
      <text x="150" y="17.5" textAnchor="middle" fontSize="10" fontWeight="700" fill={strokeColor}>
        2. 控制做法
      </text>

      <line x1="189" y1="14" x2="220" y2="14" stroke="#CBD5E1" strokeWidth="1.5" />
      <polygon points="220,11 226,14 220,17" fill="#94A3B8" />

      <rect x="228" y="3" width="72" height="22" rx="11" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="264" y="17.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
        3. 验收标准
      </text>
    </svg>
  );
}
