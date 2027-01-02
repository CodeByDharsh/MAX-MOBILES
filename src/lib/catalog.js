export function isAppleIphone(item) {
  const brand = (item?.brand || '').trim().toLowerCase();
  const name = (item?.name || '').trim().toLowerCase();
  return brand.includes('apple') || name.includes('iphone');
}

export function isProductInStock(product) {
  if (!product) return false;
  if (product.in_stock === false) return false;
  if (product.stock != null && Number(product.stock) <= 0) return false;
  return true;
}

export function getDisplayProductCode(product) {
  if (!product) return null;
  if (product.product_code && String(product.product_code).trim()) {
    return String(product.product_code).trim();
  }
  if (product.id != null) {
    return `MM-${product.id}`;
  }
  return null;
}

export function getProductWarranties(product) {
  if (!product) return [];
  const warranties = [];
  const hasNewFields =
    product.store_warranty !== undefined ||
    product.brand_warranty !== undefined ||
    product.existing_warranty !== undefined;

  if (hasNewFields) {
    const storeW = (product.store_warranty || '').trim();
    if (storeW && storeW.toLowerCase() !== 'none' && storeW.toLowerCase() !== 'no warranty') {
      warranties.push(storeW);
    }

    const brandW = (product.brand_warranty || '').trim();
    if (brandW && brandW.toLowerCase() !== 'none') {
      const formattedBrand = brandW.toLowerCase().includes('warranty')
        ? brandW
        : `${brandW} Brand Warranty`;
      warranties.push(formattedBrand);
    }

    const existingW = (product.existing_warranty || '').trim();
    if (existingW) {
      warranties.push(existingW);
    }
    return warranties;
  }

  const legacy = (product.warranty || '').trim();
  if (legacy && legacy.toLowerCase() !== 'no warranty') {
    warranties.push(legacy);
  }
  return warranties;
}

export function parsePrice(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const cleaned = String(val ?? '').replace(/[^\d.]/g, '');
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function formatPriceINR(value) {
  const num = parsePrice(value);
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export function getProductPricing(product) {
  const basePrice = parsePrice(product?.price);
  const hasOffer =
    product?.offer_price != null &&
    String(product.offer_price).trim() !== '' &&
    parsePrice(product.offer_price) > 0;
  const offerPrice = hasOffer ? parsePrice(product.offer_price) : null;
  const sellingPrice = offerPrice ?? basePrice;

  const parsedMrp =
    product?.original_price != null && String(product.original_price).trim() !== ''
      ? parsePrice(product.original_price)
      : 0;

  const mrpCandidate =
    parsedMrp > sellingPrice
      ? parsedMrp
      : offerPrice != null && basePrice > offerPrice
        ? basePrice
        : null;

  const discountPercent =
    mrpCandidate && mrpCandidate > sellingPrice
      ? Math.round(((mrpCandidate - sellingPrice) / mrpCandidate) * 100)
      : 0;

  return { sellingPrice, originalPrice: mrpCandidate, discountPercent };
}

export const CONDITION_GRADES = [
  {
    value: 'Super (90% - 100%)',
    shortLabel: 'Super 90–100%',
    bullets: [
      'Virtually no visible scratches or dents',
      'Spotless display & original hardware',
      'Peak battery health & full multi-point check passed',
    ],
  },
  {
    value: 'Good (50% - 89%)',
    shortLabel: 'Good 50–89%',
    bullets: [
      'Light, normal signs of everyday use',
      'Clean screen, crisp cameras & smooth touch',
      'Quality checked for reliable daily performance',
    ],
  },
  {
    value: 'Fair (< 45%)',
    shortLabel: 'Fair <45%',
    bullets: [
      'Noticeable cosmetic wear or body marks',
      '100% functional hardware, priced for maximum value',
      'Tested for calls, charging & network connectivity',
    ],
  },
];

export function resolveConditionGrade(conditionValue) {
  const lower = (conditionValue || '').trim().toLowerCase();
  if (!lower) return CONDITION_GRADES[0];
  if (lower.includes('super') || lower.includes('like new') || lower.includes('mint') || lower.includes('box')) {
    return CONDITION_GRADES[0];
  }
  if (lower.includes('good')) {
    return CONDITION_GRADES[1];
  }
  if (lower.includes('fair')) {
    return CONDITION_GRADES[2];
  }
  return CONDITION_GRADES[0];
}

export const CATEGORY_PRESETS = [
  'Mobiles',
  'Laptops',
  'AirPods',
  'Watches',
  'PlayStations',
  'Accessories',
];

export const BRAND_PRESETS_BY_CATEGORY = {
  mobiles: [
    'Apple',
    'Samsung',
    'OnePlus',
    'Xiaomi',
    'Vivo',
    'Oppo',
    'Realme',
    'Nothing',
    'Google',
    'Motorola',
    'iQOO',
    'Poco',
  ],
  laptops: ['Dell', 'HP', 'Lenovo', 'Apple', 'Asus', 'Acer', 'MSI'],
  airpods: ['Apple', 'Samsung', 'OnePlus', 'Boat', 'Noise', 'JBL', 'Sony', 'Realme'],
  accessories: ['Apple', 'Samsung', 'Sony', 'Boat', 'Noise', 'Amazfit', 'Anker', 'Generic'],
};

export function getPresetBrandsForCategory(category) {
  const lower = (category || '').trim().toLowerCase();
  if (lower.includes('laptop')) return BRAND_PRESETS_BY_CATEGORY.laptops;
  if (lower.includes('airpod') || lower.includes('earbud') || lower.includes('audio')) {
    return BRAND_PRESETS_BY_CATEGORY.airpods;
  }
  if (
    lower.includes('watch') ||
    lower.includes('playstation') ||
    lower.includes('accessor')
  ) {
    return BRAND_PRESETS_BY_CATEGORY.accessories;
  }
  return BRAND_PRESETS_BY_CATEGORY.mobiles;
}

export const BRAND_ALIASES = {
  apple: ['apple', 'iphone', 'ipad', 'macbook', 'airpods', 'watch'],
  samsung: ['samsung', 'galaxy', 'buds'],
  oneplus: ['oneplus', 'one plus', 'nord'],
  xiaomi: ['xiaomi', 'redmi', 'mi', 'poco'],
  vivo: ['vivo', 'iqoo'],
  oppo: ['oppo'],
  realme: ['realme'],
  nothing: ['nothing', 'cmf'],
  google: ['google', 'pixel'],
  motorola: ['motorola', 'moto'],
  iqoo: ['iqoo'],
  poco: ['poco'],
  dell: ['dell', 'inspiron', 'xps', 'latitude'],
  hp: ['hp', 'pavilion', 'victus', 'envy', 'elitebook'],
  lenovo: ['lenovo', 'thinkpad', 'ideapad', 'legion'],
  asus: ['asus', 'rog', 'zenbook', 'vivobook'],
  acer: ['acer', 'nitro', 'aspire', 'predator'],
  msi: ['msi'],
  boat: ['boat', 'boAt', 'airdopes'],
  noise: ['noise'],
  jbl: ['jbl'],
  sony: ['sony', 'playstation', 'ps5', 'ps4'],
  amazfit: ['amazfit'],
  anker: ['anker', 'soundcore'],
};

export function toBrandSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

export function matchesBrandFilter(product, selectedBrand) {
  if (!selectedBrand) return true;
  const normalizedSelected = selectedBrand.trim().toLowerCase().replace(/-/g, ' ');
  const compactSelected = normalizedSelected.replace(/\s+/g, '');
  const searchable = [product.brand, product.name, product.category]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const aliases = BRAND_ALIASES[compactSelected] || BRAND_ALIASES[normalizedSelected];
  if (aliases) {
    return aliases.some((alias) => searchable.includes(alias.toLowerCase()));
  }
  return searchable.includes(normalizedSelected);
}

export function isWatchProduct(product) {
  const cat = (product.category || '').trim().toLowerCase();
  const name = (product.name || '').trim().toLowerCase();
  return cat.includes('watch') || cat.includes('smartwatch') || name.includes('watch');
}

export function isPlayStationProduct(product) {
  const cat = (product.category || '').trim().toLowerCase();
  const name = (product.name || '').trim().toLowerCase();
  return (
    cat.includes('playstation') ||
    cat.includes('console') ||
    cat.includes('game') ||
    name.includes('playstation') ||
    name.includes('ps5') ||
    name.includes('ps4')
  );
}

export function matchesCategoryFilter(product, selectedCategory) {
  if (!selectedCategory || selectedCategory === 'All') return true;
  const cat = (product.category || '').trim().toLowerCase();
  const name = (product.name || '').trim().toLowerCase();
  const target = selectedCategory.trim().toLowerCase();

  if (target === 'mobiles') {
    return (
      cat.includes('mobile') ||
      cat.includes('phone') ||
      (!cat && name.includes('iphone'))
    );
  }
  if (target === 'laptops') {
    return (
      cat.includes('laptop') ||
      name.includes('macbook') ||
      name.includes('laptop')
    );
  }
  if (target === 'airpods') {
    return (
      cat.includes('airpod') ||
      cat.includes('earbud') ||
      cat.includes('earphone') ||
      cat.includes('buds') ||
      name.includes('airpod') ||
      name.includes('buds') ||
      name.includes('earbud')
    );
  }
  if (target === 'watches') {
    return isWatchProduct(product);
  }
  if (target === 'playstations') {
    return isPlayStationProduct(product);
  }
  if (target === 'others') {
    return (
      matchesCategoryFilter(product, 'accessories') &&
      !isWatchProduct(product) &&
      !isPlayStationProduct(product)
    );
  }
  if (target === 'accessories') {
    return (
      cat.includes('accessor') ||
      isWatchProduct(product) ||
      isPlayStationProduct(product) ||
      cat.includes('charger') ||
      cat.includes('cable') ||
      cat.includes('case') ||
      cat.includes('adapter')
    );
  }
  if (target === 'gadgets') {
    return (
      cat.includes('gadget') ||
      cat.includes('tablet') ||
      cat.includes('ipad') ||
      cat.includes('camera') ||
      matchesCategoryFilter(product, 'laptops') ||
      isPlayStationProduct(product)
    );
  }
  return cat.includes(target);
}
