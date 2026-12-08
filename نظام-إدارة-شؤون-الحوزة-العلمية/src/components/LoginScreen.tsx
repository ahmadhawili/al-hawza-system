import {
  BookOpen,
  Cloud,
  Download,
  KeyRound,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useHawza } from '../context/HawzaContext';
import { getRoleLabel } from '../utils/calculations';
import { DownloadsView } from './DownloadsView';
import { PWAInstallButton } from './PWAInstallButton';

export const LoginScreen: React.FC = () => {
  const {
    db,
    cloudStatus,
    cloudError,
    firebaseUser,
    signInWithGoogleCloud,
    loginByCredentials,
    loginAsUser,
    logout,
  } = useHawza();
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [downloadsOpen, setDownloadsOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginByCredentials(code, pin);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const quickDemoUsers = [
    db.users.find((u) => u.role === 'admin' && u.active),
    db.users.find((u) => u.id === 'usr_t_1' && u.active),
    db.users.find((u) => u.id === 'usr_t_2' && u.active),
    db.users.find((u) => u.id === 'usr_s_1' && u.active),
    db.users.find((u) => u.id === 'usr_s_10' && u.active),
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <span className="font-serif-hawza text-xl font-bold text-emerald-900 whitespace-nowrap truncate">
            الحوزة العلمية
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDownloadsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap min-h-[40px]"
            >
              <Download className="w-4 h-4 text-emerald-800 shrink-0" />
              <span>تحميل (أندرويد / ويندوز)</span>
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Primary Column: Cloud Sign-In & Credential Login */}
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-4 mb-6">
                {!imgFailed ? (
                  <img
                    src="/src/assets/images/hawza_emblem_1796662401864.jpg"
                    alt="شعار الحوزة العلمية"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-16 h-16 rounded-xl object-contain border border-slate-200 bg-white p-1 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-emerald-900 text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-8 h-8" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium text-emerald-800">
                    {db.settings.branchName}
                  </p>
                  <h1 className="font-serif-hawza text-2xl sm:text-3xl font-bold text-slate-900 leading-snug mt-0.5">
                    الحوزة العلمية
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    العام الدراسي: {db.settings.academicYear}
                  </p>
                </div>
              </div>

              {/* Cloud Access CTA */}
              <div className="mb-5 p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <Cloud className="w-4 h-4 shrink-0" />
                  <span>الدخول السحابي المباشر (مزامنة من أي مكان)</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  سجّل دخولك عبر حساب Google للوصول إلى قاعدة بيانات الحوزة العلمية السحابية من هاتفك الأندرويد أو جهاز ويندوز في أي وقت.
                </p>

                {cloudStatus === 'pending_access' && firebaseUser ? (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 space-y-2">
                    <p>
                      تم التحقق من حسابك (<strong>{firebaseUser.email}</strong>)، ولكن لم يتم ربطه بملف طالب أو مدرس بعد. يرجى تزويد الإدارة برمز المستخدم التالي لربط حسابك:
                    </p>
                    <div
                      className="font-mono-num bg-white border border-amber-200 rounded px-2 py-1 text-[11px] select-all"
                      dir="ltr"
                    >
                      {firebaseUser.uid}
                    </div>
                    <button
                      type="button"
                      onClick={() => void logout()}
                      className="text-xs font-semibold text-amber-900 underline"
                    >
                      تسجيل الخروج من هذا الحساب
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={cloudStatus === 'connecting'}
                    onClick={() => void signInWithGoogleCloud()}
                    className="w-full min-h-[48px] rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                  >
                    <Cloud className="w-4 h-4" />
                    <span>
                      {cloudStatus === 'connecting'
                        ? 'جاري الاتصال بالسحابة...'
                        : 'تسجيل الدخول السحابي عبر Google'}
                    </span>
                  </button>
                )}

                {cloudError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
                    {cloudError}
                  </div>
                )}
              </div>

              <div className="relative my-5 flex items-center">
                <div className="flex-1 border-t border-slate-200" />
                <span className="px-3 text-xs text-slate-400">
                  أو الدخول برمز الطالب / المدرس
                </span>
                <div className="flex-1 border-t border-slate-200" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="login-code"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    رمز الدخول أو رقم الطالب
                  </label>
                  <input
                    id="login-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="مثال: admin أو t-baqir أو 101"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-pin"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    الرمز السري
                  </label>
                  <input
                    id="login-pin"
                    type="password"
                    inputMode="numeric"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="أدخل الرمز السري"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    required
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>دخول برمز الحساب</span>
                </button>
              </form>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
              <span>إشراف: {db.settings.deanName}</span>
              <span>سحابي · أندرويد · ويندوز</span>
            </div>
          </section>

          {/* Secondary Column: Quick Demo Accounts + Downloads shortcut */}
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                الدخول السريع لمعاينة الأدوار
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                يمكنك استعراض جميع أقسام الحوزة العلمية فوراً (المستويات، الجدول الأسبوعي، العلامات، الحضور، التكاليف والمباحثة، الأعذار، والإفادات الرسمية).
              </p>

              <div className="mt-5 divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {quickDemoUsers.map((user) => {
                  if (!user) return null;
                  const levelName = user.levelId
                    ? db.levels.find((l) => l.id === user.levelId)?.name
                    : null;
                  const roleIcon =
                    user.role === 'admin' ? (
                      <ShieldCheck className="w-5 h-5 text-emerald-800" />
                    ) : user.role === 'teacher' ? (
                      <UserCheck className="w-5 h-5 text-amber-700" />
                    ) : (
                      <Users className="w-5 h-5 text-slate-700" />
                    );

                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => loginAsUser(user.id)}
                      className="w-full min-h-[58px] px-4 py-3 bg-white hover:bg-slate-50 active:bg-slate-100 transition-colors flex items-center justify-between gap-3 text-right"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                          {roleIcon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {user.fullName}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 truncate">
                            <span className="font-medium text-emerald-800">
                              {getRoleLabel(user.role)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">
                              {user.code} / {user.pin}
                            </span>
                            {levelName && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{levelName}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0">
                        دخول
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-900 block mb-0.5">
                  تتوفر نسختان للتحميل المباشر
                </strong>
                ثبّت تطبيق «الحوزة العلمية» على هاتفك الأندرويد أو حاسوبك بنظام ويندوز.
              </div>
              <button
                type="button"
                onClick={() => setDownloadsOpen(true)}
                className="min-h-[42px] px-4 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>مركز التحميل</span>
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* Downloads Modal from Login Screen */}
      {downloadsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-4xl rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <h2 className="text-base font-bold text-slate-900">
                تحميل تطبيق «الحوزة العلمية» للأندرويد والويندوز
              </h2>
              <button
                type="button"
                onClick={() => setDownloadsOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-800 rounded-lg"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <DownloadsView compact />
          </div>
        </div>
      )}
    </div>
  );
};
