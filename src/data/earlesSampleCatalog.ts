import { ProductVariant } from '../types';

export interface SampleCatalogItem {
  sku: string;
  barcode: string;
  name: string;
  categoryName: string;
  salePrice: number;
  weight: string;
  description: string;
  variants: ProductVariant[];
}

const CAKE_WEIGHTS: ProductVariant[] = [
  { label: 'Weight', value: '1 lb' },
  { label: 'Weight', value: '2 lb' },
  { label: 'Weight', value: '3 lb' },
];

const COOKIE_PACKS: ProductVariant[] = [
  { label: 'Pack', value: '250g Box' },
  { label: 'Pack', value: '500g Box' },
  { label: 'Pack', value: '1 kg Box' },
];

const SWEET_PACKS: ProductVariant[] = [
  { label: 'Pack', value: '500g' },
  { label: 'Pack', value: '1 kg' },
];

const CUP_SIZES: ProductVariant[] = [
  { label: 'Size', value: 'Regular' },
  { label: 'Size', value: 'Large' },
];

/**
 * 50 editable starter launch catalog entries across all 19 Earle's Cafe categories.
 * Initial stock is strictly 0 and purchase price is strictly 0 until entered by Admin.
 * Replace or customize names, prices, descriptions, SKUs, and barcodes anytime in Admin.
 */
export const EARLES_SAMPLE_50_PRODUCTS: SampleCatalogItem[] = [
  // Birthday Cakes (4)
  { sku: 'EC-0001', barcode: '890500000001', name: 'Belgian Chocolate Fudge Cake', categoryName: 'Birthday Cakes', salePrice: 2800, weight: '2 lb', description: 'Rich layered chocolate sponge finished with smooth fudge ganache.', variants: CAKE_WEIGHTS },
  { sku: 'EC-0002', barcode: '890500000002', name: 'Fresh Strawberry Cream Cake', categoryName: 'Birthday Cakes', salePrice: 2600, weight: '2 lb', description: 'Light vanilla sponge layered with fresh whipped cream and strawberries.', variants: CAKE_WEIGHTS },
  { sku: 'EC-0003', barcode: '890500000003', name: 'Red Velvet Cream Cheese Cake', categoryName: 'Birthday Cakes', salePrice: 3200, weight: '2 lb', description: 'Classic velvety cocoa sponge paired with tangy cream cheese frosting.', variants: CAKE_WEIGHTS },
  { sku: 'EC-0004', barcode: '890500000004', name: 'Lotus Biscoff Drip Cake', categoryName: 'Birthday Cakes', salePrice: 3400, weight: '2 lb', description: 'Caramelized biscuit butter cream cake topped with Biscoff crumb.', variants: CAKE_WEIGHTS },

  // Wedding Cakes (2)
  { sku: 'EC-0005', barcode: '890500000005', name: 'Two-Tier Classic Floral Wedding Cake', categoryName: 'Wedding Cakes', salePrice: 14500, weight: '6 lb', description: 'Elegant two-tier celebration cake finished to order with custom florals.', variants: [{ label: 'Tier', value: '2-Tier (6 lb)' }, { label: 'Tier', value: '3-Tier (10 lb)' }] },
  { sku: 'EC-0006', barcode: '890500000006', name: 'Royal Gold Accent Nikah Cake', categoryName: 'Wedding Cakes', salePrice: 16500, weight: '7 lb', description: 'Hand-finished ivory buttercream wedding cake with subtle gold accents.', variants: [{ label: 'Tier', value: '2-Tier (7 lb)' }, { label: 'Tier', value: '3-Tier (12 lb)' }] },

  // Customized Cakes (2)
  { sku: 'EC-0007', barcode: '890500000007', name: 'Custom Theme Fondant Cake', categoryName: 'Customized Cakes', salePrice: 4500, weight: '2 lb', description: 'Personalized fondant cake made to your event theme and message.', variants: CAKE_WEIGHTS },
  { sku: 'EC-0008', barcode: '890500000008', name: 'Photo Print Celebration Cake', categoryName: 'Customized Cakes', salePrice: 3600, weight: '2 lb', description: 'Edible printed photo cake in chocolate, vanilla, or pineapple sponge.', variants: CAKE_WEIGHTS },

  // Pastries (3)
  { sku: 'EC-0009', barcode: '890500000009', name: 'Chocolate Truffle Pastry', categoryName: 'Pastries', salePrice: 320, weight: '1 slice', description: 'Decadent single-serve dark chocolate truffle slice.', variants: [] },
  { sku: 'EC-0010', barcode: '890500000010', name: 'Black Forest Pastry', categoryName: 'Pastries', salePrice: 280, weight: '1 slice', description: 'Chocolate sponge layered with whipped cream and cherries.', variants: [] },
  { sku: 'EC-0011', barcode: '890500000011', name: 'Pineapple Cream Pastry', categoryName: 'Pastries', salePrice: 260, weight: '1 slice', description: 'Soft vanilla slice with sweet pineapple compote and cream.', variants: [] },

  // Cupcakes (3)
  { sku: 'EC-0012', barcode: '890500000012', name: 'Triple Chocolate Cupcake', categoryName: 'Cupcakes', salePrice: 280, weight: '1 pc', description: 'Moist cocoa cupcake topped with swirled chocolate frosting.', variants: [{ label: 'Pack', value: 'Single' }, { label: 'Pack', value: 'Box of 6' }] },
  { sku: 'EC-0013', barcode: '890500000013', name: 'Salted Caramel Cupcake', categoryName: 'Cupcakes', salePrice: 300, weight: '1 pc', description: 'Vanilla bean cupcake filled with silky salted caramel.', variants: [{ label: 'Pack', value: 'Single' }, { label: 'Pack', value: 'Box of 6' }] },
  { sku: 'EC-0014', barcode: '890500000014', name: 'Assorted Cupcake Box (6 Pcs)', categoryName: 'Cupcakes', salePrice: 1650, weight: '6 pcs', description: 'Gift box featuring six signature Earle’s Cafe cupcake flavors.', variants: [] },

  // Donuts (3)
  { sku: 'EC-0015', barcode: '890500000015', name: 'Classic Sugar Glazed Donut', categoryName: 'Donuts', salePrice: 220, weight: '1 pc', description: 'Soft yeast-raised donut dipped in light vanilla sugar glaze.', variants: [{ label: 'Pack', value: 'Single' }, { label: 'Pack', value: 'Box of 6' }] },
  { sku: 'EC-0016', barcode: '890500000016', name: 'Chocolate Sprinkles Donut', categoryName: 'Donuts', salePrice: 250, weight: '1 pc', description: 'Fluffy ring donut coated in dark chocolate icing and sprinkles.', variants: [{ label: 'Pack', value: 'Single' }, { label: 'Pack', value: 'Box of 6' }] },
  { sku: 'EC-0017', barcode: '890500000017', name: 'Nutella Filled Donut', categoryName: 'Donuts', salePrice: 320, weight: '1 pc', description: 'Golden brioche donut generously filled with hazelnut chocolate spread.', variants: [] },

  // Cookies (3)
  { sku: 'EC-0018', barcode: '890500000018', name: 'Chunky Chocolate Chip Cookies', categoryName: 'Cookies', salePrice: 650, weight: '250g', description: 'Crisp-edged butter cookies studded with dark chocolate chunks.', variants: COOKIE_PACKS },
  { sku: 'EC-0019', barcode: '890500000019', name: 'Double Fudge Soft Cookies', categoryName: 'Cookies', salePrice: 720, weight: '250g', description: 'Rich cocoa cookies with molten chocolate pockets.', variants: COOKIE_PACKS },
  { sku: 'EC-0020', barcode: '890500000020', name: 'Almond Butter Cookies', categoryName: 'Cookies', salePrice: 680, weight: '250g', description: 'Toasted almond cookies crafted with pure cultured butter.', variants: COOKIE_PACKS },

  // Biscuits (3)
  { sku: 'EC-0021', barcode: '890500000021', name: 'Zeera Salted Bakery Biscuits', categoryName: 'Biscuits', salePrice: 480, weight: '250g', description: 'Crunchy tea-time cumin biscuits baked golden fresh daily.', variants: COOKIE_PACKS },
  { sku: 'EC-0022', barcode: '890500000022', name: 'Coconut Macaroon Biscuits', categoryName: 'Biscuits', salePrice: 540, weight: '250g', description: 'Fragrant toasted coconut bakery biscuits with delicate crisp edges.', variants: COOKIE_PACKS },
  { sku: 'EC-0023', barcode: '890500000023', name: 'Classic Jam Heart Biscuits', categoryName: 'Biscuits', salePrice: 560, weight: '250g', description: 'Tender shortbread biscuits sandwiched with mixed fruit jam.', variants: COOKIE_PACKS },

  // Brownies (2)
  { sku: 'EC-0024', barcode: '890500000024', name: 'Fudgy Walnut Brownie', categoryName: 'Brownies', salePrice: 360, weight: '1 pc', description: 'Dense dark chocolate brownie loaded with roasted walnuts.', variants: [{ label: 'Pack', value: 'Single' }, { label: 'Pack', value: 'Box of 4' }] },
  { sku: 'EC-0025', barcode: '890500000025', name: 'Lotus Stuffed Brownie', categoryName: 'Brownies', salePrice: 420, weight: '1 pc', description: 'Chewy fudge brownie swirled with caramelized biscuit spread.', variants: [{ label: 'Pack', value: 'Single' }, { label: 'Pack', value: 'Box of 4' }] },

  // Chocolates (2)
  { sku: 'EC-0026', barcode: '890500000026', name: 'Assorted Luxury Chocolate Truffles', categoryName: 'Chocolates', salePrice: 1850, weight: '250g', description: 'Handcrafted dark, milk, and hazelnut chocolate truffles gift box.', variants: COOKIE_PACKS },
  { sku: 'EC-0027', barcode: '890500000027', name: 'Roasted Almond Bark Chocolate', categoryName: 'Chocolates', salePrice: 1450, weight: '250g', description: 'Crisp dark chocolate slab topped with roasted whole almonds.', variants: COOKIE_PACKS },

  // Traditional Sweets (4)
  { sku: 'EC-0028', barcode: '890500000028', name: 'Special Desi Ghee Gulab Jamun', categoryName: 'Traditional Sweets', salePrice: 1600, weight: '1 kg', description: 'Soft khoya dumplings steeped in warm cardamom rose syrup.', variants: SWEET_PACKS },
  { sku: 'EC-0029', barcode: '890500000029', name: 'Fresh Pistachio Barfi', categoryName: 'Traditional Sweets', salePrice: 1950, weight: '1 kg', description: 'Slow-cooked milk fudge garnished with crushed pistachios.', variants: SWEET_PACKS },
  { sku: 'EC-0030', barcode: '890500000030', name: 'Royal Motichoor Ladoo', categoryName: 'Traditional Sweets', salePrice: 1550, weight: '1 kg', description: 'Delicate golden boondi pearls shaped in pure clarified butter.', variants: SWEET_PACKS },
  { sku: 'EC-0031', barcode: '890500000031', name: 'Earle’s Assorted Mithai Gift Box', categoryName: 'Traditional Sweets', salePrice: 2200, weight: '1 kg', description: 'Curated celebration assortment of signature traditional sweets.', variants: SWEET_PACKS },

  // Bakery Items (3)
  { sku: 'EC-0032', barcode: '890500000032', name: 'Milky White Sandwich Bread', categoryName: 'Bakery Items', salePrice: 220, weight: 'Large', description: 'Freshly baked soft everyday loaf with delicate crust.', variants: [] },
  { sku: 'EC-0033', barcode: '890500000033', name: 'Butter Croissant', categoryName: 'Bakery Items', salePrice: 340, weight: '1 pc', description: 'Flaky laminated French-style butter pastry baked golden.', variants: [] },
  { sku: 'EC-0034', barcode: '890500000034', name: 'Classic Chicken Patties', categoryName: 'Bakery Items', salePrice: 180, weight: '1 pc', description: 'Crisp puff pastry filled with seasoned creamy chicken.', variants: [{ label: 'Pack', value: 'Single' }, { label: 'Pack', value: 'Box of 6' }] },

  // Desserts (3)
  { sku: 'EC-0035', barcode: '890500000035', name: 'Classic Tiramisu Cup', categoryName: 'Desserts', salePrice: 680, weight: '1 cup', description: 'Espresso-soaked ladyfingers layered with mascarpone cream.', variants: [] },
  { sku: 'EC-0036', barcode: '890500000036', name: 'Blueberry Baked Cheesecake Slice', categoryName: 'Desserts', salePrice: 750, weight: '1 slice', description: 'Silky baked cheesecake crowned with wild blueberry compote.', variants: [] },
  { sku: 'EC-0037', barcode: '890500000037', name: 'Three Milk Tres Leches Cake Cup', categoryName: 'Desserts', salePrice: 590, weight: '1 cup', description: 'Chilled sponge soaked in sweet trio of milks and topped with cream.', variants: [] },

  // Ice Cream (2)
  { sku: 'EC-0038', barcode: '890500000038', name: 'Belgian Chocolate Gelato Tub', categoryName: 'Ice Cream', salePrice: 1200, weight: '500ml', description: 'Velvety rich dark chocolate artisan gelato tub.', variants: [{ label: 'Size', value: 'Single Scoop' }, { label: 'Size', value: '500ml Tub' }] },
  { sku: 'EC-0039', barcode: '890500000039', name: 'Pistachio Kulfi Scoop', categoryName: 'Ice Cream', salePrice: 380, weight: '1 scoop', description: 'Creamy cardamom and roasted pistachio frozen dessert.', variants: [{ label: 'Size', value: 'Single Scoop' }, { label: 'Size', value: '500ml Tub' }] },

  // Coffee (3)
  { sku: 'EC-0040', barcode: '890500000040', name: 'Signature Cappuccino', categoryName: 'Coffee', salePrice: 520, weight: 'Regular', description: 'Fresh espresso balanced with silky steamed milk and microfoam.', variants: CUP_SIZES },
  { sku: 'EC-0041', barcode: '890500000041', name: 'Caramel Macchiato', categoryName: 'Coffee', salePrice: 590, weight: 'Regular', description: 'Vanilla milk marked with rich espresso and buttery caramel drizzle.', variants: CUP_SIZES },
  { sku: 'EC-0042', barcode: '890500000042', name: 'Iced Spanish Latte', categoryName: 'Coffee', salePrice: 640, weight: 'Regular', description: 'Chilled espresso poured over lightly sweetened milk and ice.', variants: CUP_SIZES },

  // Tea (2)
  { sku: 'EC-0043', barcode: '890500000043', name: 'Kashmiri Pink Chai', categoryName: 'Tea', salePrice: 350, weight: 'Regular', description: 'Traditional slow-brewed green tea finished with crushed pistachios.', variants: CUP_SIZES },
  { sku: 'EC-0044', barcode: '890500000044', name: 'Cardamom Karak Chai', categoryName: 'Tea', salePrice: 280, weight: 'Regular', description: 'Strong aromatic milk tea steeped with freshly crushed green cardamom.', variants: CUP_SIZES },

  // Cold Drinks (2)
  { sku: 'EC-0045', barcode: '890500000045', name: 'Fresh Mint Margarita', categoryName: 'Cold Drinks', salePrice: 420, weight: 'Regular', description: 'Refreshing crushed-ice blend of garden mint, lime, and sparkle.', variants: [] },
  { sku: 'EC-0046', barcode: '890500000046', name: 'Strawberry Cream Shake', categoryName: 'Cold Drinks', salePrice: 580, weight: 'Regular', description: 'Thick creamy milkshake blended with sweet ripe strawberries.', variants: [] },

  // Cafe Menu (2)
  { sku: 'EC-0047', barcode: '890500000047', name: 'Grilled Club Sandwich', categoryName: 'Cafe Menu', salePrice: 890, weight: '1 plate', description: 'Toasted triple-decker with grilled chicken, egg, cheese, and crisp fries.', variants: [] },
  { sku: 'EC-0048', barcode: '890500000048', name: 'Chicken Alfredo Pasta', categoryName: 'Cafe Menu', salePrice: 1250, weight: '1 plate', description: 'Fettuccine tossed in creamy parmesan garlic sauce with herb chicken.', variants: [] },

  // Special Combos (2)
  { sku: 'EC-0049', barcode: '890500000049', name: 'High Tea Bakery Platter for Two', categoryName: 'Special Combos', salePrice: 2450, weight: 'Combo', description: 'Assorted mini sandwiches, patties, pastries, and two cups of chai or coffee.', variants: [] },
  { sku: 'EC-0050', barcode: '890500000050', name: 'Celebration Box (Cake + Cupcakes)', categoryName: 'Special Combos', salePrice: 4200, weight: 'Combo', description: 'Pair a 2 lb signature cake with a box of 6 assorted cupcakes.', variants: [] },
];

/**
 * 10 curated signature Earle's Cafe products paired with distinct studio photos in productImages.ts.
 * All prices are in PKR (Rs.); initial stock and purchase cost remain 0 until entered by Admin.
 */
export const EARLES_FEATURED_10_SKUS: string[] = [
  'EC-0001', // Belgian Chocolate Fudge Cake — Rs. 2,800
  'EC-0004', // Lotus Biscoff Drip Cake — Rs. 3,400
  'EC-0003', // Red Velvet Cream Cheese Cake — Rs. 3,200
  'EC-0009', // Chocolate Truffle Pastry — Rs. 320
  'EC-0017', // Nutella Filled Donut — Rs. 320
  'EC-0018', // Chunky Chocolate Chip Cookies — Rs. 650
  'EC-0024', // Fudgy Walnut Brownie — Rs. 360
  'EC-0028', // Special Desi Ghee Gulab Jamun — Rs. 1,600
  'EC-0042', // Iced Spanish Latte — Rs. 640
  'EC-0047', // Grilled Club Sandwich — Rs. 890
];

export const EARLES_FEATURED_10_PRODUCTS: SampleCatalogItem[] = EARLES_FEATURED_10_SKUS.map((sku) =>
  EARLES_SAMPLE_50_PRODUCTS.find((item) => item.sku === sku)
).filter((item): item is SampleCatalogItem => Boolean(item));

