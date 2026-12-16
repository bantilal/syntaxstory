import { NUMSKILLZ_PROMO, parsePromos } from '@/lib/float-promos';
import { getSettings } from '@/lib/settings';

/** The Android app's ads: NumSkillz, then the owner's own lines from Admin, Ads. */
export async function GET() {
  const s = await getSettings();
  return Response.json(
    { ads: [NUMSKILLZ_PROMO, ...parsePromos(s.float_promos).promos] },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } },
  );
}
