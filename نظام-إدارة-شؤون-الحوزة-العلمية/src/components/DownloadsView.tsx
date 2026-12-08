import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Globe,
  Link2,
  Monitor,
  Save,
  Smartphone,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useHawza } from '../context/HawzaContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

function downloadTextFile(
  filename: string,
  content: string,
  mime = 'text/plain;charset=utf-8',
) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function isValidHttpUrl(url?: string): boolean {
  if (!url) return false;
  return /^https?:\/\/\S+$/i.test(url.trim());
}

export const DownloadsView: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const { db, currentUser, updateSettings } = useHawza();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [copied, setCopied] = useState(false);
  const [installNotice, setInstallNotice] = useState('');
  const [showAdminLinks, setShowAdminLinks] = useState(false);
  const [showBuildTools, setShowBuildTools] = useState(false);

  const [appVersionInput, setAppVersionInput] = useState(
    db.settings.appVersion || '2.1.0',
  );
  const [apkUrlInput, setApkUrlInput] = useState(
    db.settings.androidApkUrl || '',
  );
  const [exeUrlInput, setExeUrlInput] = useState(
    db.settings.windowsExeUrl || '',
  );
  const [linksSavedMsg, setLinksSavedMsg] = useState('');

  useEffect(() => {
    setAppVersionInput(db.settings.appVersion || '2.1.0');
    setApkUrlInput(db.settings.androidApkUrl || '');
    setExeUrlInput(db.settings.windowsExeUrl || '');
  }, [
    db.settings.appVersion,
    db.settings.androidApkUrl,
    db.settings.windowsExeUrl,
  ]);

  const isAdmin = currentUser?.role === 'admin';
  const appVersion = db.settings.appVersion || '2.1.0';
  const hasDirectApk = isValidHttpUrl(db.settings.androidApkUrl);
  const hasDirectExe = isValidHttpUrl(db.settings.windowsExeUrl);

  const liveAppUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://hawza.app';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(liveAppUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDirectInstall = async (platformLabel: string) => {
    setInstallNotice('');
    if (isInstalled) {
      setInstallNotice(`التطبيق مثبت بالفعل على هذا الجهاز (${platformLabel}).`);
      return;
    }
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setInstallNotice(
          `تم تثبيت تطبيق الحوزة العلمية على ${platformLabel} بنجاح.`,
        );
      }
      return;
    }
    if (isIOS) {
      setInstallNotice(
        'على أجهزة آيفون/آيباد: اضغط على زر المشاركة (Share) في المتصفح ثم اختر «إضافة إلى الشاشة الرئيسية».',
      );
      return;
    }
    setInstallNotice(
      platformLabel === 'أندرويد'
        ? 'للتثبيت المباشر على أندرويد: افتح الرابط في متصفح Chrome على هاتفك واضغط القائمة (⋮) ثم «تثبيت التطبيق / Install App».'
        : 'للتثبيت المباشر على ويندوز: افتح الرابط في Edge أو Chrome واضغط أيقونة التثبيت في شريط العنوان، أو استخدم مشغّل ويندوز المباشر.',
    );
  };

  const handleSaveDirectLinks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    updateSettings({
      appVersion: appVersionInput.trim() || '2.1.0',
      androidApkUrl: apkUrlInput.trim(),
      windowsExeUrl: exeUrlInput.trim(),
    });
    setLinksSavedMsg('تم حفظ روابط التحميل المباشر (APK و EXE) لجميع المستخدمين.');
    setTimeout(() => setLinksSavedMsg(''), 3500);
  };

  const handleDownloadWindowsLauncher = () => {
    const batContent = `@echo off
title Al-Hawza Al-Ilmiyya
echo Opening Al-Hawza Al-Ilmiyya Desktop App...
where msedge >nul 2>nul
if %errorlevel%==0 (
  start "" msedge --app="${liveAppUrl}" --start-maximized
  exit
)
where chrome >nul 2>nul
if %errorlevel%==0 (
  start "" chrome --app="${liveAppUrl}" --start-maximized
  exit
)
start "" "${liveAppUrl}"
`;
    downloadTextFile(
      'Al-Hawza-Al-Ilmiyya-Windows.bat',
      batContent,
      'application/bat',
    );
  };

  const handleDownloadAndroidScript = () => {
    const script = `#!/usr/bin/env bash
# بناء ملف أندرويد APK لتطبيق الحوزة العلمية
set -e
npm ci
npm run build
npm install --no-save @capacitor/core @capacitor/cli @capacitor/android
npx cap add android || true
npx cap sync android
cd android && ./gradlew assembleDebug
cp app/build/outputs/apk/debug/app-debug.apk ../Al-Hawza-Android.apk
echo "Generated: Al-Hawza-Android.apk"
`;
    downloadTextFile(
      'build-hawza-android-apk.sh',
      script,
      'text/x-shellscript;charset=utf-8',
    );
  };

  const handleDownloadWindowsBuildGuide = () => {
    const script = `@echo off
REM بناء ملف التثبيت Al-Hawza-Windows-Setup.exe على ويندوز عبر Electron
call npm ci
call npm run build
if exist electron\\dist rmdir /s /q electron\\dist
xcopy /E /I /Y dist electron\\dist
echo {"cloudUrl":"${liveAppUrl}"} > electron\\app-config.json
cd electron
call npm install
call npm run dist:win
echo Generated EXE files in: electron\\release\\
pause
`;
    downloadTextFile(
      'build-hawza-windows-exe.bat',
      script,
      'application/bat',
    );
  };

  const handleDownloadGithubWorkflow = () => {
    const yml = `name: Build Android APK and Windows EXE
on:
  workflow_dispatch:
  push:
    tags:
      - 'v*'
permissions:
  contents: write
jobs:
  build-android-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - uses: actions/setup-java@v4
        with: { distribution: 'temurin', java-version: '21' }
      - run: npm ci && npm run build
      - run: npm install --no-save @capacitor/core @capacitor/cli @capacitor/android && (npx cap add android || true) && npx cap sync android
      - working-directory: android
        run: chmod +x gradlew && ./gradlew assembleDebug && cp app/build/outputs/apk/debug/app-debug.apk ../Al-Hawza-Android.apk
      - uses: actions/upload-artifact@v4
        with: { name: Al-Hawza-Android-APK, path: Al-Hawza-Android.apk }
  build-windows-exe:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci && npm run build
      - shell: pwsh
        run: |
          if (Test-Path electron/dist) { Remove-Item -Recurse -Force electron/dist }
          Copy-Item -Recurse -Force dist electron/dist
          '{"cloudUrl":"${liveAppUrl}"}' | Set-Content -Encoding UTF8 electron/app-config.json
      - working-directory: electron
        run: npm install && npm run dist:win
      - uses: actions/upload-artifact@v4
        with: { name: Al-Hawza-Windows-EXE, path: electron/release/*.exe }
`;
    downloadTextFile('build-apk-exe.yml', yml, 'text/yaml;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              مركز تحميل تطبيق «الحوزة العلمية»
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              تحميل مباشر لنسخة أندرويد (APK) ونسخة الكمبيوتر ويندوز (EXE) مع مزامنة سحابية فورية للبيانات من أي مكان.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAdminLinks((v) => !v)}
              className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center justify-center gap-2 self-start sm:self-auto"
            >
              <Link2 className="w-4 h-4 text-emerald-800" />
              <span>
                {showAdminLinks
                  ? 'إخفاء إعداد روابط APK / EXE'
                  : 'إدارة روابط APK و EXE المباشرة'}
              </span>
            </button>
          )}
        </div>
      )}

      {installNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{installNotice}</span>
        </div>
      )}

      {linksSavedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{linksSavedMsg}</span>
        </div>
      )}

      {/* Two Organized Direct Download Cards: Android APK & Windows EXE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Android APK Edition */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-900 text-white flex items-center justify-center shrink-0">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    نسخة أندرويد (Android APK)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono-num">
                    الإصدار {appVersion} · أندرويد 8.0 فأحدث · ملف APK
                  </p>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-2 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">حالة التحميل المباشر:</span>
                <span
                  className={
                    hasDirectApk
                      ? 'font-semibold text-emerald-800'
                      : 'font-medium text-slate-700'
                  }
                >
                  {hasDirectApk
                    ? 'ملف APK متاح للتحميل المباشر'
                    : 'التثبيت المباشر على أندرويد جاهز'}
                </span>
              </div>
              <p className="leading-relaxed text-slate-600">
                تطبيق مستقل للهواتف والأجهزة اللوحية بواجهة عربية RTL ومزامنة فورية للعلامات والحضور والجدول والإفادات.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            {hasDirectApk ? (
              <>
                <a
                  href={db.settings.androidApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل مباشر لملف APK (أندرويد)</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleDirectInstall('أندرويد')}
                  className="w-full min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4 text-emerald-800" />
                  <span>أو تثبيت فوري كتطبيق على الهاتف</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => void handleDirectInstall('أندرويد')}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>تثبيت مباشر لنسخة أندرويد</span>
                </button>
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                  <span>
                    {isAdmin
                      ? 'لإتاحة تحميل ملف .apk مباشر، أضف رابطه من زر الإدارة.'
                      : 'لتثبيت ملف APK المباشر، سيظهر الزر فور نشر الرابط من الإدارة.'}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowAdminLinks(true)}
                      className="text-emerald-800 font-semibold hover:underline shrink-0"
                    >
                      إضافة رابط APK
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </section>

        {/* 2. Windows EXE Edition */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <Monitor className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    نسخة الكمبيوتر ويندوز (Windows EXE)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono-num">
                    الإصدار {appVersion} · ويندوز 10 / 11 (64-bit) · ملف EXE
                  </p>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-2 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">حالة التحميل المباشر:</span>
                <span
                  className={
                    hasDirectExe
                      ? 'font-semibold text-emerald-800'
                      : 'font-medium text-slate-700'
                  }
                >
                  {hasDirectExe
                    ? 'ملف EXE متاح للتحميل المباشر'
                    : 'مشغّل ويندوز وتثبيت قائمة ابدأ جاهزان'}
                </span>
              </div>
              <p className="leading-relaxed text-slate-600">
                برنامج سطح مكتب مستقل لشاشات الكمبيوتر، مثالي للإدارة والمدرسين لطباعة كشوف العلامات A4 وتصدير الجداول.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            {hasDirectExe ? (
              <>
                <a
                  href={db.settings.windowsExeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل مباشر لملف EXE (ويندوز)</span>
                </a>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleDirectInstall('ويندوز')}
                    className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center justify-center gap-1.5"
                  >
                    <Monitor className="w-3.5 h-3.5 text-slate-800" />
                    <span>تثبيت في قائمة ابدأ</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadWindowsLauncher}
                    className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-800" />
                    <span>مشغّل ويندوز الفوري</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleDownloadWindowsLauncher}
                  className="w-full min-h-[48px] px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل مباشر لنسخة ويندوز (مشغّل سطح المكتب)</span>
                </button>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleDirectInstall('ويندوز')}
                    className="text-xs font-semibold text-slate-800 hover:text-emerald-800 inline-flex items-center gap-1.5 min-h-[36px]"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>تثبيت كتطبيق في قائمة ابدأ</span>
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowAdminLinks(true)}
                      className="text-[11px] text-emerald-800 font-semibold hover:underline"
                    >
                      إضافة رابط EXE مباشر
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Admin Panel: Configure Direct APK & EXE Release URLs */}
      {isAdmin && showAdminLinks && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                ربط روابط التحميل المباشر لنسختي APK و EXE
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                أدخل الرابط المباشر لملف APK (أندرويد) وملف EXE (ويندوز) من GitHub Releases أو التخزين السحابي، وسيظهر زر التحميل المباشر فوراً لجميع المستخدمين.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveDirectLinks} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  رقم الإصدار
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={appVersionInput}
                  onChange={(e) => setAppVersionInput(e.target.value)}
                  placeholder="2.1.0"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  رابط تحميل أندرويد المباشر (.apk)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={apkUrlInput}
                  onChange={(e) => setApkUrlInput(e.target.value)}
                  placeholder="https://.../Al-Hawza-Android.apk"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-xs font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  رابط تحميل ويندوز المباشر (.exe)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={exeUrlInput}
                  onChange={(e) => setExeUrlInput(e.target.value)}
                  placeholder="https://.../Al-Hawza-Windows-Setup.exe"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 text-xs font-mono-num"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500">
                يُحفظ الرابط سحابياً في قاعدة البيانات ويمكن تعديله في أي وقت.
              </span>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 inline-flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>حفظ روابط التحميل المباشر</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Live Cloud Access Link */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-emerald-800 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900">
              الرابط السحابي المباشر للوصول من أي مكان
            </div>
            <div
              className="text-xs text-slate-500 font-mono-num truncate mt-0.5"
              dir="ltr"
            >
              {liveAppUrl}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyLink()}
          className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-700" />
              <span>تم نسخ الرابط</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>نسخ رابط الحوزة العلمية</span>
            </>
          )}
        </button>
      </section>

      {/* Collapsible Automated Build Tools for Admin / Developers */}
      {!compact && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowBuildTools((v) => !v)}
            className="w-full min-h-[54px] px-5 py-3 flex items-center justify-between text-right hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <FileCode2 className="w-4 h-4 text-slate-600" />
              <div>
                <div className="text-sm font-bold text-slate-900">
                  أدوات توليد حزمتي APK و EXE الرسميتين (للمسؤول التقني)
                </div>
                <div className="text-xs text-slate-500">
                  ملفات Capacitor لأندرويد و Electron لويندوز وسير عمل GitHub Actions الجاهز
                </div>
              </div>
            </div>
            {showBuildTools ? (
              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
            )}
          </button>

          {showBuildTools && (
            <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                يحتوي المشروع بالفعل على مجلد <span className="font-mono-num font-semibold" dir="ltr">electron/</span> وملف <span className="font-mono-num font-semibold" dir="ltr">capacitor.config.json</span> وسير عمل <span className="font-mono-num font-semibold" dir="ltr">.github/workflows/build-apk-exe.yml</span> لإنتاج ملفي <span className="font-mono-num font-semibold" dir="ltr">Al-Hawza-Android.apk</span> و <span className="font-mono-num font-semibold" dir="ltr">Al-Hawza-Windows-Setup.exe</span> تلقائياً ثم لصق رابطيهما المباشرين في خانة روابط التحميل أعلاه.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadGithubWorkflow}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-800" />
                  <span>ملف البناء التلقائي (GitHub)</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadAndroidScript}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-800" />
                  <span>سكربت بناء APK (أندرويد)</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadWindowsBuildGuide}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-slate-800" />
                  <span>سكربت بناء EXE (ويندوز)</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
