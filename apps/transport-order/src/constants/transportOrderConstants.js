// Transport Order Constants
export const ORDER_STATUSES = {
  PLANNED: 'PLANNED',
  LOADED: 'LOADED',
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  DISPATCHED: 'DISPATCHED',
  DELIVERED: 'DELIVERED',
  COMPLETED: 'COMPLETED',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  ALL: 'All',
};

export const ORDER_STATUS_DISPLAY_NAMES = {
  [ORDER_STATUSES.PLANNED]: 'Planned',
  [ORDER_STATUSES.LOADED]: 'Loaded',
  [ORDER_STATUSES.PENDING]: 'Pending',
  [ORDER_STATUSES.IN_PROGRESS]: 'In Progress',
  [ORDER_STATUSES.DISPATCHED]: 'Dispatched',
  [ORDER_STATUSES.DELIVERED]: 'Delivered',
  [ORDER_STATUSES.COMPLETED]: 'Completed',
  [ORDER_STATUSES.CONFIRMED]: 'Confirmed',
  [ORDER_STATUSES.CANCELLED]: 'Cancelled',
  [ORDER_STATUSES.ALL]: 'All',
};

// Recommended status order for display
// IN_PROGRESS and COMPLETED are hidden from frontend display
export const STATUS_DISPLAY_ORDER = [
  ORDER_STATUSES.ALL,
  ORDER_STATUSES.PENDING,
  ORDER_STATUSES.PLANNED,
  ORDER_STATUSES.LOADED,
  ORDER_STATUSES.DISPATCHED,
  ORDER_STATUSES.DELIVERED,
  ORDER_STATUSES.CONFIRMED,
  ORDER_STATUSES.CANCELLED,
];

export const HIDDEN_FRONTEND_STATUSES = [
  ORDER_STATUSES.IN_PROGRESS,
  ORDER_STATUSES.COMPLETED,
];

export const ORDER_PRIORITIES = {
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
};

export const ORDER_PRIORITY_DISPLAY_NAMES = {
  [ORDER_PRIORITIES.HIGH]: 'High',
  [ORDER_PRIORITIES.MEDIUM]: 'Medium',
  [ORDER_PRIORITIES.LOW]: 'Low',
};

// Default package types (fallback when API data is not available)
export const DEFAULT_PACKAGE_TYPES = [
  'Box',
  'Pallet',
  'Container',
  'Bag',
  'Crate',
  'Barrel',
  'Drum',
  'Bundle',
  'Envelope',
  'Piece',
  'Carton',
  'Can',
  'Bottle',
];

// Excel template configuration
export const EXCEL_TEMPLATE_CONFIG = {
  MAX_ROWS: 50,
  REQUIRED_FIELDS: ['branchName', 'deliveryDateFrom'],
  OPTIONAL_FIELDS: [
    'categoryName',
    'productName',
    'uomName',
    'packageType',
    'packageQty',
    'totalItemQty',
  ],
  ALL_FIELDS: [
    'branchName',
    'categoryName',
    'productName',
    'uomName',
    'packageType',
    'packageQty',
    'totalItemQty',
    'deliveryDateFrom',
  ],
};

// Search field configuration
export const SEARCH_FIELDS = [
  { label: 'Order ID', value: 'id' },
  { label: 'Customer Name', value: 'customerName' },
  { label: 'Branch Name', value: 'branchName' },
];

// Pagination defaults
export const PAGINATION_DEFAULTS = {
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
  SORT_ORDER: 'id,desc',
};

// Form field names
export const FORM_FIELDS = {
  CUSTOMER_ID: 'customerId',
  BRANCH_ID: 'branchId',
  ORDER_NAME: 'orderName',
  ORDER_DATE: 'orderDate',
  PICKUP_LOCATION_ID: 'pickupLocationId',
  DELIVERY_LOCATION_ID: 'deliveryLocationId',
  PRIORITY: 'priority',
  PACKAGE_CREATE_DTOS: 'packageCreateDTOS',
  DELIVERY_DATE_FROM: 'deliveryDateFrom',
  DELIVERY_DATE_TO: 'deliveryDateTo',
};

// Product form fields
export const PRODUCT_FORM_FIELDS = {
  PRODUCT_CATEGORY_ID: 'productCategoryId',
  PRODUCT_ID: 'productId',
  QUANTITY: 'quantity',
  UOM: 'uom',
  PACKAGE_TYPE: 'packageType',
  PACKAGE_QUANTITY: 'packageQuantity',
};

// Validation error messages
export const VALIDATION_MESSAGES = {
  CUSTOMER_REQUIRED: 'Customer is required',
  BRANCH_REQUIRED: 'Branch is required',
  DELIVERY_DATE_FROM_REQUIRED: 'Start delivery date is required',
  DELIVERY_DATE_TO_REQUIRED: 'End delivery date is required',
  DELIVERY_DATE_TO_AFTER_FROM:
    'End delivery date must be after start delivery date',
  PRODUCT_CATEGORY_REQUIRED: 'Product Category is required',
  PRODUCT_REQUIRED: 'Product is required',
  QUANTITY_REQUIRED: 'Quantity is required',
  QUANTITY_NUMBER: 'Quantity must be a number',
  UOM_REQUIRED: 'UOM is required',
  PACKAGE_TYPE_REQUIRED: 'Package type is required',
  PACKAGE_QUANTITY_REQUIRED: 'Package quantity is required',
  PACKAGE_QUANTITY_POSITIVE: 'Package quantity must be a positive number',
  TOTAL_ITEM_QUANTITY_POSITIVE: 'Total item quantity must be a positive number',
  INVALID_DATE_FORMAT: 'Invalid date format. Use YYYY-MM-DD',
  INVALID_BRANCH: 'Invalid branch name',
  INVALID_CATEGORY: 'Invalid category name',
  INVALID_PRODUCT: 'Invalid product name',
  INVALID_UOM: 'Invalid UOM name',
};

// Status color mapping
export const STATUS_COLORS = {
  [ORDER_STATUSES.PLANNED]: {
    backgroundColor: '#4A70A9',
    color: '#FFFFFF',
  },
  [ORDER_STATUSES.LOADED]: {
    backgroundColor: '#1A73E8',
    color: '#FFFFFF',
  },
  [ORDER_STATUSES.PENDING]: {
    backgroundColor: '#666666',
    color: '#FFFFFF',
  },
  [ORDER_STATUSES.IN_PROGRESS]: {
    backgroundColor: '#E3F2FD',
    color: '#1976D2',
  },
  [ORDER_STATUSES.DISPATCHED]: {
    backgroundColor: '#ebb30c',
    color: '#FFFFFF',
  },
  [ORDER_STATUSES.DELIVERED]: {
    backgroundColor: '#2E7D32',
    color: '#FFFFFF',
  },
  [ORDER_STATUSES.COMPLETED]: {
    backgroundColor: '#0B3B89',
    color: '#FFFFFF',
  },
  [ORDER_STATUSES.CONFIRMED]: {
    backgroundColor: '#4CAF50',
    color: '#FFFFFF',
  },
  [ORDER_STATUSES.CANCELLED]: {
    backgroundColor: '#8B322C',
    color: '#FFEBEA',
  },
};

// Priority color mapping
export const PRIORITY_COLORS = {
  [ORDER_PRIORITIES.HIGH]: {
    backgroundColor: '#FDECEA',
    color: '#B71C1C',
  },
  [ORDER_PRIORITIES.MEDIUM]: {
    backgroundColor: '#FFF4E5',
    color: '#EF6C00',
  },
  [ORDER_PRIORITIES.LOW]: {
    backgroundColor: '#E8F1FC',
    color: '#1565C0',
  },
};

// Mobile breakpoints
export const MOBILE_BREAKPOINTS = {
  SMALL: 616,
  MEDIUM: 850,
  LARGE: 1050,
  EXTRA_LARGE: 1320,
  STATUS_DROPDOWN: 1550,
};

// Default values
export const DEFAULT_VALUES = {
  CUSTOMER_ID: 59,
  PRIORITY: ORDER_PRIORITIES.MEDIUM,
  PACKAGE_TYPE: 'CRATE',
  PACKAGE_QUANTITY: 1,
  TOTAL_ITEM_QUANTITY: 1,
};

export const getScheduleColor = (schedule) => {
  switch (schedule) {
    case 'MORNING':
      return '#4CAF50'; // green
    case 'EVENING':
      return '#FF9800'; // orange
    case 'ON_DEMAND':
      return '#9C27B0'; // purple
    default:
      return '#9E9E9E'; // grey
  }
};

export const getScheduleLabel = (schedule) => {
  switch (schedule) {
    case 'MORNING':
      return 'Morning';
    case 'EVENING':
      return 'Evening';
    case 'ON_DEMAND':
      return 'On Demand';
    default:
      return schedule || 'N/A';
  }
};
