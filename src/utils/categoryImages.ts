import catCakes from '../assets/images/cat_cakes_1798393962555.jpg';
import catPastriesDesserts from '../assets/images/cat_pastries_desserts_1798393962399.jpg';
import catDonutsBakery from '../assets/images/cat_donuts_bakery_1798393962384.jpg';
import catCookiesChocolates from '../assets/images/cat_cookies_chocolates_1798393984327.jpg';
import catSweets from '../assets/images/cat_sweets_1798393984567.jpg';
import catCafeDrinks from '../assets/images/cat_cafe_drinks_1798393985207.jpg';

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  'birthday cakes': catCakes,
  'wedding cakes': catCakes,
  'customized cakes': catCakes,
  pastries: catPastriesDesserts,
  cupcakes: catPastriesDesserts,
  brownies: catPastriesDesserts,
  desserts: catPastriesDesserts,
  'ice cream': catPastriesDesserts,
  donuts: catDonutsBakery,
  'bakery items': catDonutsBakery,
  cookies: catCookiesChocolates,
  biscuits: catCookiesChocolates,
  chocolates: catCookiesChocolates,
  'traditional sweets': catSweets,
  coffee: catCafeDrinks,
  tea: catCafeDrinks,
  'cold drinks': catCafeDrinks,
  'cafe menu': catCafeDrinks,
  'special combos': catCafeDrinks,
};

export function getCategoryFallbackImage(categoryName?: string): string | undefined {
  if (!categoryName) return undefined;
  const key = categoryName.trim().toLowerCase();
  if (CATEGORY_IMAGE_MAP[key]) return CATEGORY_IMAGE_MAP[key];
  if (key.includes('cake')) return catCakes;
  if (key.includes('sweet') || key.includes('mithai')) return catSweets;
  if (key.includes('cookie') || key.includes('biscuit') || key.includes('choc')) return catCookiesChocolates;
  if (key.includes('donut') || key.includes('bread') || key.includes('bakery')) return catDonutsBakery;
  if (key.includes('coffee') || key.includes('tea') || key.includes('drink') || key.includes('cafe') || key.includes('combo')) return catCafeDrinks;
  return catPastriesDesserts;
}
