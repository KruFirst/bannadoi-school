'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Newspaper,
  Calendar,
  MessageCircle,
  Sparkles,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { schoolInfo } from '@/data/schoolData';

interface FacebookFeedProps {
  compact?: boolean;
}

type FacebookTab = 'timeline' | 'events' | 'messages';

const FACEBOOK_PAGE_URL =
  schoolInfo.facebookUrl || 'https://www.facebook.com/nadoischool.msn';

const tabOptions: { key: FacebookTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'timeline', label: 'ฟีดข่าวล่าสุด', icon: Newspaper },
  { key: 'events', label: 'กิจกรรม', icon: Calendar },
  { key: 'messages', label: 'ส่งข้อความ', icon: MessageCircle },
];

export default function FacebookFeed({ compact = false }: FacebookFeedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [embedWidth, setEmbedWidth] = useState<number>(500);
  const [activeTab, setActiveTab] = useState<FacebookTab>('timeline');
  const [isLoaded, setIsLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const embedHeight = compact ? 600 : 760;

  useEffect(() => {
    const updateWidth = () => {
      if (!containerRef.current) return;
      const available = Math.floor(containerRef.current.clientWidth);
      // Facebook Page Plugin supports width between 180 and 500 pixels
      const clamped = Math.max(280, Math.min(500, available));
      setEmbedWidth(clamped);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setIsLoaded(false);
  }, [activeTab, embedWidth, reloadKey]);

  const pluginSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    FACEBOOK_PAGE_URL
  )}&tabs=${activeTab}&width=${embedWidth}&height=${embedHeight}&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Official Facebook Page Info Card */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 md:p-8 space-y-6">
          {/* Page Identity */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center shrink-0 shadow-xs">
              <img
                src="/logo.png"
                alt={schoolInfo.nameTh}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold mb-1">
                <Sparkles className="w-3 h-3" />
                <span>เพจทางการ (Official Facebook)</span>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-slate-800 truncate">
                {schoolInfo.nameTh}
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {schoolInfo.facebook}
              </p>
            </div>
          </div>

          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
            ข่าวสาร ประกาศสำคัญ ภาพบรรยากาศกิจกรรมนักเรียน และความเคลื่อนไหวของ{schoolInfo.nameTh} จะถูกอัปเดตและดึงมาแสดงผลแบบเรียลไทม์จากหน้าเพจ Facebook ของโรงเรียนโดยตรง
          </p>

          {/* Benefits / Highlights */}
          <ul className="space-y-2.5 text-xs text-slate-600">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-school-green-600 shrink-0" />
              <span>อัปเดตข่าวประชาสัมพันธ์และกิจกรรมใหม่ทันทีที่โพสต์บนเพจ</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-school-green-600 shrink-0" />
              <span>สามารถกดถูกใจ แชร์ หรือเปิดดูอัลบั้มภาพฉบับเต็มบน Facebook ได้</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-school-green-600 shrink-0" />
              <span>รองรับการส่งข้อความสอบถามถึงโรงเรียนผ่าน Facebook Messenger</span>
            </li>
          </ul>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 pt-2">
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs md:text-sm font-bold shadow-sm transition-all"
            >
              <span>เปิดดูเพจ Facebook โรงเรียนบ้านนาดอย</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {compact && (
              <Link
                href="/news"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-white text-slate-700 text-xs md:text-sm font-semibold transition-all"
              >
                <span>ดูหน้าศูนย์ข่าวสารแบบเต็ม</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Helpful Note if browser blocks tracking cookies */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200/70 p-4 text-xs text-slate-500 leading-relaxed">
          <strong className="text-slate-700">หมายเหตุ:</strong> หากเบราว์เซอร์ของท่านเปิดโหมดป้องกันการติดตาม (Tracking Protection) หรือยังไม่ได้เข้าสู่ระบบ Facebook อาจทำให้ฟีดข่าวแสดงผลไม่ครบถ้วน ท่านสามารถกดปุ่ม{' '}
          <a
            href={FACEBOOK_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline font-medium"
          >
            เปิดดูเพจ Facebook
          </a>{' '}
          เพื่อรับชมโพสต์ทั้งหมดได้ทันที
        </div>
      </div>

      {/* Right Column: Live Facebook Timeline Embed */}
      <div className="lg:col-span-7">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-6 space-y-4">
          {/* Toolbar: Tabs & Refresh */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {tabOptions.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#1877F2] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              title="โหลดฟีดข่าวใหม่"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>รีเฟรช</span>
            </button>
          </div>

          {/* Responsive Embed Container */}
          <div
            ref={containerRef}
            className="w-full flex flex-col items-center justify-center relative min-h-[500px]"
          >
            {!isLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/90 rounded-2xl z-10 gap-3 text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
                <span className="text-xs font-medium">
                  กำลังโหลดฟีดข่าวจากเพจ Facebook โรงเรียนบ้านนาดอย...
                </span>
              </div>
            )}

            <iframe
              key={`${activeTab}-${embedWidth}-${reloadKey}`}
              title="Facebook Page โรงเรียนบ้านนาดอย"
              src={pluginSrc}
              width={embedWidth}
              height={embedHeight}
              style={{ border: 'none', overflow: 'hidden' }}
              scrolling="no"
              frameBorder={0}
              allowFullScreen={true}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              onLoad={() => setIsLoaded(true)}
              className="rounded-xl max-w-full bg-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
