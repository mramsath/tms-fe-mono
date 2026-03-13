/**
 * Packing API service for CaravanFresh (bakery) tenant.
 * Consumes package definitions and product-package definitions from API.
 * Sample data is served from public/api/*.json; replace with real API when backend is ready.
 */

const getBaseUrl = () => {
  if (typeof window === 'undefined') return '';
  return window.location.origin || '';
};

/**
 * Fetch package definitions (id, name, type, colorCode, displayName).
 * @returns {Promise<{ content: Array<{ id: number, packageTypeId: number, name: string, type: string, colorCode: string, displayName: string }> }>}
 */
export const getPackageDefinitions = async () => {
  try {
    const base = getBaseUrl();
    const url = `${base}/api/package-definitions.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch package definitions');
    const data = await res.json();
    return data?.content ? { content: data.content } : data;
  } catch (e) {
    console.warn('Packing API: using fallback package definitions', e);
    return {
      content: [
        { id: 1, packageTypeId: 1, name: 'Red Crate', type: 'Crate', colorCode: '#e53935', displayName: 'Red Crate' },
        { id: 2, packageTypeId: 2, name: 'Green Crate', type: 'Crate', colorCode: '#43a047', displayName: 'Green Crate' },
        { id: 3, packageTypeId: 3, name: 'Yellow Crate', type: 'Crate', colorCode: '#ffeb3b', displayName: 'Yellow Crate' },
      ],
    };
  }
};

/**
 * Fetch product-package definitions (product name -> default package type, quantity per package).
 * @returns {Promise<{ content: Array<{ productName: string, defaultPackageType: string, defaultPackageTypeId: number, quantityPerPackage: number, uomName?: string }> }>}
 */
export const getProductPackageDefinitions = async () => {
  try {
    const base = getBaseUrl();
    const url = `${base}/api/product-package-definitions.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch product-package definitions');
    const data = await res.json();
    return data?.content ? { content: data.content } : data;
  } catch (e) {
    console.warn('Packing API: using fallback product-package definitions', e);
    return {
      content: [],
    };
  }
};
