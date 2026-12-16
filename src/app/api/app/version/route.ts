import { getSettings } from '@/lib/settings';

/** The Android app reads this to tell people about a new version (Admin, Settings, Android app). */
export async function GET() {
  const s = await getSettings();
  return Response.json(
    { version: s.app_version, minVersion: s.app_min_version, notes: s.app_update_notes, apkUrl: s.app_apk_url, playUrl: s.app_playstore_url },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } },
  );
}
