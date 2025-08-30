import { useState, useEffect } from 'react';
import { getAllCustomers } from '../services/TransportOrderService';
import { getCategoryProductMasterData } from '../services/CategoryService';
import { getAllPackages } from '../services/packageService';
import { 
  extractCategoriesFromMasterData, 
  extractAllProductsFromMasterData,
  extractBranchesFromCustomers,
  extractPackageTypesFromPackageData
} from '../utils/transportOrderUtils';

export const useTransportOrderData = () => {
  const [masterData, setMasterData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [branchData, setBranchData] = useState([]);
  const [packageData, setPackageData] = useState([]);
  const [packageTypeOptions, setPackageTypeOptions] = useState([]);
  const [defaultCustomerId, setDefaultCustomerId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch master data
  const fetchMasterData = async () => {
    try {
      setLoading(true);
      const data = await getCategoryProductMasterData();
      setMasterData(data);
      console.log('Fetched master data:', data);
    } catch (error) {
      console.error('Error fetching master data:', error);
      setError('Failed to fetch master data');
      setMasterData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customers and extract branches
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await getAllCustomers({ page: 0, size: 1000 });
      const customersList = response.content || [];
      setCustomers(customersList);
      
      // Set the first customer as default
      if (customersList.length > 0) {
        setDefaultCustomerId(customersList[0].id);
      }
      
      // Extract branch data
      const branches = extractBranchesFromCustomers(customersList);
      setBranchData(branches);
      console.log('Using branches from API:', branches);
    } catch (error) {
      console.error('Error fetching customers:', error);
      setError('Failed to fetch customers');
      setDefaultCustomerId(59);
      setBranchData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch package data
  const fetchPackageData = async () => {
    try {
      setLoading(true);
      const response = await getAllPackages({ page: 0, size: 1000 });
      const packages = response.content || [];
      setPackageData(packages);
      console.log('Fetched package data:', packages);
    } catch (error) {
      console.error('Error fetching package data:', error);
      setError('Failed to fetch package data');
      setPackageData([]);
    } finally {
      setLoading(false);
    }
  };

  // Update derived data when master data changes
  useEffect(() => {
    if (masterData.length > 0) {
      const categoriesData = extractCategoriesFromMasterData(masterData);
      const allProductsData = extractAllProductsFromMasterData(masterData);
      
      setCategories(categoriesData);
      setAllProducts(allProductsData);
    }
  }, [masterData]);

  // Update package type options when package data changes
  useEffect(() => {
    if (packageData.length > 0) {
      const packageTypes = extractPackageTypesFromPackageData(packageData);
      setPackageTypeOptions(packageTypes);
    }
  }, [packageData]);

  // Fetch all data on mount
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          fetchMasterData(),
          fetchCustomers(),
          fetchPackageData()
        ]);
      } catch (error) {
        console.error('Error fetching initial data:', error);
        setError('Failed to fetch initial data');
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Get products by category
  const getProductsByCategory = (categoryId) => {
    if (!categoryId || !masterData.length) return [];
    
    const category = masterData.find(cat => cat.categoryId === categoryId);
    if (!category) return [];
    
    return category.productLiteDTOS.map(prod => ({
      id: prod.id,
      name: prod.name,
      categoryId: category.categoryId,
      uomData: prod.uomData.map(uom => ({
        id: uom.id,
        uomCode: uom.uomCode,
        uomName: uom.uomName
      }))
    }));
  };

  // Get product by ID
  const getProductById = (productId) => {
    if (!productId || !masterData.length) return null;
    
    for (const category of masterData) {
      const product = category.productLiteDTOS.find(prod => prod.id === productId);
      if (product) {
        return {
          ...product,
          categoryId: category.categoryId
        };
      }
    }
    return null;
  };

  // Get category by ID
  const getCategoryById = (categoryId) => {
    if (!categoryId || !masterData.length) return null;
    return masterData.find(cat => cat.categoryId === categoryId) || null;
  };

  // Get branch by ID
  const getBranchById = (branchId) => {
    if (!branchId || !branchData.length) return null;
    return branchData.find(branch => branch.id === branchId) || null;
  };

  // Get customer by ID
  const getCustomerById = (customerId) => {
    if (!customerId || !customers.length) return null;
    return customers.find(customer => customer.id === customerId) || null;
  };

  // Refresh all data
  const refreshData = async () => {
    setError(null);
    await Promise.all([
      fetchMasterData(),
      fetchCustomers(),
      fetchPackageData()
    ]);
  };

  return {
    // Data
    masterData,
    categories,
    allProducts,
    customers,
    branchData,
    packageData,
    packageTypeOptions,
    defaultCustomerId,
    
    // State
    loading,
    error,
    
    // Functions
    getProductsByCategory,
    getProductById,
    getCategoryById,
    getBranchById,
    getCustomerById,
    refreshData,
    
    // Individual fetch functions for manual refresh
    fetchMasterData,
    fetchCustomers,
    fetchPackageData
  };
};
