// Dummy API for Package Types

// Simulated in-memory data
let packageTypes = [
  {
    id: 1,
    name: 'Box',
    description: 'Standard box',
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: 'Pallet',
    description: 'Wooden pallet',
    createdAt: new Date().toISOString(),
  },
];

// Simulate async delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Get all package types (with pagination and search simulation)
export const getAllPackageTypes = async (params = {}) => {
  await delay(300);
  let filtered = [...packageTypes];
  if (params.search) {
    filtered = filtered.filter(
      (pt) =>
        pt.name.toLowerCase().includes(params.search.toLowerCase()) ||
        pt.description.toLowerCase().includes(params.search.toLowerCase())
    );
  }
  const page = params.page || 0;
  const size = params.size || 10;
  const content = filtered.slice(page * size, (page + 1) * size);
  return {
    content,
    totalElements: filtered.length,
  };
};

// Create a new package type
export const createPackageType = async (data) => {
  await delay(300);
  const newId = packageTypes.length
    ? Math.max(...packageTypes.map((pt) => pt.id)) + 1
    : 1;
  const newPackageType = {
    id: newId,
    name: data.name,
    description: data.description,
    createdAt: new Date().toISOString(),
  };
  packageTypes.push(newPackageType);
  return newPackageType;
};

// Update a package type by ID
export const updatePackageType = async (id, data) => {
  await delay(300);
  const idx = packageTypes.findIndex((pt) => pt.id === id);
  if (idx === -1) throw new Error('Package type not found');
  packageTypes[idx] = {
    ...packageTypes[idx],
    name: data.name,
    description: data.description,
  };
  return packageTypes[idx];
};

// Delete a package type by ID
export const deletePackageType = async (id) => {
  await delay(300);
  const idx = packageTypes.findIndex((pt) => pt.id === id);
  if (idx === -1) throw new Error('Package type not found');
  packageTypes.splice(idx, 1);
  return { success: true };
};
