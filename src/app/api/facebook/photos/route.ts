import { NextResponse } from 'next/server';

export const runtime = 'edge';

export interface FacebookPhotoItem {
  id: string;
  imageUrl: string;
  title: string;
  caption: string;
  date: string;
  permalinkUrl: string;
}

function formatThaiDate(isoDate?: string): string {
  if (!isoDate) return '';
  try {
    const d = new Date(isoDate);
    return d.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limitParam = parseInt(searchParams.get('limit') || '12', 10);
  const limit = Number.isNaN(limitParam) ? 12 : Math.min(Math.max(limitParam, 1), 24);

  const accessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  const pageId = process.env.FACEBOOK_PAGE_ID || 'nadoischool.msn';

  if (!accessToken) {
    return NextResponse.json(
      {
        success: true,
        source: 'embed_fallback',
        configured: false,
        data: [],
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  }

  try {
    const fields =
      'id,message,created_time,permalink_url,full_picture,attachments{media{image{src}},subattachments{media{image{src}},url}}';
    const graphUrl = `https://graph.facebook.com/v21.0/${encodeURIComponent(
      pageId
    )}/posts?fields=${encodeURIComponent(fields)}&limit=15&access_token=${encodeURIComponent(
      accessToken
    )}`;

    const res = await fetch(graphUrl, {
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Facebook Graph API error:', res.status, errText);
      return NextResponse.json(
        {
          success: true,
          source: 'embed_fallback',
          configured: true,
          error: 'ไม่สามารถเชื่อมต่อ Facebook Graph API ได้ชั่วคราว',
          data: [],
        },
        { status: 200 }
      );
    }

    const json = (await res.json()) as { data?: any[] };
    const posts = Array.isArray(json.data) ? json.data : [];

    const photos: FacebookPhotoItem[] = [];
    const seenUrls = new Set<string>();

    for (const post of posts) {
      const rawMessage = typeof post.message === 'string' ? post.message.trim() : '';
      const firstLine =
        rawMessage.split('\n').find((line: string) => line.trim().length > 0) ||
        'ภาพกิจกรรมโรงเรียนบ้านนาดอย';
      const title = firstLine.length > 80 ? `${firstLine.slice(0, 80)}...` : firstLine;
      const caption = rawMessage || 'ภาพกิจกรรมล่าสุดจากเพจ Facebook โรงเรียนบ้านนาดอย';
      const date = formatThaiDate(post.created_time);
      const permalinkUrl =
        post.permalink_url || 'https://www.facebook.com/nadoischool.msn/photos';

      const candidateUrls: string[] = [];

      // Collect subattachments (multi-photo posts)
      const attachments = post.attachments?.data || [];
      for (const att of attachments) {
        const sub = att.subattachments?.data || [];
        for (const item of sub) {
          const src = item?.media?.image?.src;
          if (src) candidateUrls.push(src);
        }
        if (att?.media?.image?.src) {
          candidateUrls.push(att.media.image.src);
        }
      }

      // Fallback to post full_picture
      if (candidateUrls.length === 0 && post.full_picture) {
        candidateUrls.push(post.full_picture);
      }

      // Take up to 4 photos per post so multiple recent posts are represented
      let addedFromPost = 0;
      for (const url of candidateUrls) {
        if (seenUrls.has(url)) continue;
        seenUrls.add(url);
        photos.push({
          id: `${post.id}-${addedFromPost}`,
          imageUrl: url,
          title,
          caption,
          date,
          permalinkUrl,
        });
        addedFromPost += 1;
        if (addedFromPost >= 4 || photos.length >= limit) break;
      }

      if (photos.length >= limit) break;
    }

    return NextResponse.json(
      {
        success: true,
        source: 'facebook_graph_api',
        configured: true,
        data: photos,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
        },
      }
    );
  } catch (error) {
    console.error('Error fetching Facebook photos:', error);
    return NextResponse.json(
      {
        success: true,
        source: 'embed_fallback',
        configured: true,
        data: [],
      },
      { status: 200 }
    );
  }
}
