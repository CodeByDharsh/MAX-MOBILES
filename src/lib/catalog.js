export function formatPriceINR(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getProductPricing(product) {
  const basePrice = Number(product?.price ?? 0);
  const offerPrice =
    product?.offer_price != null && product.offer_price !== '' && Number(product.offer_price) > 0
      ? Number(product.offer_price)
      : null;
  const sellingPrice = offerPrice ?? basePrice;

  const mrpCandidate =
    product?.original_price != null &&
    product.original_price !== '' &&
    Number(product.original_price) > sellingPrice
      ? Number(product.original_price)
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
};

export function matchesBrandFilter(product, selectedBrand) {
  if (!selectedBrand) return true;
  const normalizedSelected = selectedBrand.trim().toLowerCase();
  const searchable = [product.brand, product.name, product.category]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const aliases = BRAND_ALIASES[normalizedSelected];
  if (aliases) {
    return aliases.some((alias) => searchable.includes(alias));
  }
  return searchable.includes(normalizedSelected);
}

export function matchesCategoryFilter(product, selectedCategory) {
  if (!selectedCategory || selectedCategory === 'All') return true;
  const cat = (product.category || '').trim().toLowerCase();
  const name = (product.name || '').trim().toLowerCase();
  const target = selectedCategory.trim().toLowerCase();

  if (target === 'mobiles') {
    return cat.includes('mobile') || cat.includes('phone') || name.includes('iphone');
  }
  if (target === 'gadgets') {
    return (
      cat.includes('gadget') ||
      cat.includes('watch') ||
      cat.includes('tablet') ||
      cat.includes('ipad') ||
      cat.includes('laptop') ||
      cat.includes('audio') ||
      cat.includes('buds') ||
      cat.includes('airpods') ||
      cat.includes('game') ||
      cat.includes('console')
    );
  }
  if (target === 'accessories') {
    return (
      cat.includes('accessor') ||
      cat.includes('charger') ||
      cat.includes('cable') ||
      cat.includes('case') ||
      cat.includes('ear') ||
      cat.includes('buds') ||
      cat.includes('airpods')
    );
  }
  return cat.includes(target);
}
