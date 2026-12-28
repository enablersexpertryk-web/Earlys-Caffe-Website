import prodChocFudgeCake from '../assets/images/prod_choc_fudge_cake_1798394823973.jpg';
import prodLotusCake from '../assets/images/prod_lotus_cake_1798394824016.jpg';
import catCakes from '../assets/images/cat_cakes_1798393962555.jpg';
import catPastriesDesserts from '../assets/images/cat_pastries_desserts_1798393962399.jpg';
import catDonutsBakery from '../assets/images/cat_donuts_bakery_1798393962384.jpg';
import catCookiesChocolates from '../assets/images/cat_cookies_chocolates_1798393984327.jpg';
import prodWalnutBrownie from '../assets/images/prod_walnut_brownie_1798394825831.jpg';
import prodGulabJamun from '../assets/images/prod_gulab_jamun_1798394826880.jpg';
import prodSpanishLatte from '../assets/images/prod_spanish_latte_1798394826572.jpg';
import prodClubSandwich from '../assets/images/prod_club_sandwich_1798394826541.jpg';

/**
 * Bundled high-resolution studio photos for the 10 signature Earle's Cafe products.
 * Used as automatic display images until Admin uploads custom photos to Supabase Storage.
 */
const PRODUCT_IMAGE_BY_SKU: Record<string, string> = {
  'EC-0001': prodChocFudgeCake,
  'EC-0004': prodLotusCake,
  'EC-0003': catCakes,
  'EC-0009': catPastriesDesserts,
  'EC-0017': catDonutsBakery,
  'EC-0018': catCookiesChocolates,
  'EC-0024': prodWalnutBrownie,
  'EC-0028': prodGulabJamun,
  'EC-0042': prodSpanishLatte,
  'EC-0047': prodClubSandwich,
};

export function getBundledProductImage(sku?: string): string | undefined {
  if (!sku) return undefined;
  return PRODUCT_IMAGE_BY_SKU[sku.trim().toUpperCase()];
}
