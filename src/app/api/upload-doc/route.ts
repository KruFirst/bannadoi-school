import { NextResponse } from 'next/server';

export const runtime = 'edge';

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(bytes);
    const mimeType = file.type || 'application/pdf';
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const dotIndex = file.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? file.name.slice(dotIndex) : '.pdf';
    const fileSizeFormatted = file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.round(file.size / 1024)} KB`;

    return NextResponse.json({
      success: true,
      url: dataUrl,
      fileName: file.name,
      fileSize: fileSizeFormatted,
      fileType: ext.replace('.', '').toLowerCase(),
    });
  } catch (error) {
    console.error('Document upload error:', error);
    return NextResponse.json({ success: false, error: 'Document upload failed' }, { status: 500 });
  }
}
