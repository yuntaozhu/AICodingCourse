import { useEffect, useState } from "react";
import {
  ArrowLeft,
  KeyRound,
  LogIn,
  Mail,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { ApiError } from "@/lib/apiClient";
import NativeDialog from "@/shared/ui/NativeDialog";

export type AuthModalMode = "login" | "register";
type LoginChannel = "phone" | "email" | "password";

interface EmailLoginModalProps {
  open: boolean;
  initialMode?: AuthModalMode;
  onClose: () => void;
}

export default function EmailLoginModal({
  open,
  initialMode = "login",
  onClose,
}: EmailLoginModalProps) {
  const {
    requestEmailOtp,
    verifyEmailOtp,
    requestPhoneOtp,
    verifyPhoneOtp,
    registerWithPassword,
    loginWithPassword,
    signInWithGoogle,
    ensureFirebase,
    authError,
    clearAuthError,
  } = useAuth();

  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [channel, setChannel] = useState<LoginChannel>("phone");
  const [step, setStep] = useState<"input" | "verify">("input");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [maskedPhoneLabel, setMaskedPhoneLabel] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [deliveryHint, setDeliveryHint] = useState<string | null>(null);
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setStep("input");
    setCodeInput("");
    setLocalError(null);
    setErrorCode(null);
    setDeliveryHint(null);
    setDevPreviewCode(null);
    clearAuthError();
  }, [open, initialMode, clearAuthError]);

  // Prewarm Firebase while the login dialog is open so the Google popup is not delayed
  // (and blocked) by a dynamic import after the click.
  useEffect(() => {
    if (open) void ensureFirebase().catch(() => undefined);
  }, [open, ensureFirebase]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!open) return null;

  const isRegister = mode === "register";
  const activeError = localError || authError;

  const switchMode = (nextMode: AuthModalMode) => {
    setMode(nextMode);
    setStep("input");
    setCodeInput("");
    setLocalError(null);
    setErrorCode(null);
    setDeliveryHint(null);
    setDevPreviewCode(null);
    clearAuthError();
  };

  const switchChannel = (nextChannel: LoginChannel) => {
    setChannel(nextChannel);
    setStep("input");
    setCodeInput("");
    setLocalError(null);
    setErrorCode(null);
    setDeliveryHint(null);
    setDevPreviewCode(null);
    clearAuthError();
  };

  const resetToInputStep = () => {
    setStep("input");
    setCodeInput("");
    setLocalError(null);
    setErrorCode(null);
    setDeliveryHint(null);
    setDevPreviewCode(null);
    clearAuthError();
  };

  const handleClose = () => {
    setLocalError(null);
    setErrorCode(null);
    clearAuthError();
    onClose();
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLocalError(null);
    setErrorCode(null);
    clearAuthError();

    const cleanedName = displayNameInput.replace(/\s+/g, " ").trim();
    if (isRegister) {
      if (cleanedName.length < 2 || cleanedName.length > 40) {
        setLocalError("请填写 2 至 40 个字符的称呼或昵称。");
        return;
      }
      if (!agreedTerms) {
        setLocalError("请先勾选同意账号注册与学习资料同步说明。");
        return;
      }
    }

    const otpOptions = isRegister
      ? { mode: "register" as const, displayName: cleanedName }
      : { mode: "login" as const };

    if (channel === "password") {
      const targetUsername = usernameInput.trim();
      if (!targetUsername || !passwordInput) return;
      setSubmitting(true);
      try {
        if (isRegister) {
          await registerWithPassword({
            username: targetUsername,
            password: passwordInput,
            displayName: cleanedName,
          });
        } else {
          await loginWithPassword({
            username: targetUsername,
            password: passwordInput,
          });
        }
        onClose();
      } catch (err) {
        setErrorCode(err instanceof ApiError ? (err.code ?? null) : null);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (channel === "phone") {
      const targetPhone = phoneInput.trim();
      if (!targetPhone) return;
      setSubmitting(true);
      try {
        const res = await requestPhoneOtp(targetPhone, otpOptions);
        setStep("verify");
        setMaskedPhoneLabel(res.maskedPhone || targetPhone);
        setCooldown(res.cooldownSeconds || 60);
        if (res.devPreviewCode) {
          setDevPreviewCode(res.devPreviewCode);
          setDeliveryHint("当前为本地开发环境，已生成短信测试验证码（仅非生产环境显示）：");
        } else {
          setDevPreviewCode(null);
          setDeliveryHint(
            `6 位短信验证码已发送至 ${res.maskedPhone || targetPhone}，10 分钟内有效。`
          );
        }
      } catch (err) {
        setErrorCode(err instanceof ApiError ? (err.code ?? null) : null);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const targetEmail = emailInput.trim();
    if (!targetEmail) return;
    setSubmitting(true);
    try {
      const res = await requestEmailOtp(targetEmail, otpOptions);
      setStep("verify");
      setCooldown(res.cooldownSeconds || 60);
      if (res.devPreviewCode) {
        setDevPreviewCode(res.devPreviewCode);
        setDeliveryHint("当前为本地开发环境，已生成邮箱测试验证码（仅非生产环境显示）：");
      } else {
        setDevPreviewCode(null);
        setDeliveryHint(`6 位验证码已发送至 ${targetEmail}，10 分钟内有效。`);
      }
    } catch (err) {
      setErrorCode(err instanceof ApiError ? (err.code ?? null) : null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = codeInput.replace(/\D/g, "").slice(0, 6);
    if (cleanCode.length !== 6) return;

    setSubmitting(true);
    setLocalError(null);
    setErrorCode(null);
    clearAuthError();

    const cleanedName = displayNameInput.replace(/\s+/g, " ").trim();
    const otpOptions = isRegister
      ? { mode: "register" as const, displayName: cleanedName }
      : { mode: "login" as const };

    if (channel === "password") {
      const targetUsername = usernameInput.trim();
      if (!targetUsername || !passwordInput) return;
      setSubmitting(true);
      try {
        if (isRegister) {
          await registerWithPassword({
            username: targetUsername,
            password: passwordInput,
            displayName: cleanedName,
          });
        } else {
          await loginWithPassword({
            username: targetUsername,
            password: passwordInput,
          });
        }
        onClose();
      } catch (err) {
        setErrorCode(err instanceof ApiError ? (err.code ?? null) : null);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    try {
      if (channel === "phone") {
        const targetPhone = phoneInput.trim();
        if (!targetPhone) return;
        await verifyPhoneOtp(targetPhone, cleanCode, otpOptions);
        setPhoneInput("");
        setMaskedPhoneLabel("");
      } else {
        const targetEmail = emailInput.trim();
        if (!targetEmail) return;
        await verifyEmailOtp(targetEmail, cleanCode, otpOptions);
        setEmailInput("");
      }
      setDisplayNameInput("");
      setCodeInput("");
      setAgreedTerms(false);
      setStep("input");
      setDevPreviewCode(null);
      setDeliveryHint(null);
      onClose();
    } catch (err) {
      setErrorCode(err instanceof ApiError ? (err.code ?? null) : null);
    } finally {
      setSubmitting(false);
    }
  };

  const activeIdentifier =
    channel === "phone" ? maskedPhoneLabel || phoneInput.trim() : emailInput.trim();

  return (
    <NativeDialog
      open={open}
      onClose={handleClose}
      ariaLabel={isRegister ? "注册账号" : "账号登录"}
      className="max-w-md overflow-y-auto"
    >
      <div className="p-6 space-y-5 text-xs text-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3.5">
          <div>
            <div className="text-[11px] font-mono text-sky-700 tracking-tight">
              {isRegister ? "CREATE ACCOUNT · 新建学习账号" : "SIGN IN · 恢复学习进度"}
            </div>
            <h2 className="text-lg font-bold text-slate-950 mt-0.5">
              {step === "verify"
                ? isRegister
                  ? "输入 6 位注册验证码"
                  : "输入 6 位登录验证码"
                : isRegister
                ? "注册 Coding Everything 账号"
                : "登录 Coding Everything"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="关闭弹窗"
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher: Login vs Register */}
        <div
          role="tablist"
          aria-label="登录与注册切换"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => switchMode("login")}
            className={`py-2 px-3 rounded-lg font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              mode === "login"
                ? "bg-white text-slate-950 shadow-sm border border-slate-200"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <LogIn className="w-3.5 h-3.5 text-sky-700" />
            <span>登录</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => switchMode("register")}
            className={`py-2 px-3 rounded-lg font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              mode === "register"
                ? "bg-white text-slate-950 shadow-sm border border-slate-200"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5 text-sky-700" />
            <span>注册账号</span>
          </button>
        </div>

        {/* Channel Switcher: Phone vs Email vs Password */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-50 border border-slate-200">
          <button
            type="button"
            onClick={() => switchChannel("phone")}
            className={`py-2 px-2 rounded-lg font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              channel === "phone"
                ? "bg-sky-700 text-white font-semibold shadow-sm"
                : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>手机验证码</span>
          </button>
          <button
            type="button"
            onClick={() => switchChannel("email")}
            className={`py-2 px-2 rounded-lg font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              channel === "email"
                ? "bg-sky-700 text-white font-semibold shadow-sm"
                : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>邮箱验证码</span>
          </button>
          <button
            type="button"
            onClick={() => switchChannel("password")}
            className={`py-2 px-2 rounded-lg font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              channel === "password"
                ? "bg-sky-700 text-white font-semibold shadow-sm"
                : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>账号密码</span>
          </button>
        </div>

        {step === "input" ? (
          <form onSubmit={handleSendOtp} className="space-y-3.5">
            {isRegister && (
              <div className="space-y-1.5">
                <label className="block text-slate-700 font-medium">称呼或昵称 *</label>
                <div className="relative">
                  <UserRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={displayNameInput}
                    onChange={(e) => setDisplayNameInput(e.target.value)}
                    placeholder="例如：林同学 或 Alex（2 至 40 个字符）"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                  />
                </div>
              </div>
            )}

            {channel === "phone" ? (
              <div className="space-y-1.5">
                <label className="block text-slate-700 font-medium">手机号码 *</label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="例如：13800138000 或 +8613800138000"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-mono focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500 pt-0.5 leading-relaxed">
                  {isRegister
                    ? "支持中国大陆 11 位手机号与国际号码。完成验证码校验后，系统会为您新建账号并同步公开区草稿。"
                    : "输入已注册手机号获取 6 位短信验证码，登录后可恢复学习进度与定制项目记录。"}
                </p>
              </div>
            ) : channel === "email" ? (
              <div className="space-y-1.5">
                <label className="block text-slate-700 font-medium">电子邮箱地址 *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="例如：your-name@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-mono focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500 pt-0.5 leading-relaxed">
                  {isRegister
                    ? "系统将向该邮箱发送 6 位注册验证码，校验通过后立即开通工作台与个人知识库。"
                    : "输入已注册邮箱获取 6 位验证码，校验通过后签发当前会话并同步学习记录。"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-medium">用户名 *</label>
                  <div className="relative">
                    <UserRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      autoComplete="username"
                      required
                      minLength={3}
                      maxLength={64}
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="支持英文用户名或邮箱地址（3 至 64 位）"
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-mono focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-slate-700 font-medium">密码 *</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="password"
                      autoComplete={isRegister ? "new-password" : "current-password"}
                      required
                      minLength={6}
                      maxLength={128}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="至少 6 位字符"
                      className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-mono focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {isRegister && (
              <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[11px] text-slate-600 leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-sky-700 focus:ring-sky-600 cursor-pointer"
                />
                <span>
                  我确认昵称与联系方式归本人使用，同意保存学习进度、笔记与项目记录。
                </span>
              </label>
            )}

            {activeError && (
              <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 leading-relaxed space-y-2">
                <div>{activeError}</div>
                {errorCode === "ACCOUNT_NOT_FOUND" && (
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="text-sky-700 font-semibold hover:underline cursor-pointer"
                  >
                    用当前{channel === "phone" ? "手机号" : "邮箱"}注册新账号 →
                  </button>
                )}
                {errorCode === "ACCOUNT_EXISTS" && (
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="text-sky-700 font-semibold hover:underline cursor-pointer"
                  >
                    改用当前账号直接登录 →
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="submit"
                disabled={
                  submitting ||
                  (channel === "phone"
                    ? !phoneInput.trim()
                    : channel === "email"
                    ? !emailInput.trim()
                    : !usernameInput.trim() || !passwordInput)
                }
                className="w-full py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm transition-colors"
              >
                {channel === "phone" ? (
                  <Smartphone className="w-4 h-4" />
                ) : channel === "email" ? (
                  <Mail className="w-4 h-4" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                <span>
                  {submitting
                    ? channel === "password"
                      ? isRegister
                        ? "正在注册..."
                        : "正在登录..."
                      : "正在发送验证码..."
                    : channel === "password"
                    ? isRegister
                      ? "注册并登录"
                      : "立即登录"
                    : isRegister
                    ? channel === "phone"
                      ? "获取 6 位注册短信验证码"
                      : "发送 6 位注册邮箱验证码"
                    : channel === "phone"
                    ? "获取 6 位登录短信验证码"
                    : "发送 6 位登录邮箱验证码"}
                </span>
              </button>

              <div className="relative flex py-1.5 items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="flex-shrink mx-3 text-slate-400 text-[10px]">
                  其他账号方式
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  void (async () => {
                    setLocalError(null);
                    setSubmitting(true);
                    try {
                      await signInWithGoogle();
                      onClose();
                    } catch (err) {
                      const msg = err instanceof Error ? err.message : "Google 登录失败，请重试。";
                      if (!msg.includes("popup-closed-by-user")) {
                        setLocalError(msg);
                      }
                    } finally {
                      setSubmitting(false);
                    }
                  })();
                }}
                className="w-full py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
              >
                <LogIn className="w-4 h-4 text-sky-700" />
                <span>
                  {isRegister ? "使用 Google 账号注册并登录" : "使用 Google 账号登录"}
                </span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <div className="truncate">
                <span className="font-mono">{activeIdentifier}</span>
                {isRegister && displayNameInput.trim() && (
                  <span className="ml-2 text-slate-500">· {displayNameInput.trim()}</span>
                )}
              </div>
              <button
                type="button"
                onClick={resetToInputStep}
                className="inline-flex items-center gap-1 text-sky-700 hover:underline shrink-0 cursor-pointer font-medium"
              >
                <ArrowLeft className="w-3 h-3" />
                {channel === "phone" ? "更换手机号" : "更换邮箱"}
              </button>
            </div>

            {deliveryHint && (
              <div className="p-3 rounded-xl border border-sky-200 bg-sky-50 text-slate-800 leading-relaxed space-y-1.5">
                <div>{deliveryHint}</div>
                {devPreviewCode && (
                  <div className="font-mono text-base font-bold tracking-[0.25em] text-sky-800 bg-white border border-sky-200 px-3 py-1.5 rounded-lg inline-block">
                    {devPreviewCode}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-slate-700 font-medium">6 位数字验证码 *</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="输入 6 位数字验证码"
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 font-mono tracking-[0.2em] focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600"
                />
              </div>
            </div>

            {activeError && (
              <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 leading-relaxed space-y-2">
                <div>{activeError}</div>
                {errorCode === "ACCOUNT_EXISTS" && (
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="text-sky-700 font-semibold hover:underline cursor-pointer"
                  >
                    改用当前账号直接登录 →
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="submit"
                disabled={submitting || codeInput.replace(/\D/g, "").length !== 6}
                className="w-full py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {submitting
                    ? "正在核验..."
                    : isRegister
                    ? "完成注册并登录"
                    : "验证并登录"}
                </span>
              </button>

              <button
                type="button"
                disabled={submitting || cooldown > 0}
                onClick={() => void handleSendOtp()}
                className="w-full py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {cooldown > 0 ? `重新发送验证码 (${cooldown}s)` : "重新发送验证码"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </NativeDialog>
  );
}
