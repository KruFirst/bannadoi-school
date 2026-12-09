'use client';

import React from 'react';
import { Newspaper } from 'lucide-react';
import FacebookFeed from '@/components/FacebookFeed';
import { schoolInfo } from '@/data/schoolData';

export default function NewsPage() {
  return (
    <div className="bg-[#fcfdfd] py-12 md:py-16">
      <div className="container-custom space-y-10">
        {/* Header */}
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-school-green-50 text-school-green-700 text-xs font-semibold">
            <Newspaper className="w-3.5 h-3.5" />
            <span>ศูนย์ข่าวสารและการประชาสัมพันธ์ (Facebook Live Feed)</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
            ข่าวสารและกิจกรรม {schoolInfo.nameTh}
          </h1>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed">
            ติดตามข่าวสาร ประกาศประชาสัมพันธ์ และภาพกิจกรรมล่าสุดที่ดึงข้อมูลโดยตรงจากเพจ Facebook {schoolInfo.nameTh}
          </p>
        </div>

        {/* Live Facebook Feed */}
        <FacebookFeed compact={false} />
      </div>
    </div>
  );
}
