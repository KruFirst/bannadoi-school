'use client';

import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import FacebookPhotoGallery from '@/components/FacebookPhotoGallery';
import { schoolInfo } from '@/data/schoolData';

export default function GalleryPage() {
  return (
    <div className="bg-[#fcfdfd] py-12 md:py-16">
      <div className="container-custom space-y-10">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-school-green-50 text-school-green-700 text-xs font-semibold">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>คลังภาพกิจกรรมจากโพสต์ Facebook ล่าสุด</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
            แกลเลอรีภาพกิจกรรม {schoolInfo.nameTh}
          </h1>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed">
            ประมวลภาพความประทับใจ กิจกรรมวิชาการ การพัฒนาทักษะชีวิต และบรรยากาศสถานศึกษาที่ดึงตรงจากเพจ Facebook {schoolInfo.nameTh}
          </p>
        </div>

        {/* Live Facebook Photo Gallery */}
        <FacebookPhotoGallery compact={false} />
      </div>
    </div>
  );
}
