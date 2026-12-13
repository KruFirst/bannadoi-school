'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Image as ImageIcon,
  Maximize2,
  X,
  Calendar,
  RefreshCw,
  ArrowRight,
  Camera,
  Video,
} from 'lucide-react';
import { schoolInfo } from '@/data/schoolData';

export interface FacebookPhotoItem {
  id: string;
  imageUrl: string;
  title: string;
  caption: string;
  date: string;
  permalinkUrl: string;
}

interface FacebookPhotoGalleryProps {
  compact?: boolean;
}

const FACEBOOK_PAGE_URL =
  schoolInfo.facebookUrl || 'https://www.facebook.com/nadoischool.msn';
const FACEBOOK_PHOTOS_URL = `${FACEBOOK_PAGE_URL}/photos`;
const FACEBOOK_VIDEOS_URL = `${FACEBOOK_PAGE_URL}/videos`;

export default function FacebookPhotoGallery({
  compact = false,
}: FacebookPhotoGalleryProps) {
  const [photos, setPhotos] = useState<FacebookPhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<'facebook_graph_api' | 'embed_fallback'>(
    'embed_fallback'
  );
  const [selectedPhoto, setSelectedPhoto] = useState<FacebookPhotoItem | null>(
    null
  );
  const [embedWidth, setEmbedWidth] = useState(500);
  const containerRef = useRef<HTMLDivElement>(null);

  const limit = compact ? 8 : 18;

  const fetchPhotos = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/facebook/photos?limit=${limit}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setPhotos(json.data);
        setSource('facebook_graph_api');
      } else {
        setPhotos([]);
        setSource('embed_fallback');
      }
    } catch {
      setPhotos([]);
      setSource('embed_fallback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit]);

  useEffect(() => {
    const updateWidth = () => {
      if (!containerRef.current) return;
      const available = Math.floor(containerRef.current.clientWidth);
      setEmbedWidth(Math.max(280, Math.min(500, available)));
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [source]);

  if (loading) {
    return (
      <div
        className={`grid gap-4 ${
          compact
            ? 'grid-cols-2 md:grid-cols-4'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {Array.from({ length: compact ? 4 : 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-slate-100 animate-pulse h-48 md:h-56"
          />
        ))}
      </div>
    );
  }

  // Live Graph API photo grid
  if (source === 'facebook_graph_api' && photos.length > 0) {
    return (
      <>
        <div
          className={`grid gap-4 md:gap-5 ${
            compact
              ? 'grid-cols-2 md:grid-cols-4'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {photos.map((photo) => (
            <div
              key={photo.id}
              onClick={() => setSelectedPhoto(photo)}
              className="group relative rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-sm cursor-pointer card-hover"
            >
              <div
                className={`relative overflow-hidden bg-slate-100 ${
                  compact ? 'h-44 md:h-52' : 'h-60'
                }`}
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3 text-white">
                  <div className="self-end p-1.5 rounded-lg bg-black/45 backdrop-blur-xs">
                    <Maximize2 className="w-4 h-4 text-white" />
                  </div>
                  <div className="space-y-0.5">
                    {photo.date && (
                      <span className="text-[10px] text-slate-200 block">
                        {photo.date}
                      </span>
                    )}
                    <span className="text-xs font-medium line-clamp-2">
                      {photo.title}
                    </span>
                  </div>
                </div>
              </div>

              {!compact && (
                <div className="p-4 space-y-1.5">
                  {photo.date && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Calendar className="w-3 h-3" />
                      <span>{photo.date}</span>
                    </div>
                  )}
                  <h3 className="font-bold text-sm text-slate-800 group-hover:text-school-green-700 transition-colors line-clamp-1">
                    {photo.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {photo.caption}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={FACEBOOK_PHOTOS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs md:text-sm font-semibold shadow-sm transition-all"
          >
            <Camera className="w-4 h-4" />
            <span>ดูอัลบั้มภาพกิจกรรมทั้งหมดบน Facebook</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {compact && (
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 hover:border-slate-400 bg-white text-slate-700 text-xs md:text-sm font-semibold transition-all"
            >
              <span>ดูแกลเลอรีทั้งหมด</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {/* Lightbox Modal */}
        {selectedPhoto && (
          <div
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl"
            >
              <div className="relative max-h-[65vh] bg-slate-950 flex items-center justify-center">
                <img
                  src={selectedPhoto.imageUrl}
                  alt={selectedPhoto.title}
                  className="max-h-[65vh] w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">
                    <ImageIcon className="w-3 h-3" />
                    <span>ภาพจากเพจ Facebook {schoolInfo.nameTh}</span>
                  </span>
                  {selectedPhoto.date && (
                    <span className="text-xs text-slate-400">
                      {selectedPhoto.date}
                    </span>
                  )}
                </div>
                <p className="text-xs md:text-sm text-slate-700 leading-relaxed whitespace-pre-line max-h-36 overflow-y-auto">
                  {selectedPhoto.caption}
                </p>
                <div className="pt-2 flex justify-end">
                  <a
                    href={selectedPhoto.permalinkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold transition-colors"
                  >
                    <span>ดูโพสต์ต้นฉบับบน Facebook</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Fallback when Graph API token is not configured yet: Live Facebook Page Photos/Posts Embed
  const embedHeight = compact ? 520 : 720;
  const embedSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    FACEBOOK_PAGE_URL
  )}&tabs=timeline&width=${embedWidth}&height=${embedHeight}&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Direct Facebook Album Links */}
        <div className="lg:col-span-5 space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
            <Camera className="w-3.5 h-3.5" />
            <span>อัลบั้มภาพกิจกรรม Facebook ล่าสุด</span>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
              ชมภาพบรรยากาศกิจกรรมล่าสุดจากเพจ {schoolInfo.nameTh}
            </h3>
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
              ภาพกิจกรรมนักเรียน การเรียนการสอน การแข่งขันทักษะวิชาการ และกิจกรรมชุมชนทั้งหมดจะอัปเดตสดใหม่จากโพสต์ล่าสุดของเพจ Facebook โรงเรียนบ้านนาดอยโดยตรง
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <a
              href={FACEBOOK_PHOTOS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs md:text-sm font-bold shadow-sm transition-all"
            >
              <Camera className="w-4 h-4" />
              <span>เปิดดูอัลบั้มภาพทั้งหมดบน Facebook</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <a
              href={FACEBOOK_VIDEOS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 hover:border-slate-400 bg-slate-50 hover:bg-white text-slate-700 text-xs md:text-sm font-semibold transition-all"
            >
              <Video className="w-4 h-4 text-school-green-700" />
              <span>ชมคลิปวิดีโอกิจกรรมโรงเรียน</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {compact && (
              <Link
                href="/gallery"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-school-green-700 hover:bg-school-green-50 text-xs md:text-sm font-semibold transition-colors"
              >
                <span>ไปที่หน้าแกลเลอรีภาพกิจกรรม</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Right: Live Facebook Posts/Photos Stream */}
        <div
          ref={containerRef}
          className="lg:col-span-7 flex flex-col items-center justify-center w-full"
        >
          <div className="w-full flex justify-center rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 p-2">
            <iframe
              key={embedWidth}
              title="ภาพกิจกรรมล่าสุดจาก Facebook โรงเรียนบ้านนาดอย"
              src={embedSrc}
              width={embedWidth}
              height={embedHeight}
              style={{ border: 'none', overflow: 'hidden' }}
              scrolling="no"
              frameBorder={0}
              allowFullScreen={true}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              className="rounded-xl max-w-full bg-white"
            />
          </div>
          <button
            type="button"
            onClick={fetchPhotos}
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-600 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>รีเฟรชข้อมูลภาพล่าสุด</span>
          </button>
        </div>
      </div>
    </div>
  );
}
