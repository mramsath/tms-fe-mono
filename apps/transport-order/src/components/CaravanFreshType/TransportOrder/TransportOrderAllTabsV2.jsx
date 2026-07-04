import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'primereact/calendar';
import TransportOrderPage from './TransportOrderPageV2';
import OrderForm from './OrderForm';
import {
  deleteTransportOrder,
  getAllCustomers,
  searchTransportOrder,
  getAllTransportOrdersByFilter,
  createBulkTransportOrders,
  updateBulkTransportOrders,
  deleteBulkTransportOrders,
  deleteOrdersAndJobsByDate,
  createBulkTransportOrdersERP,
  createBulkTransportOrdersERPV2,
  updateTransportOrderStatus,
} from '../../../services/TransportOrderService';
import {
  beginErpUpload,
  endErpUpload,
  createErpUploadOnProgress,
  EMPTY_ERP_UPLOAD_PROGRESS,
} from '../../../utils/erpUploadProgress';
import {
  getAllRouteswithbranch,
  validateRouteAssignment,
} from '../../../services/CaravanFreshType/RouteService';
import {
  deleteTransportJob,
  getAllTransportJobs,
} from '../../../services/TransportJobServicesV2';
import { getCategoryProductMasterData } from '../../../services/CategoryService';
import { getAllPackageTypes } from '../../../services/packageTypeService';
import {
  Alert,
  Backdrop,
  Box,
  Button,
  useMediaQuery,
  Popover,
  useTheme,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GridViewIcon from '@mui/icons-material/GridView';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  ConfirmationDialog,
  GenericSearch,
  ModalView,
  PaginationComponent,
  SnackbarComponentMUI,
  SplitButton,
  StatusDropdown,
  StatusIndicators,
  LoadingSpinner,
  LoadingButton,
  useSetupParameter,
  SETUP_PARAM_KEYS,
  ORDER_FILTER_EVENT,
  ORDER_FILTER_STORAGE_KEY,
} from '@tms/shared';
// Icons moved to DateNavigation component
import OrderExcelModal from './OrderExcelModal';
import OrderExcelTable from './OrderExcelTable';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import {
  excelValidationSchema,
  erpExcelValidationSchema,
  SEARCH_FIELDS,
  ORDER_STATUSES,
  ORDER_STATUS_DISPLAY_NAMES,
  STATUS_COLORS,
  STATUS_DISPLAY_ORDER,
  PAGINATION_DEFAULTS,
  VALIDATION_MESSAGES,
  getStatusesWithCounts,
  buildSearchPayload,
  generateExcelTemplate,
  organizeBulkUploadData,
  getCategoryIdByName,
  getProductIdByName,
  getUomIdByName,
  getBranchIdByName,
  organizeBulkUploadDataERP,
  sortErpPreviewErrorsFirst,
} from '../../../index';
import { exportToCSV, formatDataForExport } from '@tms/shared';
import DateNavigation from './DateNavigation';
import FieldSelectionDialog from './FieldSelectionDialog';
import {
  consumeDashboardOrderFilter,
  getDashboardFilterLabel,
} from '../../../constants/dashboardOrderFilter';

// No fallback branch data - only use branches from backend

import { getTenantColors } from '@tms/shared';
import OrderExcelErpModal from './OrderExcelErpModal';
import OrderExcelErpTable from './OrderExcelErpTable';
import PackingPlanningScreen from './PackingPlanningScreen';
import UpdateOrderStatusDialog from './UpdateOrderStatusDialog';
import { formatDateForAPI } from '../../../utils/dateUtils';
import { canModifyTransportOrder } from '../../../utils/orderStatusUpdateUtils';

const TransportOrderAllTabs = ({ userEmail, onNavigateToJob }) => {
  // Transport order export configuration
  const orderExportHeaders = [
    'orderNumber',
    'orderDate',
    'status',
    'customerName',
    'branchName',
    'deliveryDateFrom',
    'totalAmount',
    'notes',
  ];

  const orderFieldMapping = {
    orderNumber: 'orderNumber',
    orderDate: 'orderDate',
    status: 'status',
    customerName: 'customerName',
    branchName: 'branchName',
    deliveryDateFrom: 'deliveryDateFrom',
    totalAmount: 'totalAmount',
    notes: 'notes',
  };

  const getDefaultStatuses = () =>
    STATUS_DISPLAY_ORDER.map((statusKey) => ({
      status: statusKey,
      displayName: ORDER_STATUS_DISPLAY_NAMES[statusKey] || statusKey,
      count: 0,
    }));

  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [viewMode, setViewMode] = useState('list');
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [transportOrders, setTransportOrders] = useState([]);
  const [allTransportOrders, setAllTransportOrders] = useState([]);
  const [transportJobs, setTransportJobs] = useState([]);
  const [orderStatuses, setOrderStatuses] = useState(getDefaultStatuses);
  const [jobStatuses, setJobStatuses] = useState([]);
  const [orderCountByStatus, setOrderCountByStatus] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [dateRange, setDateRange] = useState(new Date());
  // Format a Date to YYYY-MM-DD using local time (avoid UTC off-by-one)
  const formatLocalYyyyMmDd = (date) => {
    try {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    } catch {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [manualStatusUpdateEnabled] = useSetupParameter(
    SETUP_PARAM_KEYS.MANUAL_ORDER_STATUS_UPDATE_ENABLED,
    false
  );
  const [statusUpdateDialog, setStatusUpdateDialog] = useState({
    open: false,
    order: null,
    nextStatus: null,
  });
  const [statusUpdateSubmitting, setStatusUpdateSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [ordersPageError, setOrdersPageError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [showDeleteTodayConfirm, setShowDeleteTodayConfirm] = useState(false);
  const [deleteTodayLoading, setDeleteTodayLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(
    PAGINATION_DEFAULTS.DEFAULT_PAGE
  );
  const [pageSize, setPageSize] = useState(
    PAGINATION_DEFAULTS.DEFAULT_PAGE_SIZE
  );
  const [totalJobItems, setTotalJobItems] = useState(0);
  const [jobCurrentPage, setJobCurrentPage] = useState(
    PAGINATION_DEFAULTS.DEFAULT_PAGE
  );
  const [jobPageSize, setJobPageSize] = useState(
    PAGINATION_DEFAULTS.DEFAULT_PAGE_SIZE
  );

  const { t } = useTranslation('transportOrder');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const [isStatusDropdown, setIsStatusDropdown] = useState(false);
  const headerRef = useRef(null);
  const chipsMeasurerRef = useRef(null);
  const rightSectionRef = useRef(null);
  const [dropdownValue, setDropdownValue] = useState(selectedStatus);
  const [loading, setLoading] = useState(false); // Add loading state
  const [searchLoading, setSearchLoading] = useState(false); // Add search-specific loading state
  const [refreshing, setRefreshing] = useState(false);
  const [showFieldDialog, setShowFieldDialog] = useState(false);
  const [enabledFields, setEnabledFields] = useState(
    SEARCH_FIELDS.map((f) => f.value)
  ); // All enabled by default
  const [groupBy, setGroupBy] = useState(''); // State for group by option
  const [modalOpen, setModalOpen] = useState(false);
  const [modalOpenERP, setModalOpenERP] = useState(false);
  const [isRouteAssignmentValid, setIsRouteAssignmentValid] = useState(false);
  const [isValidatingRouteAssignment, setIsValidatingRouteAssignment] = useState(false);
  const [routeAssignmentValidationMessage, setRouteAssignmentValidationMessage] = useState('');
  const [routeAssignmentValidationError, setRouteAssignmentValidationError] = useState('');
  const [erpMeta, setErpMeta] = useState({
    orderDate: '',
    deliveryDate: '',
    restaurantName: '',
    departmentName: '',
    shiftName: '',
  });
  const [erpMetaErrors, setErpMetaErrors] = useState({});
  const [customers, setCustomers] = useState([]);
  const [defaultCustomerId, setDefaultCustomerId] = useState(null);
  const [masterData, setMasterData] = useState([]); // Store the master data from API
  // 🔹 States
  const [uploading, setUploading] = useState(false);
  const [erpUploadProgress, setErpUploadProgress] = useState(
    EMPTY_ERP_UPLOAD_PROGRESS
  );
  const [uploadStatus, setUploadStatus] = useState(null); // success | error
  const [uploadMessage, setUploadMessage] = useState('');
  const [tableData, setTableData] = useState(null);
  const [previewData, setPreviewData] = useState(null); // Array of rows
  const [editRowIdx, setEditRowIdx] = useState(null);
  const [editRowData, setEditRowData] = useState([]);
  const [erpStep, setErpStep] = useState('preview'); // 'preview' | 'packing'
  const [packingHeaderState, setPackingHeaderState] = useState({
    canSave: false,
    ordersPayload: [],
  });
  const [branchData, setBranchData] = useState([]); // Store branch data from customers
  const [packageData, setPackageData] = useState([]); // Store package data from API
  const [routeMap, setRouteMap] = useState({}); // Map branchId -> routeName
  const [dashboardOrderFilter, setDashboardOrderFilter] = useState(null);
  const [ordersFetchReady, setOrdersFetchReady] = useState(false);
  const [useServerOrderPagination, setUseServerOrderPagination] = useState(false);

  const applyPreviewData = useCallback((data) => {
    setPreviewData(sortErpPreviewErrorsFirst(data));
  }, []);

  // Date navigation state
  const [anchorEl, setAnchorEl] = useState(null);
  const openCalendar = Boolean(anchorEl);

  // Get tenant theme colors
  const themeColors = getTenantColors(userEmail);

  const ERP_META_FIELDS = [
    'orderDate',
    'deliveryDate',
    'restaurantName',
    'departmentName',
    'shiftName',
  ];

  const applyErpMetaToRows = (rows, headers, meta) => {
    if (!headers || !rows?.length) return rows;
    return rows.map((row) => {
      const updatedRow = [...row];
      ERP_META_FIELDS.forEach((field) => {
        const idx = headers.findIndex((h) => h === field);
        if (idx !== -1) {
          updatedRow[idx] = meta[field] ?? '';
        }
      });
      return updatedRow;
    });
  };

  const getValidationCounts = (preview, metaErrors) => {
    const rowErrorCount = preview?.slice(1).reduce((count, row) => {
      const errors = row?.[row.length - 2];
      return (
        count +
        (errors && typeof errors === 'object' && Object.keys(errors).length > 0
          ? 1
          : 0)
      );
    }, 0);

    return {
      rowErrorCount,
      hasMetaErrors: Boolean(metaErrors && Object.keys(metaErrors).length > 0),
    };
  };

  const refreshUploadStatus = (
    preview = previewData,
    metaErrors = erpMetaErrors
  ) => {
    const { rowErrorCount, hasMetaErrors } = getValidationCounts(
      preview,
      metaErrors
    );

    if (rowErrorCount === 0 && !hasMetaErrors) {
      setUploadStatus('success');
      setUploadMessage('Imported data looks good. All rows are valid.');
      return;
    }

    if (rowErrorCount === 0 && hasMetaErrors) {
      setUploadStatus('error');
      setUploadMessage(
        'Imported data looks good. Please select a delivery date and review metadata before continuing.'
      );
      return;
    }

    const rowIssueMessage = `${rowErrorCount} data row(s) have issues.`;
    const reviewMessage = hasMetaErrors
      ? 'Please review metadata and row details.'
      : 'Please review row details.';

    setUploadStatus('error');
    setUploadMessage(
      `Validation errors found. ${rowIssueMessage} ${reviewMessage}`
    );
  };

  const handleErpMetaChange = useCallback(
    (field, value) => {
      setErpMeta((prev) => ({ ...prev, [field]: value }));

      setErpMetaErrors((prevErrors) => {
        const nextMetaErrors = { ...prevErrors };
        delete nextMetaErrors[field];

        if (field === 'deliveryDate' && (!value || !String(value).trim())) {
          nextMetaErrors.deliveryDate = 'Delivery date is required';
        }

        refreshUploadStatus(previewData, nextMetaErrors);
        return nextMetaErrors;
      });
    },
    [previewData, refreshUploadStatus]
  );

  const validateErpMetaForNext = useCallback(() => {
    const nextMetaErrors = { ...erpMetaErrors };

    if (!erpMeta.orderDate?.trim()) {
      nextMetaErrors.orderDate = 'Request date is required';
    }
    if (!erpMeta.deliveryDate?.trim()) {
      nextMetaErrors.deliveryDate = 'Delivery date is required';
    }
    if (!erpMeta.departmentName?.trim()) {
      nextMetaErrors.departmentName = 'Department name is required';
    }
    if (!erpMeta.shiftName?.trim()) {
      nextMetaErrors.shiftName = 'Shift name is required';
    } else {
      const normalizedShift = erpMeta.shiftName.toString().trim().toUpperCase();
      if (!['MORNING', 'EVENING'].includes(normalizedShift)) {
        nextMetaErrors.shiftName = 'Shift name must be MORNING or EVENING';
      }
    }

    setErpMetaErrors(nextMetaErrors);
    refreshUploadStatus(previewData, nextMetaErrors);
    return Object.keys(nextMetaErrors).length === 0;
  }, [erpMeta, erpMetaErrors, previewData, refreshUploadStatus]);

  const erpImportSummary = useMemo(() => {
    if (!tableData || tableData.length < 2) return null;

    const headers = tableData[0];
    const branchIdx = headers.indexOf('branchName');
    if (branchIdx === -1) return null;

    const branches = new Set();
    tableData.slice(1).forEach((row) => {
      const branchName = row[branchIdx]?.toString?.().trim();
      if (branchName) branches.add(branchName);
    });

    const branchCount = branches.size;
    const lineItemCount = tableData.length - 1;

    return {
      branchCount,
      orderCount: branchCount,
      lineItemCount,
    };
  }, [tableData]);

  useEffect(() => {
    if (isMobile) {
      setIsStatusDropdown(true);
      return;
    }

    if (
      !headerRef.current ||
      !chipsMeasurerRef.current ||
      !rightSectionRef.current
    )
      return;

    const checkFit = () => {
      const containerWidth = headerRef.current.offsetWidth;
      const chipsWidth = chipsMeasurerRef.current.offsetWidth;
      const rightWidth = rightSectionRef.current.offsetWidth;
      const gap = 24; // accounting for gap and margins

      // If the sum of chips, right section, and gap exceeds container width, collapse
      setIsStatusDropdown(chipsWidth + rightWidth + gap > containerWidth - 32);
    };

    const observer = new ResizeObserver(checkFit);
    observer.observe(headerRef.current);
    observer.observe(rightSectionRef.current);

    // Initial check and check on data updates
    checkFit();

    return () => observer.disconnect();
  }, [isMobile, orderStatuses, searchQuery]); // Re-run if query changes as it might change search width

  // Fetch routes and build branch map
  const fetchRoutes = async () => {
    try {
      const response = await getAllRouteswithbranch({ status: true });
      const routes = response.content || [];
      const map = {};
      routes.forEach((route) => {
        if (route.branches && Array.isArray(route.branches)) {
          route.branches.forEach((branch) => {
            const branchId = typeof branch === 'object' ? branch.id : branch;
            if (branchId) {
              map[branchId] = route.routeName || route.name || 'Unknown Route';
            }
          });
        }
      });
      setRouteMap(map);
    } catch (error) {
      console.error('Error fetching routes:', error);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  useEffect(() => {
    if (!modalOpenERP) return;

    const validate = async () => {
      setIsValidatingRouteAssignment(true);
      setRouteAssignmentValidationError('');
      setRouteAssignmentValidationMessage('');
      setIsRouteAssignmentValid(false);

      try {
        const response = await validateRouteAssignment();
        const hasUnassignedRoutes =
          response.valid !== true ||
          (typeof response.unassignedBranchCount === 'number' &&
            response.unassignedBranchCount > 0);

        if (hasUnassignedRoutes) {
          setRouteAssignmentValidationMessage(
            'Please assign the route before uploading orders.'
          );
          setIsRouteAssignmentValid(false);
        } else {
          setIsRouteAssignmentValid(true);
        }
      } catch (error) {
        setRouteAssignmentValidationError(
          'Unable to validate route assignment. Please try again.'
        );
      } finally {
        setIsValidatingRouteAssignment(false);
      }
    };

    validate();
  }, [modalOpenERP]);

  const handleAssignRoute = () => {
    setModalOpenERP(false);

    if (typeof window !== 'undefined' && window.setActiveTab) {
      window.setActiveTab('Routes');
    }
  };

  // 🔹 Function: fetch customers and extract branches
  const fetchCustomers = async () => {
    try {
      const response = await getAllCustomers({ page: 0, size: 1000 });
      const customersList = response.content || [];
      setCustomers(customersList);

      // Set the first customer as default
      if (customersList.length > 0) {
        setDefaultCustomerId(customersList[0].id);
      }

      // Extract branch data from all customers with proper validation
      const allBranches = [];
      customersList.forEach((customer) => {
        if (
          customer.branchLocations &&
          Array.isArray(customer.branchLocations)
        ) {
          customer.branchLocations.forEach((branch) => {
            // Validate branch data before adding
            if (
              branch &&
              branch.id &&
              branch.branchName &&
              typeof branch.id === 'number' &&
              typeof branch.branchName === 'string' &&
              branch.branchName.trim() !== ''
            ) {
              allBranches.push({
                id: branch.id,
                branchName: branch.branchName.trim(),
              });
            }
          });
        }
      });

      // Remove duplicates based on branch ID
      const uniqueBranches = allBranches.filter(
        (branch, index, self) =>
          index === self.findIndex((b) => b.id === branch.id)
      );

      // Only use branches from API - no fallback
      if (uniqueBranches.length > 0) {
        setBranchData(uniqueBranches);
      } else {
        setBranchData([]);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      // Set default customer ID if fetch fails, but no fallback branches
      setDefaultCustomerId(59);
      setBranchData([]);
    }
  };

  // 🔹 Function: fetch master data
  const fetchMasterData = async () => {
    try {
      const data = await getCategoryProductMasterData();
      setMasterData(data);
    } catch (error) {
      console.error('Error fetching master data:', error);
      // Fallback to empty array if API fails
      setMasterData([]);
    }
  };

  // 🔹 Function: fetch package data
  const fetchPackageData = async () => {
    try {
      const response = await getAllPackageTypes({ page: 0, size: 1000 });
      const packageTypes = response.content || [];
      // Transform API response to include id field for easier access
      const transformedPackageTypes = packageTypes.map((pkg) => ({
        ...pkg,
        id: pkg.packageTypeId, // Add id field for consistency
      }));
      setPackageData(transformedPackageTypes);
    } catch (error) {
      console.error('Error fetching package data:', error);
      // Fallback to empty array if API fails
      setPackageData([]);
    }
  };

  // 🔹 Function: download template
  // Accepts optional preset: 'default' | 'morning' | 'evening'
  const handleDownloadTemplate = (preset) => {
    try {
      generateExcelTemplate(masterData, branchData, packageData, preset);
    } catch (error) {
      console.error('Error generating template:', error);
      setSnackbar({
        open: true,
        message: 'Error generating template. Please try again.',
        severity: 'error',
      });
    }
  };

  // Export transport orders handler
  const handleExportOrders = async (format = 'excel') => {
    try {
      // Fetch all orders for export (up to 1000) regardless of current pagination
      const exportParams = {
        page: 0,
        size: 1000,
        sort: PAGINATION_DEFAULTS.SORT_ORDER,
        search: searchQuery?.trim() || undefined,
      };

      // Add date range if set
      if (dateRange) {
        const fromDate = Array.isArray(dateRange)
          ? formatDate(dateRange[0])
          : formatDate(dateRange);
        if (fromDate) {
          exportParams.fromDate = fromDate;
        }
      }

      // Add status filter if set
      if (selectedStatus && selectedStatus !== 'All') {
        exportParams.status = selectedStatus;
      }

      // Build search payload for export
      const exportPayload = buildSearchPayload(
        searchQuery,
        enabledFields,
        dateRange,
        selectedStatus,
        SEARCH_FIELDS
      );

      // Fetch all orders for export
      const exportResponse = await searchTransportOrder(
        exportParams,
        exportPayload
      );
      const allOrdersForExport = exportResponse.content || [];

      if (allOrdersForExport.length === 0) {
        setSnackbar({
          open: true,
          message: 'No orders found to export',
          severity: 'warning',
        });
        return;
      }

      // Export based on format
      if (format === 'csv') {
        // For CSV, use the shared function since CSV doesn't support styling
        const formattedData = formatDataForExport(
          allOrdersForExport,
          orderFieldMapping
        );
        exportToCSV(
          formattedData,
          orderExportHeaders,
          'TransportOrders_Export'
        );
      } else {
        // For Excel, export into the same template with predefined validations
        await exportOrdersIntoTemplate(allOrdersForExport);
      }

      setSnackbar({
        open: true,
        message: `${
          allOrdersForExport.length
        } orders exported successfully to ${format.toUpperCase()}!`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error exporting orders:', error);
      setSnackbar({
        open: true,
        message: 'Error exporting orders. Please try again.',
        severity: 'error',
      });
    }
  };

  // Generate Excel by filling the existing 'OrderUpload' template with current data
  const exportOrdersIntoTemplate = async (orders) => {
    try {
      const workbook = new ExcelJS.Workbook();

      // Main sheet matching the upload template
      // Required fields first: branchName, orderDate, orderTime, deliveryDate, deliveryTime
      const uploadSheet = workbook.addWorksheet('OrderUpload');
      uploadSheet.columns = [
        { header: 'branchName', key: 'branchName', width: 25 },
        { header: 'orderDate', key: 'orderDate', width: 18 },
        { header: 'orderTime', key: 'orderTime', width: 14 },
        { header: 'deliveryDate', key: 'deliveryDate', width: 20 },
        { header: 'deliveryTime', key: 'deliveryTime', width: 14 },
        { header: 'categoryName', key: 'categoryName', width: 20 },
        { header: 'productName', key: 'productName', width: 25 },
        { header: 'totalItemQty', key: 'totalItemQty', width: 15 },
        { header: 'uomName', key: 'uomName', width: 22 },
        { header: 'packageQty', key: 'packageQty', width: 15 },
        { header: 'packageType', key: 'packageType', width: 20 },
        { header: 'priority', key: 'priority', width: 14 },
        { header: 'id', key: 'id', width: 16 },
      ];

      // Style header with required fields highlighted in red (same as template)
      const headerRow = uploadSheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
      const requiredFields = [
        'branchName',
        'deliveryDate',
        'deliveryTime',
        'orderDate',
        'orderTime',
      ];
      headerRow.eachCell((cell, colNumber) => {
        const columnKey = uploadSheet.columns[colNumber - 1]?.key;
        if (requiredFields.includes(columnKey)) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF0000' },
          };
        } else {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: '4472C4' },
          };
        }
      });

      // Hidden reference sheets (same as template)
      const branchesSheet = workbook.addWorksheet('Branches');
      branchesSheet.state = 'veryHidden';
      branchesSheet.addRow(['BranchName']);
      const currentBranchData = branchData || [];
      currentBranchData.forEach((branch) => {
        if (
          branch &&
          branch.branchName &&
          typeof branch.branchName === 'string'
        ) {
          branchesSheet.addRow([branch.branchName.trim()]);
        }
      });

      const categoriesSheet = workbook.addWorksheet('Categories');
      categoriesSheet.state = 'veryHidden';
      categoriesSheet.addRow(['CategoryID', 'CategoryName']);
      if (masterData && masterData.length > 0) {
        masterData.forEach((cat) =>
          categoriesSheet.addRow([cat.categoryId, cat.categoryName])
        );
      }

      const productsSheet = workbook.addWorksheet('Products');
      productsSheet.state = 'veryHidden';
      productsSheet.addRow([
        'CategoryID',
        'CategoryName',
        'ProductID',
        'ProductName',
      ]);
      if (masterData && masterData.length > 0) {
        masterData.forEach((cat) => {
          cat.productLiteDTOS.forEach((prod) => {
            productsSheet.addRow([
              cat.categoryId,
              cat.categoryName,
              prod.id,
              prod.name,
            ]);
          });
        });
      }

      const uomsSheet = workbook.addWorksheet('UOMs');
      uomsSheet.state = 'veryHidden';
      uomsSheet.addRow(['ProductID', 'ProductName', 'UOMID', 'UOMName']);
      if (masterData && masterData.length > 0) {
        masterData.forEach((cat) => {
          cat.productLiteDTOS.forEach((prod) => {
            prod.uomData.forEach((uom) =>
              uomsSheet.addRow([prod.id, prod.name, uom.id, uom.uomName])
            );
          });
        });
      }

      const packageTypesSheet = workbook.addWorksheet('PackageTypes');
      packageTypesSheet.state = 'veryHidden';
      packageTypesSheet.addRow(['PackageType']);
      const currentPackageData = packageData || [];
      const packageTypes =
        currentPackageData.length > 0
          ? [
              ...new Set(
                currentPackageData
                  .map((pkg) => pkg.type)
                  .filter(
                    (type) =>
                      type && typeof type === 'string' && type.trim() !== ''
                  )
              ),
            ]
          : [
              'Box',
              'Pallet',
              'Container',
              'Bag',
              'Crate',
              'Barrel',
              'Drum',
              'Bundle',
            ];
      packageTypes.forEach((type) => packageTypesSheet.addRow([type]));

      // Hidden lists for order statuses and priorities
      const statusesSheet = workbook.addWorksheet('OrderStatuses');
      statusesSheet.state = 'veryHidden';
      statusesSheet.addRow(['OrderStatus']);
      ['PENDING', 'CANCELLED'].forEach((s) => statusesSheet.addRow([s]));

      const prioritiesSheet = workbook.addWorksheet('Priorities');
      prioritiesSheet.state = 'veryHidden';
      prioritiesSheet.addRow(['Priority']);
      ['LOW', 'MEDIUM', 'HIGH'].forEach((p) => prioritiesSheet.addRow([p]));

      // Hidden lists for orderDate (next 5 dates) and orderTime (from now to next 5 hours, 30-min steps)
      const dateOptionsSheet = workbook.addWorksheet('DateOptions');
      dateOptionsSheet.state = 'veryHidden';
      dateOptionsSheet.addRow(['Date']);
      try {
        const todayLocal = new Date();
        for (let i = 0; i < 5; i++) {
          const d = new Date(
            todayLocal.getFullYear(),
            todayLocal.getMonth(),
            todayLocal.getDate() + i
          );
          // Use local yyyy-mm-dd (avoid UTC offset issues)
          const yyyyMmDd = formatLocalYyyyMmDd(d);
          dateOptionsSheet.addRow([yyyyMmDd]);
        }
      } catch {
        // Fallback: still add today
        dateOptionsSheet.addRow([formatLocalYyyyMmDd(new Date())]);
      }
      // Track last rows for explicit range references
      const dateLastRow = dateOptionsSheet.lastRow?.number || 2;

      const timeOptionsSheet = workbook.addWorksheet('TimeOptions');
      timeOptionsSheet.state = 'veryHidden';
      timeOptionsSheet.addRow(['Time']);
      // Fixed time options as per requirement
      const fixedTimeSlots = [
        '04:00',
        '04:30',
        '05:00',
        '05:30',
        '06:00',
        '06:30',
        '07:00',
        '16:00',
        '16:30',
        '17:00',
        '19:00',
        '19:30',
        '20:00',
      ];
      fixedTimeSlots.forEach((t) => timeOptionsSheet.addRow([t]));
      const timeLastRow = timeOptionsSheet.lastRow?.number || 2;

      // Helpers
      const getFirstNonEmpty = (...vals) =>
        vals.find(
          (v) => v !== undefined && v !== null && String(v).trim() !== ''
        ) || '';
      const toIsoDate = (dateLike) => {
        try {
          if (!dateLike) return '';
          const d =
            typeof dateLike === 'string' || typeof dateLike === 'number'
              ? new Date(dateLike)
              : dateLike;
          if (Number.isNaN(d.getTime())) return '';
          // Use local date formatting to avoid timezone issues
          return formatLocalYyyyMmDd(d);
        } catch {
          return '';
        }
      };
      const toHourMinute = (dateLike) => {
        try {
          if (!dateLike) return '';
          const d =
            typeof dateLike === 'string' || typeof dateLike === 'number'
              ? new Date(dateLike)
              : dateLike;
          if (Number.isNaN(d.getTime())) return '';
          // Use local time instead of UTC
          const hh = String(d.getHours()).padStart(2, '0');
          const mm = String(d.getMinutes()).padStart(2, '0');
          return `${hh}:${mm}`;
        } catch {
          return '';
        }
      };
      const splitOrderDateTime = (order) => {
        const dateTime = order?.orderDateTime;
        const orderDate = dateTime ? toIsoDate(dateTime) : '';
        const orderTime = dateTime ? toHourMinute(dateTime) : '';
        return { orderDate, orderTime };
      };
      const resolveBranchNameById = (id) => {
        const b = (branchData || []).find((x) => x.id === id);
        return b ? b.branchName : '';
      };
      const resolveProductById = (productId) => {
        for (const cat of masterData || []) {
          const prod = cat.productLiteDTOS.find((p) => p.id === productId);
          if (prod)
            return {
              productName: prod.name,
              categoryName: cat.categoryName,
              uoms: prod.uomData,
            };
        }
        return { productName: '', categoryName: '', uoms: [] };
      };
      const resolveUomName = (uoms, uomId) => {
        const u = (uoms || []).find((x) => x.id === uomId);
        return u ? u.uomName : '';
      };

      // Get today's date in YYYY-MM-DD format for pre-filling
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      const defaultOrderTime = '04:00';
      const defaultDeliveryTime = '06:30';

      // If no orders, pre-fill with all branches and today's date
      if (orders.length === 0 && currentBranchData.length > 0) {
        currentBranchData.forEach((branch) => {
          if (
            branch &&
            branch.branchName &&
            typeof branch.branchName === 'string'
          ) {
            uploadSheet.addRow({
              branchName: branch.branchName.trim(),
              orderDate: todayStr,
              orderTime: defaultOrderTime,
              deliveryDate: todayStr,
              deliveryTime: defaultDeliveryTime,
              categoryName: '',
              productName: '',
              uomName: '',
              packageType: '',
              packageQty: '',
              totalItemQty: '',
              priority: '',
              id: '',
            });
          }
        });
      }

      // Add data rows (before validations)
      orders.forEach((order) => {
        const branchName = getFirstNonEmpty(
          order.branchName,
          order.branch?.branchName,
          order.branch?.name,
          resolveBranchNameById(order.branchId),
          order.branch
        );
        const dFrom = getFirstNonEmpty(
          order.earliestDeliveryDate,
          order.deliveryDateFrom,
          order.deliveryFrom,
          order.deliveryStartDate,
          order.orderDate
        );
        const dFromDate = toIsoDate(dFrom);
        const dFromTime = toHourMinute(dFrom);

        const packages = getFirstNonEmpty(
          order.packageDTOS,
          order.packageCreateDTOS,
          order.packages,
          order.transportPackages
        );

        const pushRow = (row) => {
          uploadSheet.addRow(row);
        };

        if (Array.isArray(packages) && packages.length > 0) {
          packages.forEach((pkg) => {
            const items = getFirstNonEmpty(
              pkg.transportItemDTOS,
              pkg.transportItemCreateDTOS,
              pkg.items
            );

            if (Array.isArray(items) && items.length > 0) {
              items.forEach((item) => {
                const productId = getFirstNonEmpty(
                  item.product?.id,
                  item.productId,
                  item.productID
                );
                const { productName, categoryName, uoms } =
                  resolveProductById(productId);
                const uomId = getFirstNonEmpty(item.uomId, item.uom?.id);
                const uomName = getFirstNonEmpty(
                  resolveUomName(uoms, uomId),
                  item.uomName
                );
                const { orderDate, orderTime } = splitOrderDateTime(order);
                const row = {
                  branchName,
                  categoryName: getFirstNonEmpty(
                    categoryName,
                    item.categoryName
                  ),
                  productName: getFirstNonEmpty(productName, item.productName),
                  uomName,
                  packageType: getFirstNonEmpty(pkg.type, pkg.packageType),
                  packageQty: getFirstNonEmpty(pkg.packageQty, ''),
                  totalItemQty: getFirstNonEmpty(
                    item.totalItemQty,
                    item.quantity,
                    ''
                  ),
                  deliveryDate: dFromDate,
                  deliveryTime: dFromTime,
                  priority: getFirstNonEmpty(order.priority, ''),
                  orderDate,
                  orderTime,
                  id: getFirstNonEmpty(order.id, order.orderId, ''),
                };
                pushRow(row);
              });
            } else {
              const { orderDate, orderTime } = splitOrderDateTime(order);
              const row = {
                branchName,
                categoryName: '',
                productName: '',
                uomName: '',
                packageType: getFirstNonEmpty(pkg.type, pkg.packageType, ''),
                packageQty: getFirstNonEmpty(pkg.packageQty, ''),
                totalItemQty: '',
                deliveryDate: dFromDate,
                deliveryTime: dFromTime,
                priority: getFirstNonEmpty(order.priority, ''),
                orderDate,
                orderTime,
                id: getFirstNonEmpty(order.id, order.orderId, ''),
              };
              pushRow(row);
            }
          });
        } else {
          const flatItems = getFirstNonEmpty(
            order.transportItemDTOS,
            order.items
          );
          if (Array.isArray(flatItems) && flatItems.length > 0) {
            flatItems.forEach((item) => {
              const productId = getFirstNonEmpty(
                item.product?.id,
                item.productId,
                item.productID
              );
              const { productName, categoryName, uoms } =
                resolveProductById(productId);
              const uomId = getFirstNonEmpty(item.uomId, item.uom?.id);
              const uomName = getFirstNonEmpty(
                resolveUomName(uoms, uomId),
                item.uomName
              );
              const { orderDate, orderTime } = splitOrderDateTime(order);
              const row = {
                branchName,
                categoryName: getFirstNonEmpty(categoryName, item.categoryName),
                productName: getFirstNonEmpty(productName, item.productName),
                uomName,
                packageType: '',
                packageQty: '',
                totalItemQty: getFirstNonEmpty(
                  item.totalItemQty,
                  item.quantity,
                  ''
                ),
                deliveryDate: dFromDate,
                deliveryTime: dFromTime,
                priority: getFirstNonEmpty(order.priority, ''),
                orderDate,
                orderTime,
                id: getFirstNonEmpty(order.id, order.orderId, ''),
              };
              pushRow(row);
            });
          } else {
            const { orderDate, orderTime } = splitOrderDateTime(order);
            const row = {
              branchName,
              categoryName: '',
              productName: '',
              uomName: '',
              packageType: '',
              packageQty: '',
              totalItemQty: '',
              deliveryDate: dFromDate,
              deliveryTime: dFromTime,
              orderStatus: getFirstNonEmpty(
                order.orderStatus,
                order.status,
                ''
              ),
              priority: getFirstNonEmpty(order.priority, ''),
              orderDate,
              orderTime,
              id: getFirstNonEmpty(order.id, order.orderId, ''),
            };
            pushRow(row);
          }
        }
      });

      // Apply data validations AFTER data rows so data appears at the top
      const lastDataRow = uploadSheet.lastRow?.number || 1;
      const validationBuffer = 50; // allow users to add extra rows with validations
      const applyUntil = Math.max(lastDataRow + validationBuffer, 2);

      const categoryNames =
        masterData && masterData.length > 0
          ? masterData.map((c) => c.categoryName)
          : [];
      const branchNames =
        currentBranchData.length > 0
          ? currentBranchData
              .map((branch) => branch.branchName)
              .filter(
                (name) => name && typeof name === 'string' && name.trim() !== ''
              )
              .map((name) => name.trim())
          : [];

      for (let row = 2; row <= applyUntil; row++) {
        // Column A: branchName (required)
        if (branchNames.length > 0) {
          uploadSheet.getCell(`A${row}`).dataValidation = {
            type: 'list',
            allowBlank: false,
            formulae: ['=OFFSET(Branches!$A$2,0,0,COUNTA(Branches!$A:$A)-1,1)'],
            showErrorMessage: true,
            errorTitle: 'Invalid Branch',
            error: 'Please select a valid branch',
          };
        } else if (row === 2) {
          uploadSheet.getCell(`A${row}`).value = 'No branches available';
          uploadSheet.getCell(`A${row}`).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFF00' },
          };
        }

        // Column B: orderDate (required)
        uploadSheet.getCell(`B${row}`).numFmt = '@';
        uploadSheet.getCell(`B${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`=DateOptions!$A$2:$A$${dateLastRow}`],
          showErrorMessage: true,
          errorStyle: 'warning',
          errorTitle: 'Invalid Order Date',
          error: 'Select a date from the next 5 days list (YYYY-MM-DD)',
        };

        // Column C: orderTime (required)
        uploadSheet.getCell(`C${row}`).numFmt = '@';
        uploadSheet.getCell(`C${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`=TimeOptions!$A$2:$A$${timeLastRow}`],
          showErrorMessage: true,
          errorStyle: 'warning',
          errorTitle: 'Invalid Order Time',
          error: 'Select a valid order time (HH:mm)',
        };

        // Column D: deliveryDate (required)
        uploadSheet.getCell(`D${row}`).numFmt = '@';
        uploadSheet.getCell(`D${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`=DateOptions!$A$2:$A$${dateLastRow}`],
          showErrorMessage: true,
          errorStyle: 'warning',
          errorTitle: 'Invalid Delivery Date',
          error: 'Select a delivery date from the next 5 days (YYYY-MM-DD)',
        };

        // Column E: deliveryTime (required)
        uploadSheet.getCell(`E${row}`).numFmt = '@';
        uploadSheet.getCell(`E${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [`=TimeOptions!$A$2:$A$${timeLastRow}`],
          showErrorMessage: true,
          errorStyle: 'warning',
          errorTitle: 'Invalid Delivery Time',
          error: 'Select a valid delivery time (HH:mm)',
        };

        // Column F: categoryName
        if (categoryNames.length > 0) {
          uploadSheet.getCell(`F${row}`).dataValidation = {
            type: 'list',
            allowBlank: false,
            formulae: [`"${categoryNames.join(',')}"`],
            showErrorMessage: true,
            errorTitle: 'Invalid Category',
            error: 'Please select a valid category',
          };
        }

        // Column G: productName (dependent on category)
        const productFormula = `=OFFSET(Products!$D$2,MATCH(F${row},Products!$B$2:$B$1000,0)-1,0,COUNTIF(Products!$B$2:$B$1000,F${row}),1)`;
        uploadSheet.getCell(`G${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [productFormula],
          showErrorMessage: true,
          errorTitle: 'Invalid Product',
          error: 'Please select a valid product for the chosen category',
        };

        // Column H: uomName (dependent on product)
        const uomFormula = `=OFFSET(UOMs!$D$2,MATCH(G${row},UOMs!$B$2:$B$1000,0)-1,0,COUNTIF(UOMs!$B$2:$B$1000,G${row}),1)`;
        uploadSheet.getCell(`H${row}`).dataValidation = {
          type: 'list',
          allowBlank: false,
          formulae: [uomFormula],
          showErrorMessage: true,
          errorTitle: 'Invalid UOM',
          error: 'Please select a valid unit of measure for the chosen product',
        };

        // Column I: packageType
        uploadSheet.getCell(`I${row}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [
            '=OFFSET(PackageTypes!$A$2,0,0,COUNTA(PackageTypes!$A:$A)-1,1)',
          ],
          showErrorMessage: true,
          errorTitle: 'Invalid Package Type',
          error: 'Please select a valid package type',
        };

        // Column J: packageQty (number format)
        uploadSheet.getCell(`J${row}`).numFmt = '0';

        // Column K: totalItemQty (number format)
        uploadSheet.getCell(`K${row}`).numFmt = '0';

        // Column L: priority
        uploadSheet.getCell(`L${row}`).dataValidation = {
          type: 'list',
          allowBlank: true,
          formulae: [
            '=OFFSET(Priorities!$A$2,0,0,COUNTA(Priorities!$A:$A)-1,1)',
          ],
          showErrorMessage: true,
          errorTitle: 'Invalid Priority',
          error: 'Please select a valid priority',
        };

        // Column M: id (no validation needed)
      }

      // No borders

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer]),
        `Orders_Template_Filled_${new Date().toISOString().split('T')[0]}.xlsx`
      );
    } catch (error) {
      console.error('Error exporting orders into template:', error);
      throw error;
    }
  };

  // 🔹 Function: handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        let rows;
        if (file.name.endsWith('.csv')) {
          const text = e.target.result;
          rows = text.split('\n').map((row) => row.split(','));
        } else {
          const workbook = XLSX.read(e.target.result, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        }

        const headers = rows[0].map((h) => h.trim());
        const dataRows = rows.slice(1);

        // Filter out completely empty rows BEFORE validation
        const nonEmptyRows = dataRows.filter((row) =>
          row.some((cell) => cell && cell.toString().trim() !== '')
        );

        // Further filter: drop rows where BOTH packageQty and totalItemQty are zero/empty
        const pkgIdx = headers.findIndex(
          (h) => h.toLowerCase() === 'packageqty'
        );
        const totalIdx = headers.findIndex(
          (h) => h.toLowerCase() === 'totalitemqty'
        );
        const isZeroOrEmpty = (value) => {
          if (value === null || value === undefined) return true;
          const trimmed = value.toString().trim();
          if (trimmed === '') return true;
          const num = Number(trimmed);
          return !Number.isNaN(num) && num === 0;
        };
        const effectiveRows =
          pkgIdx === -1 || totalIdx === -1
            ? nonEmptyRows
            : nonEmptyRows.filter((row) => {
                const pkg = row[pkgIdx];
                const total = row[totalIdx];
                // Keep the row unless BOTH quantities are zero/empty
                return !(isZeroOrEmpty(pkg) && isZeroOrEmpty(total));
              });

        let hasError = false;
        const failedRows = []; // Track error rows here

        // Enhanced validation with name-to-ID conversion
        const validatedRows = await Promise.all(
          effectiveRows.map(async (row, rowIndex) => {
            const rowObj = {};
            Object.keys(excelValidationSchema.fields).forEach((key) => {
              // Find exact header match
              const idx = headers.findIndex(
                (h) => h.toLowerCase() === key.toLowerCase()
              );
              rowObj[key] = idx !== -1 ? row[idx] : '';
            });
            // Capture values by header (including aliases not in schema)
            const normalize = (s) =>
              s
                ? String(s)
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, '')
                : '';
            const findHeaderIndex = (name) => {
              const target = normalize(name);
              return headers.findIndex((h) => normalize(h) === target);
            };
            const getHeaderVal = (name) => {
              const idx = findHeaderIndex(name);
              return idx !== -1 ? row[idx] : undefined;
            };
            const headerKey = (name) => {
              const idx = findHeaderIndex(name);
              return idx !== -1 ? headers[idx] : name;
            };

            const errors = {};
            const warnings = {};

            // Clean the data before validation - convert empty strings to undefined
            const cleanRowObj = {};
            Object.keys(rowObj).forEach((key) => {
              const value = rowObj[key];
              if (value === '' || value === null || value === undefined) {
                cleanRowObj[key] = undefined;
              } else {
                cleanRowObj[key] = value;
              }
            });

            // Alias support: prefer deliveryDate header; fall back to deliveryDateFrom
            const deliveryDateHeaderPresent = headers.some(
              (h) => h.toLowerCase() === 'deliverydate'
            );
            const deliveryDateValue =
              getHeaderVal('deliveryDate') ?? getHeaderVal('deliveryDateFrom');
            const deliveryTimeValue = getHeaderVal('deliveryTime');
            const orderDateValue = getHeaderVal('orderDate');

            // Basic validation
            try {
              await excelValidationSchema.validate(cleanRowObj, {
                abortEarly: false,
              });
            } catch (err) {
              hasError = true;
              if (err.inner) {
                err.inner.forEach((e) => {
                  errors[e.path] = e.message;
                });
              }
            }

            // Required: delivery date and delivery time
            if (!deliveryDateValue) {
              const keyName = deliveryDateHeaderPresent
                ? headerKey('deliveryDate')
                : headerKey('deliveryDateFrom');
              errors[keyName] = 'Delivery date is required';
              hasError = true;
            }
            if (!deliveryTimeValue) {
              errors[headerKey('deliveryTime')] = 'Delivery time is required';
              hasError = true;
            }
            // Cross-field: order must not be later than delivery (date/time)
            if (orderDateValue && deliveryDateValue) {
              const o = new Date(orderDateValue);
              const d = new Date(deliveryDateValue);
              if (!Number.isNaN(o.getTime()) && !Number.isNaN(d.getTime())) {
                const oDay = new Date(
                  o.getFullYear(),
                  o.getMonth(),
                  o.getDate()
                );
                const dDay = new Date(
                  d.getFullYear(),
                  d.getMonth(),
                  d.getDate()
                );
                if (oDay > dDay) {
                  errors[headerKey('orderDate')] =
                    'Order date cannot be later than delivery date';
                  hasError = true;
                } else if (oDay.getTime() === dDay.getTime()) {
                  const parseHhMm = (v) => {
                    if (!v || typeof v !== 'string') return { h: 0, m: 0 };
                    const [h, m] = v.split(':');
                    return {
                      h: parseInt(h || '0', 10) || 0,
                      m: parseInt(m || '0', 10) || 0,
                    };
                  };
                  const ot = parseHhMm(getHeaderVal('orderTime'));
                  const dt = parseHhMm(deliveryTimeValue);
                  const orderLater =
                    ot.h > dt.h || (ot.h === dt.h && ot.m > dt.m);
                  if (orderLater) {
                    errors[headerKey('orderTime')] =
                      'Order time cannot be later than delivery time on the same day';
                    hasError = true;
                  }
                }
              }
            }

            // Enhanced name-to-ID validation
            if (cleanRowObj.branchName && !errors.branchName) {
              const branchId = getBranchIdByName(
                cleanRowObj.branchName,
                branchData
              );
              if (!branchId) {
                const currentBranchData = branchData || [];
                errors.branchName = `Invalid branch name "${
                  cleanRowObj.branchName
                }". Valid branches: ${currentBranchData
                  .map((b) => b.branchName)
                  .join(', ')}`;
                hasError = true;
              }
            }

            if (cleanRowObj.categoryName && !errors.categoryName) {
              const categoryId = getCategoryIdByName(
                cleanRowObj.categoryName,
                masterData
              );
              if (!categoryId) {
                errors.categoryName = `Invalid category name "${
                  cleanRowObj.categoryName
                }". Valid categories: ${masterData
                  .map((c) => c.categoryName)
                  .join(', ')}`;
                hasError = true;
              }
            }

            if (cleanRowObj.productName && !errors.productName) {
              const productId = getProductIdByName(
                cleanRowObj.productName,
                masterData
              );
              if (!productId) {
                const validProducts = masterData
                  .flatMap((cat) => cat.productLiteDTOS)
                  .map((prod) => prod.name);
                errors.productName = `Invalid product name "${
                  cleanRowObj.productName
                }". Valid products: ${validProducts.join(', ')}`;
                hasError = true;
              } else if (cleanRowObj.categoryName) {
                // Check if product belongs to the specified category
                const category = masterData.find(
                  (cat) =>
                    cat.categoryName.toLowerCase().trim() ===
                    cleanRowObj.categoryName.toLowerCase().trim()
                );
                if (
                  category &&
                  !category.productLiteDTOS.find(
                    (prod) => prod.id === productId
                  )
                ) {
                  warnings.productName = `Product "${cleanRowObj.productName}" does not belong to category "${cleanRowObj.categoryName}"`;
                }
              }
            }

            if (cleanRowObj.uomName && !errors.uomName) {
              const uomId = getUomIdByName(
                cleanRowObj.uomName,
                cleanRowObj.productName,
                masterData
              );
              if (!uomId) {
                const validUoms = masterData
                  .flatMap((cat) => cat.productLiteDTOS)
                  .flatMap((prod) => prod.uomData)
                  .map((uom) => uom.uomName);
                errors.uomName = `Invalid UOM name "${
                  cleanRowObj.uomName
                }". Valid UOMs: ${validUoms.join(', ')}`;
                hasError = true;
              } else if (cleanRowObj.productName) {
                // Check if UOM belongs to the specified product
                for (const category of masterData) {
                  const product = category.productLiteDTOS.find(
                    (prod) =>
                      prod.name.toLowerCase().trim() ===
                      cleanRowObj.productName.toLowerCase().trim()
                  );
                  if (
                    product &&
                    !product.uomData.find((uom) => uom.id === uomId)
                  ) {
                    warnings.uomName = `UOM "${cleanRowObj.uomName}" does not belong to product "${cleanRowObj.productName}"`;
                    break;
                  }
                }
              }
            }

            // Quantity validation
            if (
              cleanRowObj.packageQty !== undefined &&
              cleanRowObj.packageQty !== null &&
              cleanRowObj.packageQty !== ''
            ) {
              const packageQty = Number(cleanRowObj.packageQty);
              if (isNaN(packageQty) || packageQty <= 0) {
                errors.packageQty =
                  VALIDATION_MESSAGES.PACKAGE_QUANTITY_POSITIVE;
                hasError = true;
              }
            }

            if (
              cleanRowObj.totalItemQty !== undefined &&
              cleanRowObj.totalItemQty !== null &&
              cleanRowObj.totalItemQty !== ''
            ) {
              const totalItemQty = Number(cleanRowObj.totalItemQty);
              if (isNaN(totalItemQty) || totalItemQty <= 0) {
                errors.totalItemQty =
                  VALIDATION_MESSAGES.TOTAL_ITEM_QUANTITY_POSITIVE;
                hasError = true;
              }
            }

            // Date validation - only validate if both dates are provided
            if (
              cleanRowObj.deliveryDateFrom &&
              cleanRowObj.deliveryDateTo &&
              cleanRowObj.deliveryDateFrom.trim() !== '' &&
              cleanRowObj.deliveryDateTo.trim() !== ''
            ) {
              const fromDate = new Date(cleanRowObj.deliveryDateFrom);
              const toDate = new Date(cleanRowObj.deliveryDateTo);

              if (isNaN(fromDate.getTime())) {
                errors.deliveryDateFrom =
                  VALIDATION_MESSAGES.INVALID_DATE_FORMAT;
                hasError = true;
              }

              if (isNaN(toDate.getTime())) {
                errors.deliveryDateTo = VALIDATION_MESSAGES.INVALID_DATE_FORMAT;
                hasError = true;
              }

              if (
                !isNaN(fromDate.getTime()) &&
                !isNaN(toDate.getTime()) &&
                fromDate > toDate
              ) {
                errors.deliveryDateTo = 'End date must be after start date';
                hasError = true;
              }
            }

            // Push only rows that actually have errors; update global flag accordingly
            if (Object.keys(errors).length > 0) {
              failedRows.push({
                rowNumber: rowIndex + 2,
                data: rowObj,
                errors,
                warnings,
              });
              hasError = true;
            }

            // Return row with errors and warnings in the correct positions
            // The row should have: [data fields..., errors object, warnings object]
            // Create a new array with the correct data fields first, then errors and warnings
            const resultRow = [];

            // Add data fields in the correct order based on the original row
            headers.forEach((header, idx) => {
              // Use the original row value at the correct index
              resultRow.push(row[idx] || '');
            });

            // Add errors and warnings at the end
            resultRow.push(errors);
            resultRow.push(warnings);

            return resultRow;
          })
        );

        const previewWithErrors = [headers, ...validatedRows];
        const hasMetaErrors = Object.keys(metaValidationErrors).length > 0;

        if (failedRows.length > 0) {
          console.error('Validation failed for rows:', failedRows);
        }

        setPreviewData(sortErpPreviewErrorsFirst(previewWithErrors));
        // Keep tableData in sync with what we validate / show (drop zero-quantity rows)
        setTableData([headers, ...effectiveRows]);
        setUploading(false);

        if (hasError || hasMetaErrors) {
          setUploadStatus('error');
          const rowIssueMessage =
            failedRows.length > 0
              ? `${failedRows.length} data row(s) have issues.`
              : 'No data rows have issues.';
          const reviewMessage =
            failedRows.length > 0
              ? hasMetaErrors
                ? 'Please review metadata and row details.'
                : 'Please review row details.'
              : 'Please review metadata.';
          setUploadMessage(
            `Validation errors found. ${rowIssueMessage} ${reviewMessage}`
          );
        } else {
          setUploadStatus('success');
          setUploadMessage(
            `Bulk upload successful! ${effectiveRows.length} data row(s) found and validated. All fields are correct.`
          );
        }
      } catch (err) {
        console.error('Unexpected file upload error:', err);
        setUploading(false);
        setUploadStatus('error');
        setUploadMessage(
          'Bulk upload failed. Please check your file and required fields.'
        );
        setPreviewData(null);
        setTableData(null);
      }
    };

    if (file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  };

  const getBranchIdByNameERP = (erpBranchName, branchData) => {
    if (!erpBranchName || !branchData?.length) return null;

    const normalizedERP = erpBranchName.toLowerCase();

    const match = branchData.find(
      (b) =>
        b?.branchName &&
        normalizedERP.includes(String(b.branchName).toLowerCase())
    );

    return match?.id || null;
  };

  const handleFileUploadERP = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setUploading(true);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);
    setErpMetaErrors({});

    try {
      const allRows = [];
      let erpMeta = null;

      /* ================================
       FILE READER HELPER
    ================================ */
      const readFileAsync = (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = (e) => resolve(e.target.result);
          reader.onerror = reject;

          if (file.name.endsWith('.csv')) {
            reader.readAsText(file);
          } else {
            reader.readAsArrayBuffer(file);
          }
        });

      /* ================================
       LOOP FILES
    ================================ */
      for (const file of files) {
        const data = await readFileAsync(file);
        let rows = [];

        /* -------- READ FILE -------- */
        if (file.name.endsWith('.csv')) {
          const text = data;
          rows = text.split('\n').map((r) => r.split(',').map((c) => c.trim()));
        } else {
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        }

        if (!rows.length) continue;

        /* ================================
         STEP 1: ERP META (FIRST FILE ONLY)
      ================================ */
        const getMetaValue = (label) => {
          const row = rows.find((r) => r?.[0]?.toString().trim() === label);
          return row ? row[1] : undefined;
        };

        const formatDate = (date) => {
          const yyyy = date.getFullYear();
          const mm = String(date.getMonth() + 1).padStart(2, '0');
          const dd = String(date.getDate()).padStart(2, '0');
          return `${yyyy}-${mm}-${dd}`;
        };

        const today = formatDate(new Date());

        const getSafeValue = (value) => {
          if (value === undefined || value === null) return '';
          return value.toString().trim();
        };

        const currentMeta = {
          orderDate: getSafeValue(getMetaValue('Request Date')) || today,
          deliveryDate: '',
          restaurantName:
            getSafeValue(getMetaValue('Restaurant Name')) || 'PRODUCTION',
          departmentName:
            getSafeValue(getMetaValue('Department Name')) || 'PRODUCTION',
          shiftName: getSafeValue(getMetaValue('Shift Name')),
        };

        if (!erpMeta) {
          erpMeta = currentMeta;
        } else {
          // Optional strict validation (uncomment if needed)
          /*
        if (erpMeta.orderDate !== currentMeta.orderDate) {
          throw new Error('All files must have same Request Date');
        }
        */
        }

        /* ================================
         STEP 2: FIND MATRIX HEADER
      ================================ */
        const matrixHeaderRowIndex = rows.findIndex(
          (r) => r?.[0]?.toString().toUpperCase() === 'PRODUCTS'
        );

        if (matrixHeaderRowIndex === -1) continue;

        const matrixHeaderRow = rows[matrixHeaderRowIndex];

        const ignoredColumns = ['PROGRESS QTY', 'TRANSFER QTY', 'TOTAL'];

        const branchColumns = matrixHeaderRow
          .map((name, index) => ({
            name: name?.toString().trim(),
            index,
          }))
          .filter((col) => {
            if (!col.name) return false;
            if (col.index === 0) return false;
            return !ignoredColumns.includes(col.name.toUpperCase());
          });

        const productRows = rows.slice(matrixHeaderRowIndex + 1);

        /* ================================
         STEP 3: EXPLODE MATRIX
      ================================ */
        productRows.forEach((row) => {
          const productName = row[0];
          if (!productName) return;

          branchColumns.forEach(({ name: branchName, index }) => {
            const quantity = Number(row[index]);

            if (!branchName || isNaN(quantity) || quantity <= 0) return;

            allRows.push({
              branchName,
              productName,
              totalItemQty: quantity,
              ...erpMeta,
            });
          });
        });
      }

      if (!allRows.length) {
        throw new Error('No valid order rows found in uploaded files');
      }

      /* ================================
       STEP 4: MERGE DUPLICATES
    ================================ */
      const mergedMap = {};

      allRows.forEach((row) => {
        const key = `${row.branchName}__${row.productName}`;

        if (!mergedMap[key]) {
          mergedMap[key] = { ...row };
        } else {
          mergedMap[key].totalItemQty += row.totalItemQty;
        }
      });

      const explodedRows = Object.values(mergedMap);

      explodedRows.sort((a, b) => a.branchName.localeCompare(b.branchName));

      const uniqueBranches = new Set(explodedRows.map((r) => r.branchName));
      const branchCount = uniqueBranches.size;

      /* ================================
       STEP 5: PREPARE TABLE
    ================================ */
      const headers = [
        'branchName',
        'productName',
        'totalItemQty',
        'orderDate',
        'deliveryDate',
        'restaurantName',
        'departmentName',
        'shiftName',
      ];

      const effectiveRows = explodedRows.map((r) =>
        headers.map((h) => r[h] ?? '')
      );

      if (erpMeta) {
        setErpMeta(erpMeta);
      }

      const metaValidationErrors = {};
      if (!erpMeta.orderDate) {
        metaValidationErrors.orderDate = 'Request date is required';
      }
      if (!erpMeta.deliveryDate) {
        metaValidationErrors.deliveryDate = 'Delivery date is required';
      }
      // restaurantName (Branch Name UI) hidden — defaulted from ERP file as PRODUCTION
      if (!erpMeta.departmentName) {
        metaValidationErrors.departmentName = 'Department name is required';
      }
      if (!erpMeta.shiftName) {
        metaValidationErrors.shiftName = 'Shift name is required';
      } else {
        const normalizedShift = erpMeta.shiftName
          .toString()
          .trim()
          .toUpperCase();
        if (!['MORNING', 'EVENING'].includes(normalizedShift)) {
          metaValidationErrors.shiftName =
            'Shift name must be MORNING or EVENING';
        }
      }

      /* ================================
       STEP 6: CHUNKED VALIDATION (OPTIMIZED)
       Process rows in batches of 50, yielding to main thread between batches
       to keep UI responsive during large file uploads.
    ================================ */
      let hasError = false;
      const failedRows = [];

      // ✅ Build lookup maps once for O(1) validation instead of .find() per row
      const branchNameMap = new Map();
      (branchData || []).forEach((b) => {
        branchNameMap.set(b.branchName.toLowerCase(), b.id);
      });
      const productNameMap = new Map();
      (masterData || []).forEach((cat) => {
        cat.productLiteDTOS.forEach((prod) => {
          productNameMap.set(prod.name.toLowerCase().trim(), prod.id);
        });
      });

      // ✅ Chunked validation helper
      const CHUNK_SIZE = 50;
      const validateChunk = (rows, startIndex) => {
        return rows.map((row, localIndex) => {
          const rowIndex = startIndex + localIndex;
          const rowObj = {};
          headers.forEach((h, i) => (rowObj[h] = row[i]));

          const cleanRowObj = {};
          Object.keys(rowObj).forEach((k) => {
            cleanRowObj[k] =
              rowObj[k] === '' || rowObj[k] == null ? undefined : rowObj[k];
          });

          const errors = {};
          const warnings = {};

          /* Synchronous Yup validation (faster for ERP schema) */
          try {
            erpExcelValidationSchema.validateSync(cleanRowObj, {
              abortEarly: false,
            });
          } catch (err) {
            err.inner?.forEach((e) => {
              if (ERP_META_FIELDS.includes(e.path)) {
                const metaValue = erpMeta[e.path];
                const hasMetaValue =
                  metaValue && metaValue.toString().trim() !== '';
                if (!hasMetaValue && !metaValidationErrors[e.path]) {
                  metaValidationErrors[e.path] = e.message;
                }
              } else {
                errors[e.path] = e.message;
              }
            });
          }

          /* Branch validation using lookup map */
          if (cleanRowObj.branchName) {
            const normalizedERP = cleanRowObj.branchName.toLowerCase();
            let found = false;
            for (const [name] of branchNameMap) {
              if (normalizedERP.includes(name)) {
                found = true;
                break;
              }
            }
            if (!found) {
              errors.branchName = `Invalid branch "${cleanRowObj.branchName}"`;
              hasError = true;
            }
          }

          /* Product validation using lookup map */
          if (cleanRowObj.productName) {
            const key = cleanRowObj.productName.toLowerCase().trim();
            if (!productNameMap.has(key)) {
              errors.productName = `Invalid product "${cleanRowObj.productName}"`;
              hasError = true;
            }
          }

          if (Object.keys(errors).length) {
            failedRows.push({
              rowNumber: rowIndex + 2,
              data: rowObj,
              errors,
              warnings,
            });
          }

          return [...row, errors, warnings];
        });
      };

      // ✅ Process in chunks, yielding to main thread between batches
      const validatedRows = [];
      const yieldToMainThread = () =>
        new Promise((resolve) => setTimeout(resolve, 0));

      for (let i = 0; i < effectiveRows.length; i += CHUNK_SIZE) {
        const chunk = effectiveRows.slice(i, i + CHUNK_SIZE);
        const validated = validateChunk(chunk, i);
        validatedRows.push(...validated);

        // Yield to main thread every chunk to keep UI responsive
        if (i + CHUNK_SIZE < effectiveRows.length) {
          await yieldToMainThread();
        }
      }

      /* ================================
       STEP 7: PREVIEW & STATUS
    ================================ */
      applyPreviewData([headers, ...validatedRows]);
      setTableData([headers, ...effectiveRows]);
      const hasMetaErrors = Object.keys(metaValidationErrors).length > 0;
      if (hasMetaErrors) {
        setErpMetaErrors(metaValidationErrors);
      }

      const lineItemCount = explodedRows.length;
      const importSummaryText = `${branchCount} branch${
        branchCount !== 1 ? 'es' : ''
      }, ${branchCount} order${branchCount !== 1 ? 's' : ''}, ${lineItemCount} product line${
        lineItemCount !== 1 ? 's' : ''
      }`;

      if (hasError || hasMetaErrors) {
        setUploadStatus('error');
        const rowIssueMessage =
          failedRows.length > 0
            ? `${failedRows.length} row(s) have issues.`
            : 'No data rows have issues.';
        const reviewMessage =
          failedRows.length > 0
            ? hasMetaErrors
              ? 'Please review metadata and row details.'
              : 'Please review row details.'
            : hasMetaErrors
              ? 'Please select a delivery date and review metadata.'
              : 'Please review metadata.';
        setUploadMessage(
          `Imported ${importSummaryText}. Validation errors found. ${rowIssueMessage} ${reviewMessage}`
        );
      } else {
        setUploadStatus('success');
        setUploadMessage(
          `Imported ${importSummaryText} from ${files.length} file${
            files.length !== 1 ? 's' : ''
          }. All rows are valid.`
        );
      }
    } catch (err) {
      console.error(err);
      setUploadStatus('error');
      setUploadMessage(err.message || 'ERP multi-file upload failed.');
      setPreviewData(null);
      setTableData(null);
    } finally {
      setUploading(false);
    }
  };

  // Edit row
  const handleEditRow = (rowIdx) => {
    setEditRowIdx(rowIdx);
    setEditRowData([
      ...previewData[rowIdx + 1].slice(0, previewData[0].length),
    ]);
  };

  // Save edited row
  const handleSaveRow = async (rowIdx) => {
    const headers = previewData[0];
    const rowObj = {};
    headers.forEach((header, idx) => {
      rowObj[header] = editRowData[idx];
    });

    // Check if row has any data (not all empty)
    const hasData = Object.values(rowObj).some(
      (value) => value && value.toString().trim() !== ''
    );

    const errors = {};
    const warnings = {};

    if (hasData) {
      // Clean the data before validation - convert empty strings to undefined
      const cleanRowObj = {};
      Object.keys(rowObj).forEach((key) => {
        const value = rowObj[key];
        if (value === '' || value === null || value === undefined) {
          cleanRowObj[key] = undefined;
        } else {
          cleanRowObj[key] = value;
        }
      });

      // Basic validation
      try {
        await excelValidationSchema.validate(cleanRowObj, {
          abortEarly: false,
        });
      } catch (err) {
        if (err.inner) {
          err.inner.forEach((e) => {
            errors[e.path] = e.message;
          });
        }
      }

      // Required: delivery date and delivery time
      {
        const getHeaderVal = (name) => {
          const idx = headers.findIndex(
            (h) => h.toLowerCase() === name.toLowerCase()
          );
          // Use currently edited row values during Save Row
          return idx !== -1 ? editRowData[idx] : undefined;
        };
        const deliveryDateHeaderPresent = headers.some(
          (h) => h.toLowerCase() === 'deliverydate'
        );
        const deliveryDateValue =
          getHeaderVal('deliveryDate') ?? getHeaderVal('deliveryDateFrom');
        const deliveryTimeValue = getHeaderVal('deliveryTime');
        const orderDateValue = getHeaderVal('orderDate');
        if (!deliveryDateValue) {
          const keyName = deliveryDateHeaderPresent
            ? 'deliveryDate'
            : 'deliveryDateFrom';
          errors[keyName] = 'Delivery date is required';
        }
        if (!deliveryTimeValue) {
          errors.deliveryTime = 'Delivery time is required';
        }
        // Cross-field
        if (orderDateValue && deliveryDateValue) {
          const o = new Date(orderDateValue);
          const d = new Date(deliveryDateValue);
          if (!Number.isNaN(o.getTime()) && !Number.isNaN(d.getTime())) {
            const oDay = new Date(o.getFullYear(), o.getMonth(), o.getDate());
            const dDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
            if (oDay > dDay) {
              errors.orderDate =
                'Order date cannot be later than delivery date';
            } else if (oDay.getTime() === dDay.getTime()) {
              const parseHhMm = (v) => {
                if (!v || typeof v !== 'string') return { h: 0, m: 0 };
                const [h, m] = v.split(':');
                return {
                  h: parseInt(h || '0', 10) || 0,
                  m: parseInt(m || '0', 10) || 0,
                };
              };
              const orderTimeValue = getHeaderVal('orderTime');
              const ot = parseHhMm(orderTimeValue);
              const dt = parseHhMm(deliveryTimeValue);
              const orderLater = ot.h > dt.h || (ot.h === dt.h && ot.m > dt.m);
              if (orderLater) {
                errors.orderTime =
                  'Order time cannot be later than delivery time on the same day';
              }
            }
          }
        }
      }

      // Enhanced name-to-ID validation
      if (cleanRowObj.branchName && !errors.branchName) {
        const branchId = getBranchIdByName(cleanRowObj.branchName, branchData);
        if (!branchId) {
          const currentBranchData = branchData || [];
          errors.branchName = `Invalid branch name "${
            cleanRowObj.branchName
          }". Valid branches: ${currentBranchData
            .map((b) => b.branchName)
            .join(', ')}`;
        }
      }

      if (cleanRowObj.categoryName && !errors.categoryName) {
        const categoryId = getCategoryIdByName(
          cleanRowObj.categoryName,
          masterData
        );
        if (!categoryId) {
          errors.categoryName = `Invalid category name "${
            cleanRowObj.categoryName
          }". Valid categories: ${masterData
            .map((c) => c.categoryName)
            .join(', ')}`;
        }
      }

      if (cleanRowObj.productName && !errors.productName) {
        const productId = getProductIdByName(
          cleanRowObj.productName,
          masterData
        );
        if (!productId) {
          const validProducts = masterData
            .flatMap((cat) => cat.productLiteDTOS)
            .map((prod) => prod.name);
          errors.productName = `Invalid product name "${
            cleanRowObj.productName
          }". Valid products: ${validProducts.join(', ')}`;
        } else if (cleanRowObj.categoryName) {
          // Check if product belongs to the specified category
          const category = masterData.find(
            (cat) =>
              cat.categoryName.toLowerCase().trim() ===
              cleanRowObj.categoryName.toLowerCase().trim()
          );
          if (
            category &&
            !category.productLiteDTOS.find((prod) => prod.id === productId)
          ) {
            warnings.productName = `Product "${cleanRowObj.productName}" does not belong to category "${cleanRowObj.categoryName}"`;
          }
        }
      }

      if (cleanRowObj.uomName && !errors.uomName) {
        const uomId = getUomIdByName(
          cleanRowObj.uomName,
          cleanRowObj.productName,
          masterData
        );
        if (!uomId) {
          const validUoms = masterData
            .flatMap((cat) => cat.productLiteDTOS)
            .flatMap((prod) => prod.uomData)
            .map((uom) => uom.uomName);
          errors.uomName = `Invalid UOM name "${
            cleanRowObj.uomName
          }". Valid UOMs: ${validUoms.join(', ')}`;
        } else if (cleanRowObj.productName) {
          // Check if UOM belongs to the specified product
          for (const category of masterData) {
            const product = category.productLiteDTOS.find(
              (prod) =>
                prod.name.toLowerCase().trim() ===
                cleanRowObj.productName.toLowerCase().trim()
            );
            if (product && !product.uomData.find((uom) => uom.id === uomId)) {
              warnings.uomName = `UOM "${cleanRowObj.uomName}" does not belong to product "${cleanRowObj.productName}"`;
              break;
            }
          }
        }
      }

      // Quantity validation
      if (
        cleanRowObj.packageQty !== undefined &&
        cleanRowObj.packageQty !== null &&
        cleanRowObj.packageQty !== ''
      ) {
        const packageQty = Number(cleanRowObj.packageQty);
        if (isNaN(packageQty) || packageQty <= 0) {
          errors.packageQty = VALIDATION_MESSAGES.PACKAGE_QUANTITY_POSITIVE;
        }
      }

      if (
        cleanRowObj.totalItemQty !== undefined &&
        cleanRowObj.totalItemQty !== null &&
        cleanRowObj.totalItemQty !== ''
      ) {
        const totalItemQty = Number(cleanRowObj.totalItemQty);
        if (isNaN(totalItemQty) || totalItemQty <= 0) {
          errors.totalItemQty =
            VALIDATION_MESSAGES.TOTAL_ITEM_QUANTITY_POSITIVE;
        }
      }

      // Date validation - only validate if both dates are provided
      if (
        cleanRowObj.deliveryDateFrom &&
        cleanRowObj.deliveryDateTo &&
        cleanRowObj.deliveryDateFrom.trim() !== '' &&
        cleanRowObj.deliveryDateTo.trim() !== ''
      ) {
        const fromDate = new Date(cleanRowObj.deliveryDateFrom);
        const toDate = new Date(cleanRowObj.deliveryDateTo);

        if (isNaN(fromDate.getTime())) {
          errors.deliveryDateFrom = VALIDATION_MESSAGES.INVALID_DATE_FORMAT;
        }

        if (isNaN(toDate.getTime())) {
          errors.deliveryDateTo = VALIDATION_MESSAGES.INVALID_DATE_FORMAT;
        }

        if (
          !isNaN(fromDate.getTime()) &&
          !isNaN(toDate.getTime()) &&
          fromDate > toDate
        ) {
          errors.deliveryDateTo = 'End date must be after start date';
        }
      }
    }

    // Update previewData with new errors and warnings for this row
    const updatedPreviewData = previewData.map((row, idx) => {
      if (idx === rowIdx + 1) {
        // Ensure we only include the data fields, not the error objects
        return [...editRowData, errors, warnings];
      }
      return row;
    });

    applyPreviewData(updatedPreviewData);
    // Update tableData to reflect the edited row
    const updatedTableData = tableData.map((row, idx) => {
      if (idx === rowIdx + 1) {
        return editRowData;
      }
      return row;
    });
    setTableData(updatedTableData);

    // Recalculate failed rows after save
    const newFailedRows = updatedPreviewData
      .slice(1)
      .reduce((acc, row, index) => {
        const rowErrors = row[row.length - 2]; // errors are at second-to-last position
        if (rowErrors && Object.keys(rowErrors).length > 0) {
          acc.push(index + 2); // Excel row number (adjusted for filtered data)
        }
        return acc;
      }, []);

    if (newFailedRows.length > 0) {
      setUploadStatus('error');
      setUploadMessage(
        `Some rows have validation errors. Please review. (Rows: ${newFailedRows.join(
          ', '
        )})`
      );
    } else {
      setUploadStatus('success');
      setUploadMessage('Bulk upload successful! All fields are correct.');
    }

    setEditRowIdx(null);
    setEditRowData([]);
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditRowIdx(null);
    setEditRowData([]);
  };

  // Delete row — optimized: skip full re-validation, just recompute status
  const handleDeleteRow = (rowIdx) => {
    const updatedPreviewData = previewData.filter(
      (_, idx) => idx !== rowIdx + 1
    );
    applyPreviewData(updatedPreviewData);

    // Update tableData to remove the corresponding row
    const updatedTableData = tableData.filter((_, idx) => idx !== rowIdx + 1);
    setTableData(updatedTableData);

    // ✅ Recompute status from existing error data instead of re-validating all rows
    if (!updatedPreviewData || updatedPreviewData.length < 2) {
      setUploadStatus('success');
      setUploadMessage('All data is valid.');
      return;
    }

    const failedRowNumbers = updatedPreviewData
      .slice(1)
      .reduce((acc, row, index) => {
        const rowErrors = row[row.length - 2];
        if (
          rowErrors &&
          typeof rowErrors === 'object' &&
          Object.keys(rowErrors).length > 0
        ) {
          acc.push(index + 2);
        }
        return acc;
      }, []);

    if (failedRowNumbers.length > 0) {
      setUploadStatus('error');
      setUploadMessage(
        `Validation errors found in ${failedRowNumbers.length} data row(s). Please review the highlighted errors below.`
      );
    } else {
      setUploadStatus('success');
      setUploadMessage(
        `Bulk upload successful! ${
          updatedPreviewData.length - 1
        } data row(s) found and validated. All fields are correct.`
      );
    }
  };

  // Function to revalidate remaining data after row deletion
  const revalidateRemainingData = async (dataToValidate) => {
    if (!dataToValidate || dataToValidate.length < 2) {
      // No data to validate, set success status
      setUploadStatus('success');
      setUploadMessage('All data is valid.');
      return;
    }

    const headers = dataToValidate[0];
    const dataRows = dataToValidate.slice(1);

    let hasError = false;
    const failedRows = [];

    // Validate each remaining row
    const validatedRows = await Promise.all(
      dataRows.map(async (row, rowIndex) => {
        const rowObj = {};
        Object.keys(excelValidationSchema.fields).forEach((key) => {
          const idx = headers.findIndex(
            (h) => h.toLowerCase() === key.toLowerCase()
          );
          rowObj[key] = idx !== -1 ? row[idx] : '';
        });

        const errors = {};
        const warnings = {};

        // Clean the data before validation
        const cleanRowObj = {};
        Object.keys(rowObj).forEach((key) => {
          const value = rowObj[key];
          if (value === '' || value === null || value === undefined) {
            cleanRowObj[key] = undefined;
          } else {
            cleanRowObj[key] = value;
          }
        });

        // Basic validation
        try {
          await excelValidationSchema.validate(cleanRowObj, {
            abortEarly: false,
          });
        } catch (err) {
          hasError = true;
          if (err.inner) {
            err.inner.forEach((e) => {
              errors[e.path] = e.message;
            });
          }
        }

        // Required: delivery date and delivery time
        {
          const getHeaderVal = (name) => {
            const idx = headers.findIndex(
              (h) => h.toLowerCase() === name.toLowerCase()
            );
            return idx !== -1 ? row[idx] : undefined;
          };
          const deliveryDateHeaderPresent = headers.some(
            (h) => h.toLowerCase() === 'deliverydate'
          );
          const deliveryDateValue =
            getHeaderVal('deliveryDate') ?? getHeaderVal('deliveryDateFrom');
          const deliveryTimeValue = getHeaderVal('deliveryTime');
          const orderDateValue = getHeaderVal('orderDate');
          if (!deliveryDateValue) {
            const keyName = deliveryDateHeaderPresent
              ? 'deliveryDate'
              : 'deliveryDateFrom';
            errors[keyName] = 'Delivery date is required';
            hasError = true;
          }
          if (!deliveryTimeValue) {
            errors.deliveryTime = 'Delivery time is required';
            hasError = true;
          }
          // Cross-field
          if (orderDateValue && deliveryDateValue) {
            const o = new Date(orderDateValue);
            const d = new Date(deliveryDateValue);
            if (!Number.isNaN(o.getTime()) && !Number.isNaN(d.getTime())) {
              const oDay = new Date(o.getFullYear(), o.getMonth(), o.getDate());
              const dDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
              if (oDay > dDay) {
                errors.orderDate =
                  'Order date cannot be later than delivery date';
                hasError = true;
              } else if (oDay.getTime() === dDay.getTime()) {
                const parseHhMm = (v) => {
                  if (!v || typeof v !== 'string') return { h: 0, m: 0 };
                  const [h, m] = v.split(':');
                  return {
                    h: parseInt(h || '0', 10) || 0,
                    m: parseInt(m || '0', 10) || 0,
                  };
                };
                const ot = parseHhMm(getHeaderVal('orderTime'));
                const dt = parseHhMm(deliveryTimeValue);
                const orderLater =
                  ot.h > dt.h || (ot.h === dt.h && ot.m > dt.m);
                if (orderLater) {
                  errors.orderTime =
                    'Order time cannot be later than delivery time on the same day';
                  hasError = true;
                }
              }
            }
          }
        }

        // Enhanced name-to-ID validation
        if (cleanRowObj.branchName && !errors.branchName) {
          const branchId = getBranchIdByName(
            cleanRowObj.branchName,
            branchData
          );
          if (!branchId) {
            const currentBranchData = branchData || [];
            errors.branchName = `Invalid branch name "${
              cleanRowObj.branchName
            }". Valid branches: ${currentBranchData
              .map((b) => b.branchName)
              .join(', ')}`;
            hasError = true;
          }
        }

        if (cleanRowObj.categoryName && !errors.categoryName) {
          const categoryId = getCategoryIdByName(
            cleanRowObj.categoryName,
            masterData
          );
          if (!categoryId) {
            errors.categoryName = `Invalid category name "${
              cleanRowObj.categoryName
            }". Valid categories: ${masterData
              .map((c) => c.categoryName)
              .join(', ')}`;
            hasError = true;
          }
        }

        if (cleanRowObj.productName && !errors.productName) {
          const productId = getProductIdByName(
            cleanRowObj.productName,
            masterData
          );
          if (!productId) {
            const validProducts = masterData
              .flatMap((cat) => cat.productLiteDTOS)
              .map((prod) => prod.name);
            errors.productName = `Invalid product name "${
              cleanRowObj.productName
            }". Valid products: ${validProducts.join(', ')}`;
            hasError = true;
          } else if (cleanRowObj.categoryName) {
            const category = masterData.find(
              (cat) =>
                cat.categoryName.toLowerCase().trim() ===
                cleanRowObj.categoryName.toLowerCase().trim()
            );
            if (
              category &&
              !category.productLiteDTOS.find((prod) => prod.id === productId)
            ) {
              warnings.productName = `Product "${cleanRowObj.productName}" does not belong to category "${cleanRowObj.categoryName}"`;
            }
          }
        }

        if (cleanRowObj.uomName && !errors.uomName) {
          const uomId = getUomIdByName(
            cleanRowObj.uomName,
            cleanRowObj.productName,
            masterData
          );
          if (!uomId) {
            const validUoms = masterData
              .flatMap((cat) => cat.productLiteDTOS)
              .flatMap((prod) => prod.uomData)
              .map((uom) => uom.uomName);
            errors.uomName = `Invalid UOM name "${
              cleanRowObj.uomName
            }". Valid UOMs: ${validUoms.join(', ')}`;
            hasError = true;
          } else if (cleanRowObj.productName) {
            for (const category of masterData) {
              const product = category.productLiteDTOS.find(
                (prod) =>
                  prod.name.toLowerCase().trim() ===
                  cleanRowObj.productName.toLowerCase().trim()
              );
              if (product && !product.uomData.find((uom) => uom.id === uomId)) {
                warnings.uomName = `UOM "${cleanRowObj.uomName}" does not belong to product "${cleanRowObj.productName}"`;
                break;
              }
            }
          }
        }

        // Quantity validation
        if (
          cleanRowObj.packageQty !== undefined &&
          cleanRowObj.packageQty !== null &&
          cleanRowObj.packageQty !== ''
        ) {
          const packageQty = Number(cleanRowObj.packageQty);
          if (isNaN(packageQty) || packageQty <= 0) {
            errors.packageQty = VALIDATION_MESSAGES.PACKAGE_QUANTITY_POSITIVE;
            hasError = true;
          }
        }

        if (
          cleanRowObj.totalItemQty !== undefined &&
          cleanRowObj.totalItemQty !== null &&
          cleanRowObj.totalItemQty !== ''
        ) {
          const totalItemQty = Number(cleanRowObj.totalItemQty);
          if (isNaN(totalItemQty) || totalItemQty <= 0) {
            errors.totalItemQty =
              VALIDATION_MESSAGES.TOTAL_ITEM_QUANTITY_POSITIVE;
            hasError = true;
          }
        }

        // Date validation
        if (
          cleanRowObj.deliveryDateFrom &&
          cleanRowObj.deliveryDateFrom.trim() !== ''
        ) {
          const fromDate = new Date(cleanRowObj.deliveryDateFrom);
          if (isNaN(fromDate.getTime())) {
            errors.deliveryDateFrom = VALIDATION_MESSAGES.INVALID_DATE_FORMAT;
            hasError = true;
          }
        }

        // Track failed rows
        if (Object.keys(errors).length > 0) {
          failedRows.push({
            rowNumber: rowIndex + 2,
            data: rowObj,
            errors,
            warnings,
          });
        }

        // Return row with errors and warnings
        const resultRow = [];
        headers.forEach((header, idx) => {
          resultRow.push(row[idx] || '');
        });
        resultRow.push(errors);
        resultRow.push(warnings);

        return resultRow;
      })
    );

    // Update preview data with new validation results
    const newPreviewData = [headers, ...validatedRows];
    applyPreviewData(newPreviewData);

    // Update status based on validation results
    if (hasError) {
      setUploadStatus('error');
      setUploadMessage(
        `Validation errors found in ${failedRows.length} data row(s). Please review the highlighted errors below.`
      );
    } else {
      setUploadStatus('success');
      setUploadMessage(
        `Bulk upload successful! ${dataRows.length} data row(s) found and validated. All fields are correct.`
      );
    }
  };

  const handleSaveRowERP = async (rowIdx) => {
    const headers = previewData[0];
    const rowObj = {};

    headers.forEach((header, idx) => {
      rowObj[header] = editRowData[idx];
    });

    const hasData = Object.values(rowObj).some(
      (v) => v && v.toString().trim() !== ''
    );

    let errors = {};
    let warnings = {};

    if (hasData) {
      // Clean data
      const cleanRowObj = {};
      Object.keys(rowObj).forEach((key) => {
        const val = rowObj[key];
        cleanRowObj[key] =
          val === '' || val === null || val === undefined ? undefined : val;
      });

      /** ---------------- ERP REQUIRED FIELDS ---------------- */
      if (!cleanRowObj.branchName) {
        errors.branchName = 'Branch name is required';
      }

      if (!cleanRowObj.productName) {
        errors.productName = 'Product name is required';
      }

      if (!cleanRowObj.totalItemQty || Number(cleanRowObj.totalItemQty) <= 0) {
        errors.totalItemQty = 'Quantity must be greater than 0';
      }

      if (!cleanRowObj.orderDate) {
        errors.orderDate = 'Request date is required';
      }

      if (!cleanRowObj.deliveryDate) {
        errors.deliveryDate = 'Delivery date is required';
      }

      if (!cleanRowObj.shiftName) {
        errors.shiftName = 'Shift name is required';
      }

      /** ---------------- DATE VALIDATION ---------------- */
      if (cleanRowObj.orderDate && cleanRowObj.deliveryDate) {
        const o = new Date(cleanRowObj.orderDate);
        const d = new Date(cleanRowObj.deliveryDate);

        if (isNaN(o.getTime())) {
          errors.orderDate = 'Invalid request date format';
        }
        if (isNaN(d.getTime())) {
          errors.deliveryDate = 'Invalid production date format';
        }
        if (!errors.orderDate && !errors.deliveryDate && o > d) {
          errors.orderDate =
            'Request date cannot be later than production date';
        }
      }

      /** ---------------- BRANCH (FUZZY MATCH) ---------------- */
      if (cleanRowObj.branchName && !errors.branchName) {
        const branchId = getBranchIdByNameERP(
          cleanRowObj.branchName,
          branchData
        );

        if (!branchId) {
          errors.branchName = `Invalid branch "${cleanRowObj.branchName}"`;
        }
      }

      /** ---------------- PRODUCT VALIDATION ---------------- */
      if (cleanRowObj.productName && !errors.productName) {
        const productId = getProductIdByName(
          cleanRowObj.productName,
          masterData
        );

        if (!productId) {
          const validProducts = masterData
            .flatMap((c) => c.productLiteDTOS)
            .map((p) => p.name);

          errors.productName = `Invalid product "${
            cleanRowObj.productName
          }". Valid: ${validProducts.join(', ')}`;
        }
      }
      const validation = await validateRowERP(rowObj, headers);
      errors = validation.errors;
      warnings = validation.warnings;
    }

    /** ---------------- UPDATE PREVIEW ---------------- */
    const updatedPreviewData = previewData.map((row, idx) => {
      if (idx === rowIdx + 1) {
        return [...editRowData, errors, warnings];
      }
      return row;
    });

    applyPreviewData(updatedPreviewData);

    const updatedTableData = tableData.map((row, idx) =>
      idx === rowIdx + 1 ? editRowData : row
    );
    setTableData(updatedTableData);

    refreshUploadStatus(updatedPreviewData, erpMetaErrors);

    setEditRowIdx(null);
    setEditRowData([]);
  };

  const validateRowERP = async (rowObj, headers) => {
    const errors = {};
    const warnings = {};

    const cleanRowObj = {};
    Object.keys(rowObj).forEach((k) => {
      cleanRowObj[k] =
        rowObj[k] === '' || rowObj[k] == null ? undefined : rowObj[k];
    });

    /* Yup validation */
    try {
      await erpExcelValidationSchema.validate(cleanRowObj, {
        abortEarly: false,
      });
    } catch (err) {
      err.inner?.forEach((e) => {
        // If it's a meta field, only add row error if we don't have a global value in erpMeta
        if (ERP_META_FIELDS.includes(e.path)) {
          const metaValue = erpMeta[e.path];
          const hasMetaValue = metaValue && metaValue.toString().trim() !== '';
          if (!hasMetaValue) {
            errors[e.path] = e.message;
          }
        } else {
          errors[e.path] = e.message;
        }
      });
    }

    /* Branch */
    if (cleanRowObj.branchName) {
      const branchId = getBranchIdByNameERP(cleanRowObj.branchName, branchData);
      if (!branchId) {
        errors.branchName = `Invalid branch "${cleanRowObj.branchName}"`;
      }
    }

    /* Product */
    if (cleanRowObj.productName) {
      const productId = getProductIdByName(cleanRowObj.productName, masterData);
      if (!productId) {
        errors.productName = `Invalid product "${cleanRowObj.productName}"`;
      }
    }

    return { errors, warnings };
  };

  const revalidateRemainingDataERP = async (dataToValidate) => {
    if (!dataToValidate || dataToValidate.length < 2) {
      refreshUploadStatus(dataToValidate, erpMetaErrors);
      return;
    }

    const headers = dataToValidate[0];
    const rows = dataToValidate.slice(1);

    let hasError = false;
    const failedRows = [];

    const validatedRows = await Promise.all(
      rows.map(async (row, index) => {
        const cleanRow = row.slice(0, headers.length);

        const rowObj = {};
        headers.forEach((h, i) => (rowObj[h] = cleanRow[i]));

        const { errors, warnings } = await validateRowERP(rowObj, headers);

        if (Object.keys(errors).length > 0) {
          hasError = true;
          failedRows.push({
            rowNumber: index + 2,
            data: rowObj,
            errors,
          });
        }

        return [...cleanRow, errors, warnings];
      })
    );

    const newPreviewData = [headers, ...validatedRows];

    applyPreviewData(newPreviewData);

    // ✅ IMPORTANT: update status properly
    if (hasError || Object.keys(erpMetaErrors || {}).length > 0) {
      setUploadStatus('error');
      setUploadMessage(
        `Validation errors found in ${failedRows.length} row(s).`
      );
    } else {
      setUploadStatus('success');
      setUploadMessage('All rows are valid.');
    }
  };

  // Delete row — optimized: skip full re-validation, just recompute status from existing errors
  const handleDeleteRowERP = (rowIdx) => {
    const updatedPreviewData = [
      previewData[0], // keep header
      ...previewData.slice(1).filter((_, idx) => idx !== rowIdx),
    ];

    const updatedTableData = [
      tableData[0],
      ...tableData.slice(1).filter((_, idx) => idx !== rowIdx),
    ];

    applyPreviewData(updatedPreviewData);
    setTableData(updatedTableData);

    // ✅ Instead of re-validating all rows, just recompute status from existing error data
    refreshUploadStatus(updatedPreviewData, erpMetaErrors);
  };
  // Convert local date + time into real UTC ISO (same as processTransportOrderPayload)
  const toLocalUtcIso = (dateStr, timeStr = '00:00') => {
    if (!dateStr) return null;

    const date = new Date(dateStr);
    const [hh, mm] = (timeStr || '00:00').split(':').map(Number);

    // Construct LOCAL datetime (your timezone)
    const localDateTime = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hh,
      mm,
      0,
      0
    );

    return localDateTime.toISOString(); // Converts to real UTC
  };

  // Main send-to-backend handler
  const handleSendToBackend = async () => {
    if (!tableData || tableData.length < 2) return;

    // Set uploading state immediately when function is called
    setUploading(true);

    const headers = tableData[0];

    // Convert table to raw object list
    const rawData = tableData
      .slice(1)
      .map((row) => {
        const obj = {};
        headers.forEach((header, idx) => {
          obj[header] = row[idx];
        });
        return obj;
      })
      .filter((obj) =>
        Object.values(obj).some(
          (value) => value && value.toString().trim() !== ''
        )
      );

    // Merge date & time using a single reliable converter
    const mergedRawData = rawData.map((row) => {
      // Order DateTime
      if (row.orderDate) {
        row.orderDateTime = toLocalUtcIso(
          row.orderDate.toString().trim(),
          row.orderTime?.toString().trim() || '00:00'
        );
      }

      // Delivery DateTime (deliveryDate or deliveryDateFrom)
      const delDate = row.deliveryDate || row.deliveryDateFrom;
      if (delDate) {
        row.deliveryDateFrom = toLocalUtcIso(
          delDate.toString().trim(),
          row.deliveryTime?.toString().trim() || '00:00'
        );
      }

      return row;
    });

    // Validate names before processing
    const nameValidationErrors = [];
    mergedRawData.forEach((row, index) => {
      if (row.branchName && !getBranchIdByName(row.branchName, branchData)) {
        const validBranches = branchData.map((b) => b.branchName).join(', ');
        nameValidationErrors.push(
          `Row ${index + 2}: Invalid branch name "${
            row.branchName
          }". Valid branches: ${validBranches || 'None available'}`
        );
      }

      if (
        row.categoryName &&
        !getCategoryIdByName(row.categoryName, masterData)
      ) {
        nameValidationErrors.push(
          `Row ${index + 2}: Invalid category name "${row.categoryName}"`
        );
      }

      if (row.productName && !getProductIdByName(row.productName, masterData)) {
        nameValidationErrors.push(
          `Row ${index + 2}: Invalid product name "${row.productName}"`
        );
      }

      if (
        row.uomName &&
        !getUomIdByName(row.uomName, row.productName, masterData)
      ) {
        nameValidationErrors.push(
          `Row ${index + 2}: Invalid UOM name "${row.uomName}"`
        );
      }
    });

    if (nameValidationErrors.length > 0) {
      setUploading(false);
      setSnackbar({
        open: true,
        message: `Name validation errors found: ${nameValidationErrors.join(
          '; '
        )}`,
        severity: 'error',
      });
      return;
    }

    // Organize data
    const jsonData = organizeBulkUploadData(
      mergedRawData,
      masterData,
      branchData,
      defaultCustomerId
    );

    // Validate organized data (unchanged)
    const validationErrors = [];
    jsonData.forEach((order, index) => {
      if (!order.customerId || order.customerId <= 0) {
        validationErrors.push(
          `Order ${
            index + 1
          }: Customer ID is required and must be greater than 0`
        );
      }
      if (!order.branchId || order.branchId <= 0) {
        validationErrors.push(
          `Order ${index + 1}: Branch ID is required and must be greater than 0`
        );
      }
      if (!order.earliestDeliveryDate) {
        validationErrors.push(`Order ${index + 1}: Delivery date is required`);
      }
      if (!order.packageCreateDTOS || order.packageCreateDTOS.length === 0) {
        validationErrors.push(
          `Order ${index + 1}: At least one package is required`
        );
      }

      order.packageCreateDTOS.forEach((pkg, pkgIndex) => {
        if (!pkg.type) {
          validationErrors.push(
            `Order ${index + 1}, Package ${
              pkgIndex + 1
            }: Package type is required`
          );
        }
        if (!pkg.packageQty || pkg.packageQty <= 0) {
          validationErrors.push(
            `Order ${index + 1}, Package ${
              pkgIndex + 1
            }: Package quantity must be greater than 0`
          );
        }

        pkg.transportItemCreateDTOS.forEach((item, itemIndex) => {
          if (!item.productId || item.productId <= 0) {
            validationErrors.push(
              `Order ${index + 1}, Package ${pkgIndex + 1}, Item ${
                itemIndex + 1
              }: Product ID must be greater than 0`
            );
          }
          if (!item.totalItemQty || item.totalItemQty <= 0) {
            validationErrors.push(
              `Order ${index + 1}, Package ${pkgIndex + 1}, Item ${
                itemIndex + 1
              }: Total quantity must be greater than 0`
            );
          }
          if (!item.uomId || item.uomId <= 0) {
            validationErrors.push(
              `Order ${index + 1}, Package ${pkgIndex + 1}, Item ${
                itemIndex + 1
              }: UOM ID must be greater than 0`
            );
          }
        });
      });
    });

    if (validationErrors.length > 0) {
      setUploading(false);
      setSnackbar({
        open: true,
        message: `Validation errors found: ${validationErrors.join('; ')}`,
        severity: 'error',
      });
      return;
    }

    try {
      const hasUpdates = jsonData.some(
        (o) => o.orderId && Number(o.orderId) > 0
      );

      const res = hasUpdates
        ? await updateBulkTransportOrders(jsonData)
        : await createBulkTransportOrders(jsonData);

      if (
        res &&
        res.status >= 200 &&
        res.status < 300 &&
        (!res.data || !res.data.error)
      ) {
        setSnackbar({
          open: true,
          message: hasUpdates
            ? 'Transport orders updated successfully!'
            : 'Transport orders created successfully!',
          severity: 'success',
        });
        fetchTransportOrders();
        handleModalClose();
      } else {
        setSnackbar({
          open: true,
          message:
            res?.message ||
            (hasUpdates
              ? 'Bulk transport order update failed.'
              : 'Bulk transport order creation failed.'),
          severity: 'error',
        });
      }
    } catch (error) {
      let message = 'Bulk transport order creation failed.';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      setSnackbar({ open: true, message, severity: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const shiftTimeMap = {
    MORNING: '06:00', // 6 AM
    EVENING: '16:00', // 4 PM
    NIGHT: '16:00', // or whatever your NIGHT shift is
  };

  const handleSendERPToBackend = async () => {
    if (!tableData || tableData.length < 2) return;

    const headers = tableData[0];

    // Convert table to raw object list and apply erpMeta fields
    // (meta fields are no longer written into rows during editing for performance)
    const rawData = tableData
      .slice(1)
      .map((row) => {
        const obj = {};
        headers.forEach((header, idx) => {
          obj[header] = row[idx];
        });
        // ✅ Apply current erpMeta values onto each row at submit time
        ERP_META_FIELDS.forEach((field) => {
          if (erpMeta[field] !== undefined) {
            obj[field] = erpMeta[field];
          }
        });
        return obj;
      })
      .filter((obj) =>
        Object.values(obj).some(
          (value) => value && value.toString().trim() !== ''
        )
      );

    // Merge date & time using a single reliable converter
    const mergedRawData = rawData.map((row) => {
      // Determine shift time and Enum value
      const shift = (row.shiftName || erpMeta?.shiftName || '')
        .toString()
        .trim()
        .toUpperCase();
      const shiftTime = shiftTimeMap[shift] || '00:00';

      // ✅ Map to backend Enum field (avoid empty string which causes 500 error)
      row.routeScheduleTime = shift !== '' ? shift : null;
      row.shiftName = shift !== '' ? shift : row.shiftName;

      // Order DateTime
      if (row.orderDate) {
        row.orderDateTime = toLocalUtcIso(
          row.orderDate.toString().trim(),
          row.orderTime?.toString().trim() || shiftTime
        );
      }

      // Delivery DateTime (deliveryDate or deliveryDateFrom)
      const delDate = row.deliveryDate || row.deliveryDateFrom;
      if (delDate) {
        row.deliveryDateFrom = toLocalUtcIso(
          delDate.toString().trim(),
          row.deliveryTime?.toString().trim() || shiftTime
        );
      }

      return row;
    });

    // Validate names before processing
    const nameValidationErrors = [];
    mergedRawData.forEach((row, index) => {
      if (row.branchName && !getBranchIdByName(row.branchName, branchData)) {
        const validBranches = branchData.map((b) => b.branchName).join(', ');
        nameValidationErrors.push(
          `Row ${index + 2}: Invalid branch name "${
            row.branchName
          }". Valid branches: ${validBranches || 'None available'}`
        );
      }

      if (
        row.categoryName &&
        !getCategoryIdByName(row.categoryName, masterData)
      ) {
        nameValidationErrors.push(
          `Row ${index + 2}: Invalid category name "${row.categoryName}"`
        );
      }

      if (row.productName && !getProductIdByName(row.productName, masterData)) {
        nameValidationErrors.push(
          `Row ${index + 2}: Invalid product name "${row.productName}"`
        );
      }

      if (
        row.uomName &&
        !getUomIdByName(row.uomName, row.productName, masterData)
      ) {
        nameValidationErrors.push(
          `Row ${index + 2}: Invalid UOM name "${row.uomName}"`
        );
      }
    });

    if (nameValidationErrors.length > 0) {
      setUploading(false);
      setSnackbar({
        open: true,
        message: `Name validation errors found: ${nameValidationErrors.join(
          '; '
        )}`,
        severity: 'error',
      });
      return;
    }

    // Organize data
    const jsonData = organizeBulkUploadDataERP(
      mergedRawData,
      masterData,
      branchData,
      defaultCustomerId
    );

    // Validate organized data (unchanged)
    const validationErrors = [];
    jsonData.forEach((order, index) => {
      if (!order.customerId || order.customerId <= 0) {
        validationErrors.push(
          `Order ${
            index + 1
          }: Customer ID is required and must be greater than 0`
        );
      }
      if (!order.branchId || order.branchId <= 0) {
        validationErrors.push(
          `Order ${index + 1}: Branch ID is required and must be greater than 0`
        );
      }
      if (!order.earliestDeliveryDate) {
        validationErrors.push(`Order ${index + 1}: Delivery date is required`);
      }
      if (!order.packageCreateDTOS || order.packageCreateDTOS.length === 0) {
        validationErrors.push(
          `Order ${index + 1}: At least one package is required`
        );
      }

      order.packageCreateDTOS.forEach((pkg, pkgIndex) => {
        if (!pkg.type) {
          validationErrors.push(
            `Order ${index + 1}, Package ${
              pkgIndex + 1
            }: Package type is required`
          );
        }
        // if (!pkg.packageQty || pkg.packageQty <= 0) {
        //   validationErrors.push(
        //     `Order ${index + 1}, Package ${
        //       pkgIndex + 1
        //     }: Package quantity must be greater than 0`
        //   );
        // }

        pkg.transportItemCreateDTOS.forEach((item, itemIndex) => {
          if (!item.productId || item.productId <= 0) {
            validationErrors.push(
              `Order ${index + 1}, Package ${pkgIndex + 1}, Item ${
                itemIndex + 1
              }: Product ID must be greater than 0`
            );
          }
          if (!item.totalItemQty || item.totalItemQty <= 0) {
            validationErrors.push(
              `Order ${index + 1}, Package ${pkgIndex + 1}, Item ${
                itemIndex + 1
              }: Total quantity must be greater than 0`
            );
          }
          if (!item.uomId || item.uomId <= 0) {
            validationErrors.push(
              `Order ${index + 1}, Package ${pkgIndex + 1}, Item ${
                itemIndex + 1
              }: UOM ID must be greater than 0`
            );
          }
        });
      });
    });

    if (validationErrors.length > 0) {
      setUploading(false);
      setSnackbar({
        open: true,
        message: `Validation errors found: ${validationErrors.join('; ')}`,
        severity: 'error',
      });
      return;
    }

    const hasUpdates = jsonData.some(
      (o) => o.orderId && Number(o.orderId) > 0
    );

    if (hasUpdates) {
      setUploading(true);
    } else {
      beginErpUpload(setUploading, setErpUploadProgress);
    }

    try {
      const res = hasUpdates
        ? await updateBulkTransportOrders(jsonData)
        : await createBulkTransportOrdersERP(jsonData, {
            onProgress: createErpUploadOnProgress(setErpUploadProgress),
          });

      if (
        res &&
        res.status >= 200 &&
        res.status < 300 &&
        (!res.data || !res.data.error)
      ) {
        const routeCount = res.routeSchedules?.length ?? 0;
        setSnackbar({
          open: true,
          message: hasUpdates
            ? 'Transport orders updated successfully. Opening Job Planning…'
            : routeCount > 0
              ? `Transport orders created and ${routeCount} route schedule(s) assigned. Opening Job Planning…`
              : 'Transport orders created successfully. Opening Job Planning…',
          severity: 'success',
        });
        setOrdersPageError('');
        navigateToJobPlanningAfterErpImport();
      } else {
        await showErpImportFailure(
          res?.message ||
            (hasUpdates
              ? 'Bulk transport order update failed.'
              : 'Bulk transport order creation failed.')
        );
      }
    } catch (error) {
      let message = 'Bulk transport order creation failed.';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      await showErpImportFailure(message);
    } finally {
      if (hasUpdates) {
        setUploading(false);
      } else {
        endErpUpload(setUploading, setErpUploadProgress);
      }
    }
  };

  // Save planned orders from packing screen (payload already built by packing planner)
  const handleSavePlannedOrders = async (ordersPayload) => {
    if (!ordersPayload?.length) return;
    beginErpUpload(setUploading, setErpUploadProgress);
    const validationErrors = [];
    ordersPayload.forEach((order, index) => {
      if (!order.customerId || order.customerId <= 0) {
        validationErrors.push(`Order ${index + 1}: Customer ID is required`);
      }
      if (!order.branchId || order.branchId <= 0) {
        validationErrors.push(`Order ${index + 1}: Branch ID is required`);
      }
      if (!order.earliestDeliveryDate) {
        validationErrors.push(`Order ${index + 1}: Delivery date is required`);
      }
      if (!order.packageDefinitionDTO?.length) {
        validationErrors.push(
          `Order ${index + 1}: At least one package is required`
        );
      }
    });
    if (validationErrors.length > 0) {
      endErpUpload(setUploading, setErpUploadProgress);
      setSnackbar({
        open: true,
        message: validationErrors.join('; '),
        severity: 'error',
      });
      return;
    }
    try {
      const shift = (erpMeta?.shiftName || '')
        .toString()
        .trim()
        .toUpperCase();
      const shiftTime = shiftTimeMap[shift] || '00:00';
      const enrichedOrdersPayload = ordersPayload.map((order) => {
        const earliestDeliveryDate = erpMeta?.deliveryDate
          ? toLocalUtcIso(erpMeta.deliveryDate.toString().trim(), shiftTime)
          : order.earliestDeliveryDate;
        const orderDateTime = erpMeta?.orderDate
          ? toLocalUtcIso(erpMeta.orderDate.toString().trim(), shiftTime)
          : order.orderDateTime;
        return {
          ...order,
          routeScheduleTime: shift || order.routeScheduleTime || '',
          earliestDeliveryDate:
            earliestDeliveryDate || order.earliestDeliveryDate,
          orderDate: orderDateTime || order.orderDate,
          orderDateTime: orderDateTime || order.orderDateTime,
        };
      });
      const res = await createBulkTransportOrdersERP(enrichedOrdersPayload, {
        onProgress: createErpUploadOnProgress(setErpUploadProgress),
      });
      if (
        res &&
        res.status >= 200 &&
        res.status < 300 &&
        (!res.data || !res.data.error)
      ) {
        const routeCount = res.routeSchedules?.length ?? 0;
        setSnackbar({
          open: true,
          message:
            routeCount > 0
              ? `Transport orders created and ${routeCount} route schedule(s) assigned. Opening Job Planning…`
              : 'Transport orders created successfully. Opening Job Planning…',
          severity: 'success',
        });
        setOrdersPageError('');
        navigateToJobPlanningAfterErpImport();
      } else {
        await showErpImportFailure(
          res?.message || 'Bulk transport order creation failed.'
        );
      }
    } catch (error) {
      const status = error.response?.status;

      // 👇 Fallback after retries failed — request may still have succeeded server-side
      if ([502, 503, 504].includes(status)) {
        setSnackbar({
          open: true,
          message: 'Orders may have been saved. Opening Job Planning…',
          severity: 'warning',
        });
        navigateToJobPlanningAfterErpImport();
        return;
      }

      const message =
        error.response?.data?.message ||
        error.message ||
        'Bulk transport order creation failed.';

      await showErpImportFailure(message);
    } finally {
      endErpUpload(setUploading, setErpUploadProgress);
    }
  };

  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  };

  // Date navigation functions
  const navigateDate = (direction) => {
    if (dashboardOrderFilter) {
      clearDashboardOrderFilter();
    }

    const newDate = new Date(dateRange);

    if (direction === 'left') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }

    setDateRange(newDate);
  };

  const handleCalendarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCalendarClose = () => {
    setAnchorEl(null);
  };

  const handleDateSelect = (date) => {
    if (dashboardOrderFilter) {
      clearDashboardOrderFilter();
    }
    setDateRange(date);
    handleCalendarClose();
  };

  // Format date for display (similar to transport job page)
  const formatDateDisplay = (date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // Reset time to compare only dates
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    const compareToday = new Date(today);
    compareToday.setHours(0, 0, 0, 0);
    const compareYesterday = new Date(yesterday);
    compareYesterday.setHours(0, 0, 0, 0);
    const compareTomorrow = new Date(tomorrow);
    compareTomorrow.setHours(0, 0, 0, 0);

    if (compareDate.getTime() === compareToday.getTime()) {
      return 'Today';
    } else if (compareDate.getTime() === compareYesterday.getTime()) {
      return 'Yesterday';
    } else if (compareDate.getTime() === compareTomorrow.getTime()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setUploading(false);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);
  };

  const handleModalCloseERP = () => {
    setModalOpenERP(false);
    setErpStep('preview');
    setPackingHeaderState({ canSave: false, ordersPayload: [] });
    setUploading(false);
    setUploadStatus(null);
    setUploadMessage('');
    setPreviewData(null);
    setTableData(null);
    setErpMetaErrors({});
    setErpMeta({
      orderDate: '',
      deliveryDate: '',
      restaurantName: '',
      departmentName: '',
      shiftName: '',
    });
    setIsRouteAssignmentValid(false);
    setIsValidatingRouteAssignment(false);
    setRouteAssignmentValidationMessage('');
    setRouteAssignmentValidationError('');
  };

  const clearDashboardOrderFilter = useCallback(() => {
    setDashboardOrderFilter(null);
    setUseServerOrderPagination(false);
    setSelectedStatus('All');
    setCurrentPage(PAGINATION_DEFAULTS.DEFAULT_PAGE);
  }, []);

  const handleSearch = (query) => {
    if (dashboardOrderFilter) {
      clearDashboardOrderFilter();
    }
    setSearchQuery(query);
  };

  const handleRefreshList = async () => {
    setRefreshing(true);
    try {
      if (selectedTab === 0) {
        await fetchTransportOrders(searchQuery);
      } else {
        await fetchTransportJobs();
      }
      setSnackbar({
        open: true,
        message:
          selectedTab === 0
            ? 'Transport orders refreshed successfully'
            : 'Transport jobs refreshed successfully',
        severity: 'success',
      });
    } catch (error) {
      console.error('Error refreshing transport data:', error);
      setSnackbar({
        open: true,
        message: 'Failed to refresh data. Please try again.',
        severity: 'error',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const applyOrderFilterFromNavigation = useCallback(
    (query) => {
      const trimmed = String(query || '').trim();
      if (!trimmed) return;

      if (dashboardOrderFilter) {
        clearDashboardOrderFilter();
      }
      setSelectedTab(0);
      setSearchQuery(trimmed);
      setCurrentPage(PAGINATION_DEFAULTS.DEFAULT_PAGE);
    },
    [dashboardOrderFilter, clearDashboardOrderFilter]
  );

  const handleRequestStatusUpdate = (order, nextStatus) => {
    if (selectedTab === 0 && !canModifyTransportOrder(order)) {
      setSnackbar({
        open: true,
        message: t('orders.confirmedOrderLocked'),
        severity: 'warning',
      });
      return;
    }
    setStatusUpdateDialog({ open: true, order, nextStatus });
  };

  const handleCloseStatusUpdateDialog = () => {
    if (statusUpdateSubmitting) return;
    setStatusUpdateDialog({ open: false, order: null, nextStatus: null });
  };

  const handleConfirmStatusUpdate = async () => {
    const { order, nextStatus } = statusUpdateDialog;
    if (!order?.id || !nextStatus) return;

    if (!canModifyTransportOrder(order)) {
      setSnackbar({
        open: true,
        message: t('orders.confirmedOrderLocked'),
        severity: 'warning',
      });
      setStatusUpdateDialog({ open: false, order: null, nextStatus: null });
      return;
    }

    setStatusUpdateSubmitting(true);
    try {
      await updateTransportOrderStatus(order.id, nextStatus);
      setSnackbar({
        open: true,
        message: `Order #${order.orderNo || order.id} updated to ${
          ORDER_STATUS_DISPLAY_NAMES[nextStatus] || nextStatus
        }`,
        severity: 'success',
      });
      setStatusUpdateDialog({ open: false, order: null, nextStatus: null });
      await fetchTransportOrders(searchQuery);
    } catch (error) {
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          error?.message ||
          'Failed to update order status',
        severity: 'error',
      });
    } finally {
      setStatusUpdateSubmitting(false);
    }
  };

  const fetchTransportOrders = async (searchTerm, isSearch = false) => {
    try {
      if (isSearch) setSearchLoading(true);
      else setLoading(true);

      if (dashboardOrderFilter?.filter) {
        const response = await getAllTransportOrdersByFilter(
          dashboardOrderFilter.filter,
          {
            page: currentPage - 1,
            size: pageSize,
            sort: 'createdAt,desc',
          }
        );

        const pageItems = response.content || [];
        setTransportOrders(pageItems);
        setAllTransportOrders([]);
        setTotalItems(response.totalElements || pageItems.length || 0);
        setUseServerOrderPagination(true);
        setSelectedOrders([]);

        if (response.orderCountByStatusDTOS) {
          setOrderCountByStatus(response.orderCountByStatusDTOS);
        }
        return;
      }

      setUseServerOrderPagination(false);

      const params = {
        sort: PAGINATION_DEFAULTS.SORT_ORDER,
        search: searchTerm?.trim() || undefined,
        status: selectedStatus,
      };

      const payload = buildSearchPayload(
        searchTerm,
        enabledFields,
        dateRange,
        selectedStatus,
        SEARCH_FIELDS
      );

      const response = await searchTransportOrder(params, payload);

      const full = response.content || [];
      setAllTransportOrders(full);
      setTotalItems(full.length || response.totalElements || 0);
      setSelectedOrders([]);

      if (response.orderCountByStatusDTOS) {
        setOrderCountByStatus(response.orderCountByStatusDTOS);
      }
    } catch (error) {
      console.error('Error fetching transport orders:', error);
    } finally {
      if (isSearch) setSearchLoading(false);
      else setLoading(false);
    }
  };

  // Client-side pagination: slice full results into current page
  useEffect(() => {
    if (useServerOrderPagination) return;
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageItems = allTransportOrders.slice(startIndex, endIndex);
    setTransportOrders(pageItems);
  }, [allTransportOrders, currentPage, pageSize, useServerOrderPagination]);

  const navigateToJobPlanningAfterErpImport = () => {
    handleModalCloseERP();

    if (onNavigateToJob) {
      onNavigateToJob();
      return;
    }

    if (typeof window !== 'undefined' && window.setActiveTab) {
      window.setActiveTab('Job Planning');
    }
  };

  const showErpImportFailure = async (message) => {
    const errorMessage =
      (typeof message === 'string' && message.trim()) ||
      'Bulk transport order creation failed.';
    endErpUpload(setUploading, setErpUploadProgress);
    handleModalCloseERP();
    setOrdersPageError(errorMessage);
    setSnackbar({ open: true, message: errorMessage, severity: 'error' });
    try {
      await fetchTransportOrders();
    } catch (refreshError) {
      console.error('Error refreshing transport orders after ERP failure:', refreshError);
    }
  };

  // Fetch customers on component mount
  useEffect(() => {
    fetchCustomers();
    fetchMasterData(); // Fetch master data on mount
    fetchPackageData(); // Fetch package data on mount

    const dashboardNav = consumeDashboardOrderFilter();
    if (dashboardNav?.filter) {
      setDashboardOrderFilter(dashboardNav);
      if (dashboardNav.filter.orderStatus) {
        setSelectedStatus(dashboardNav.filter.orderStatus);
      }
      setCurrentPage(PAGINATION_DEFAULTS.DEFAULT_PAGE);
    }
    setOrdersFetchReady(true);
  }, []);

  // Apply order filter when navigating from Job Tracking or other screens
  useEffect(() => {
    const storedFilter = sessionStorage.getItem(ORDER_FILTER_STORAGE_KEY);
    if (storedFilter) {
      applyOrderFilterFromNavigation(storedFilter);
    }

    const handleOrderFilterEvent = (event) => {
      applyOrderFilterFromNavigation(event.detail?.query);
    };

    window.addEventListener(ORDER_FILTER_EVENT, handleOrderFilterEvent);
    return () => {
      window.removeEventListener(ORDER_FILTER_EVENT, handleOrderFilterEvent);
    };
  }, [applyOrderFilterFromNavigation]);

  // Fetch immediately when a navigation filter is applied (don't wait for debounce)
  useEffect(() => {
    if (!ordersFetchReady || !searchQuery.trim() || dashboardOrderFilter) return;

    const pendingNavFilter = sessionStorage.getItem(ORDER_FILTER_STORAGE_KEY);
    if (pendingNavFilter && pendingNavFilter === searchQuery.trim()) {
      fetchTransportOrders(searchQuery, true);
      sessionStorage.removeItem(ORDER_FILTER_STORAGE_KEY);
    }
  }, [searchQuery, ordersFetchReady, dashboardOrderFilter]);

  // Update order statuses when order count data changes
  useEffect(() => {
    setOrderStatuses(getStatusesWithCounts(orderCountByStatus));
  }, [orderCountByStatus]);

  // Debounced search effect - only trigger API call after user stops typing
  useEffect(() => {
    if (!ordersFetchReady || dashboardOrderFilter) return;

    const delayedSearch = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1);
      } else {
        fetchTransportOrders(searchQuery, true);
      }
    }, 800);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery, ordersFetchReady, dashboardOrderFilter]);

  // Clear search loading when search query is empty
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchLoading(false);
    }
  }, [searchQuery]);

  // Main effect for pagination and status changes (without search)
  useEffect(() => {
    if (!ordersFetchReady) return;
    fetchTransportOrders(searchQuery);
  }, [
    currentPage,
    pageSize,
    selectedStatus,
    dateRange,
    ordersFetchReady,
    dashboardOrderFilter,
  ]);

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'ArrowLeft') {
        navigateDate('left');
      } else if (event.key === 'ArrowRight') {
        navigateDate('right');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [dateRange]);

  const fetchTransportJobs = async () => {
    try {
      const params = {
        page: jobCurrentPage - 1,
        size: jobPageSize,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (dateRange) {
        const fromDate = Array.isArray(dateRange) ? dateRange[0] : dateRange;
        params.startDate = formatDate(fromDate);
      }

      if (selectedStatus && selectedStatus !== 'All') {
        params.status = selectedStatus;
      }

      const response = await getAllTransportJobs(params);
      setTransportJobs(response.content || []);
      setTotalJobItems(response.totalElements || 0);

      if (response.statusCounts) {
        const statusesWithCounts = response.statusCounts.map((status) => ({
          status: status.status,
          count: status.count,
        }));

        const totalCount = statusesWithCounts.reduce(
          (sum, status) => sum + status.count,
          0
        );
        setJobStatuses([
          { status: 'All', count: totalCount },
          ...statusesWithCounts,
        ]);
      }
    } catch (error) {
      console.error('Error fetching transport jobs:', error);
      setSnackbar({
        open: true,
        message: 'Error fetching transport jobs',
        severity: 'error',
      });
    }
  };

  useEffect(() => {
    // When filters change, always reset to page 1 (but don't fetch here)
    if (selectedTab === 0) setCurrentPage(1);
    if (selectedTab === 1) setJobCurrentPage(1);
    // eslint-disable-next-line
  }, [searchQuery, dateRange, selectedStatus, selectedTab]);

  useEffect(() => {
    // Only fetch when currentPage, pageSize, or selectedTab changes for Orders
    if (
      selectedTab === 0 &&
      (dateRange === null ||
        (Array.isArray(dateRange) &&
          dateRange.length === 2 &&
          dateRange[0] &&
          dateRange[1]))
    ) {
      // fetchTransportOrders();
    }
    // eslint-disable-next-line
  }, [selectedTab, currentPage, pageSize, selectedStatus, dateRange]);

  useEffect(() => {
    // Only fetch when jobCurrentPage, jobPageSize, or selectedTab changes for Jobs
    if (selectedTab === 1) {
      fetchTransportJobs();
    }
    // eslint-disable-next-line
  }, [selectedTab, jobCurrentPage, jobPageSize]);

  // Debounced search for pagination reset (optional, for better UX)
  useEffect(() => {
    const handler = setTimeout(() => {
      if (selectedTab === 0) setCurrentPage(1);
      if (selectedTab === 1) setJobCurrentPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handleTabClick = (index) => {
    setSelectedTab(index);
    setSearchQuery('');
    setDateRange(null);
    setSelectedStatus('All');
  };

  const openConfirmation = (id) => {
    if (selectedTab === 0) {
      const order = transportOrders.find((item) => item.id === id);
      if (order && !canModifyTransportOrder(order)) {
        setSnackbar({
          open: true,
          message: t('orders.confirmedOrderLocked'),
          severity: 'warning',
        });
        return;
      }
    }
    setSelectedId(id);
    setShowConfirm(true);
  };

  const handleDelete = async (id) => {
    if (selectedTab === 0) {
      const order = transportOrders.find((item) => item.id === id);
      if (order && !canModifyTransportOrder(order)) {
        setSnackbar({
          open: true,
          message: t('orders.confirmedOrderLocked'),
          severity: 'warning',
        });
        setShowConfirm(false);
        return;
      }
    }

    try {
      selectedTab == 0
        ? await deleteTransportOrder(id)
        : await deleteTransportJob(id);
      setSnackbar({
        open: true,
        message: `${selectedTab == 0 ? 'Order' : 'Job'} deleted successfully`,
        severity: 'success',
      });
      // Clear selection if deleted order was selected
      if (selectedTab == 0) {
        setSelectedOrders((prev) => prev.filter((order) => order.id !== id));
      }
      selectedTab == 0
        ? await fetchTransportOrders()
        : await fetchTransportJobs();
    } catch (error) {
      console.error(
        `Error deleting ${selectedTab == 0 ? 'Order' : 'Job'}:`,
        error
      );
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          `Error deleting ${selectedTab == 0 ? 'Order' : 'Job'}`,
        severity: 'error',
      });
    }
  };

  const handleToggleSelectionMode = () => {
    setIsSelectionMode((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedOrders([]);
      }
      return next;
    });
  };

  const handleExitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedOrders([]);
  };

  const handleBulkDelete = async () => {
    if (selectedOrders.length === 0) return;

    const lockedOrders = selectedOrders.filter(
      (order) => !canModifyTransportOrder(order)
    );
    if (lockedOrders.length > 0) {
      setSnackbar({
        open: true,
        message: t('orders.confirmedOrderLocked'),
        severity: 'warning',
      });
      return;
    }

    const orderIds = selectedOrders.map((order) => order.id);

    try {
      await deleteBulkTransportOrders(orderIds);

      setSnackbar({
        open: true,
        message: `${selectedOrders.length} order(s) deleted successfully`,
        severity: 'success',
      });

      setSelectedOrders([]);
      await fetchTransportOrders();
    } catch (error) {
      console.error('Error deleting bulk transport orders:', error);
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          'Error deleting orders. Please try again.',
        severity: 'error',
      });
    }
  };

  const handleDeleteTodayOrders = () => {
    if (selectedTab !== 0) return;
    setShowDeleteTodayConfirm(true);
  };

  const handleConfirmDeleteTodayOrders = async () => {
    const targetDate = formatDateForAPI(dateRange);
    if (!targetDate) return;

    setShowDeleteTodayConfirm(false);
    setDeleteTodayLoading(true);
    try {
      const result = await deleteOrdersAndJobsByDate(targetDate);
      setSnackbar({
        open: true,
        message: `Deleted ${result.transportOrdersDeleted ?? 0} order(s), ${result.transportJobsDeleted ?? 0} job(s), and ${result.routeSchedulesDeleted ?? 0} route schedule(s) for ${formatDateDisplay(dateRange)}.`,
        severity: 'success',
      });
      setSelectedOrders([]);
      setIsSelectionMode(false);
      await fetchTransportOrders();
    } catch (error) {
      setSnackbar({
        open: true,
        message:
          error?.response?.data?.message ||
          'Failed to delete orders for this date. Please try again.',
        severity: 'error',
      });
    } finally {
      setDeleteTodayLoading(false);
    }
  };

  const handleUpdate = (item) => {
    if (selectedTab === 0 && !canModifyTransportOrder(item)) {
      setSnackbar({
        open: true,
        message: t('orders.confirmedOrderLocked'),
        severity: 'warning',
      });
      return;
    }
    setSelectedItem(item);
    if (selectedTab == 0) {
      setFormType('order');
      setShowForm(true);
    } else {
      setFormType('job');
      setShowForm(true);
    }
  };

  const clearAllFilters = () => {
    clearDashboardOrderFilter();
    setSearchQuery('');
    setDateRange(new Date());
    setSelectedStatus('All');
    if (selectedTab === 0) {
      setCurrentPage(1);
    } else {
      setJobCurrentPage(1);
    }
  };

  const handleSelectedOrdersChange = (orders) => {
    setSelectedOrders(orders);
  };

  const handlePageChange = (newPage) => {
    if (selectedTab === 0) {
      setCurrentPage(newPage);
    } else {
      setJobCurrentPage(newPage);
    }
  };

  const handlePageSizeChange = (newSize) => {
    if (selectedTab === 0) {
      setPageSize(newSize);
      setCurrentPage(1);
    } else {
      setJobPageSize(newSize);
      setJobCurrentPage(1);
    }
  };

  const handleDropdownChange = (event) => {
    const newStatus = event.target.value;
    setDropdownValue(newStatus);
    handleStatusClick(newStatus);
  };

  const handleStatusClick = (status) => {
    if (dashboardOrderFilter) {
      clearDashboardOrderFilter();
    }

    const statusMapping = {
      [ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.PLANNED]]:
        ORDER_STATUSES.PLANNED,
      [ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.LOADED]]:
        ORDER_STATUSES.LOADED,
      [ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.PENDING]]:
        ORDER_STATUSES.PENDING,
      [ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.DISPATCHED]]:
        ORDER_STATUSES.DISPATCHED,
      [ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.DELIVERED]]:
        ORDER_STATUSES.DELIVERED,
      [ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.CANCELLED]]:
        ORDER_STATUSES.CANCELLED,
      [ORDER_STATUS_DISPLAY_NAMES[ORDER_STATUSES.ALL]]: ORDER_STATUSES.ALL,
    };

    const apiStatus = statusMapping[status] || status;
    setSelectedStatus(apiStatus);
  };

  const handleNewOrderClick = () => {
    setFormType('order');
    setShowForm(true);
  };

  const handleNewJobClick = () => {
    setFormType('job');
    setShowForm(true);
  };

  // Handler for toggling fields
  const handleToggleField = (field) => {
    setEnabledFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const getSearchPlaceholder = () => {
    if (enabledFields.length === 0) {
      return 'No fields selected';
    }
    if (enabledFields.length === 1) {
      const field = SEARCH_FIELDS.find((f) => f.value === enabledFields[0]);
      return field ? `Search by ${field.label}` : 'Search';
    }
    if (enabledFields.length === SEARCH_FIELDS.length) {
      return `Search all fields`;
    }
    // Multiple fields selected
    const labels = SEARCH_FIELDS.filter((f) => enabledFields.includes(f.value))
      .map((f) => f.label)
      .join(', ');
    return `Search by ${labels}`;
  };

  const currentStatuses = selectedTab === 0 ? orderStatuses : jobStatuses;

  const modalCloseButtonSx = {
    backgroundColor: themeColors?.primary || '#313131',
    color: '#fff',
    fontWeight: 600,
    px: 2,
    minWidth: 72,
    '&:hover': {
      backgroundColor: themeColors?.primaryDark || '#222',
      color: '#fff',
    },
  };

  const excelHasRowErrors =
    previewData && previewData.length >= 2
      ? previewData.slice(1).some((row) => {
          const errors = row?.[row.length - 2];
          return (
            errors &&
            typeof errors === 'object' &&
            Object.keys(errors).length > 0
          );
        })
      : false;

  const erpHasMetaErrors =
    erpMetaErrors && Object.keys(erpMetaErrors).length > 0;
  const erpHasValidationErrors = excelHasRowErrors || erpHasMetaErrors;
  const excelHasValidationErrors = excelHasRowErrors;

  const handleExcelUploadBack = () => {
    setPreviewData(null);
    setTableData(null);
    setUploadStatus(null);
    setUploadMessage('');
    setEditRowIdx(null);
    setEditRowData([]);
  };

  const handleErpUploadBack = () => {
    handleExcelUploadBack();
    setErpMetaErrors({});
    setErpMeta({
      orderDate: '',
      deliveryDate: '',
      restaurantName: '',
      departmentName: '',
      shiftName: '',
    });
    setErpStep('preview');
  };

  const handlePackingStateChange = useCallback((state) => {
    setPackingHeaderState(state);
  }, []);

  const renderImportModalHeaderActions = ({
    showBack,
    onBack,
    primary,
    onClose,
    showClose = true,
  }) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        flexWrap: 'wrap',
        justifyContent: 'flex-end',
      }}
    >
      {showBack && (
        <Button
          variant="outlined"
          size="small"
          onClick={onBack}
          disabled={uploading}
        >
          Back
        </Button>
      )}
      {primary && (
        <LoadingButton
          variant="contained"
          size="small"
          onClick={primary.onClick}
          disabled={primary.disabled}
          loading={primary.loading}
          loadingText={primary.loadingText}
          color={primary.color || 'primary'}
          sx={primary.sx}
        >
          {primary.label}
        </LoadingButton>
      )}
      {showClose && (
        <Button
          size="small"
          onClick={onClose}
          disabled={uploading}
          sx={modalCloseButtonSx}
        >
          Close
        </Button>
      )}
    </Box>
  );

  const excelModalHeaderActions = renderImportModalHeaderActions({
    showBack: Boolean(tableData && tableData.length > 0),
    onBack: handleExcelUploadBack,
    onClose: handleModalClose,
    primary:
      tableData && tableData.length > 0
        ? {
            onClick: handleSendToBackend,
            disabled:
              !previewData ||
              previewData.length < 2 ||
              excelHasValidationErrors ||
              editRowIdx !== null,
            loading: uploading,
            loadingText: 'Saving…',
            color: excelHasValidationErrors ? 'error' : 'success',
            label:
              editRowIdx !== null
                ? 'Save Row First'
                : excelHasValidationErrors
                  ? 'Fix Errors First'
                  : 'Save All',
          }
        : null,
  });

  const erpModalHeaderActions = renderImportModalHeaderActions({
    showBack:
      erpStep === 'packing' ||
      Boolean(tableData && tableData.length > 0),
    showClose: !(tableData && tableData.length > 0),
    onBack:
      erpStep === 'packing'
        ? () => setErpStep('preview')
        : handleErpUploadBack,
    onClose: handleModalCloseERP,
    primary:
      erpStep === 'packing'
        ? {
            onClick: () =>
              handleSavePlannedOrders(packingHeaderState.ordersPayload),
            disabled: !packingHeaderState.canSave,
            loading: uploading,
            loadingText: erpUploadProgress.message || 'Saving…',
            sx: {
              backgroundColor: themeColors?.primary,
              '&:hover': {
                backgroundColor: themeColors?.primaryDark || themeColors?.primary,
              },
            },
            label: 'Save orders',
          }
        : tableData && tableData.length > 0
          ? {
              onClick: () => {
                if (!validateErpMetaForNext()) return;
                setErpStep('packing');
              },
              disabled:
                !previewData ||
                previewData.length < 2 ||
                erpHasValidationErrors ||
                editRowIdx !== null,
              loading: uploading,
              loadingText: erpUploadProgress.message || 'Loading…',
              color: erpHasValidationErrors ? 'error' : 'success',
              label:
                editRowIdx !== null
                  ? 'Save Row First'
                  : erpHasValidationErrors
                    ? 'Fix Errors First'
                    : 'Next',
            }
          : null,
  });

  if (showForm) {
    return <OrderForm order={selectedItem} packageData={packageData} userEmail={userEmail} />;
  }

  return (
    <div
      style={{
        height: '87vh',
        padding: 0,
        backgroundColor: themeColors?.background || '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {/* Combined Header, Controls, and Status Section */}
      <Box
        ref={headerRef}
        sx={{
          backgroundColor:
            (themeColors && themeColors.cardBackground) || '#fff',
          border: `1px solid ${themeColors?.borderColor || '#e0e0e0'}`,
          padding: '16px',
          marginTop: '8px',
          marginRight: '10px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        {/* Left Section: Status Filters */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: 'fit-content',
          }}
        >
          <Box sx={{ minWidth: 160 }}>
            {isStatusDropdown ? (
              <StatusDropdown
                value={
                  selectedStatus === 'All'
                    ? 'All'
                    : orderStatuses.find((s) => s.status === selectedStatus)
                        ?.displayName || selectedStatus
                }
                onChange={handleDropdownChange}
                options={orderStatuses.map((s) => ({
                  status: s.displayName || s.status,
                  count: s.count,
                }))}
              />
            ) : (
              <StatusIndicators
                statuses={orderStatuses.map((s) => ({
                  ...s,
                  status: s.displayName || s.status,
                  statusKey: s.status, // Keep original status key for color lookup
                }))}
                selectedStatus={
                  selectedStatus === 'All'
                    ? 'All'
                    : orderStatuses.find((s) => s.status === selectedStatus)
                        ?.displayName || selectedStatus
                }
                handleStatusClick={(displayName) => {
                  const statusObj = orderStatuses.find(
                    (s) =>
                      s.displayName === displayName || s.status === displayName
                  );
                  handleStatusClick(statusObj?.status || displayName);
                }}
                statusColors={STATUS_COLORS}
                statusKeyMap={orderStatuses.reduce((map, s) => {
                  map[s.displayName || s.status] = s.status;
                  return map;
                }, {})}
              />
            )}
          </Box>
        </Box>

        {/* Right Section: Action Buttons */}
        <Box
          ref={rightSectionRef}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '8px',
            minWidth: 'fit-content',
          }}
        >
          {/* Search Section */}
          <Button
            variant="outlined"
            size="small"
            startIcon={
              refreshing ? (
                <LoadingSpinner
                  variant="dotted-circle"
                  size={16}
                  color={themeColors?.primary || '#0E4E97'}
                  showMessage={false}
                />
              ) : (
                <RefreshIcon sx={{ fontSize: 18 }} />
              )
            }
            onClick={handleRefreshList}
            disabled={refreshing || loading || searchLoading}
            sx={{
              color: themeColors?.primary || '#0E4E97',
              borderColor: themeColors?.primary || '#0E4E97',
              textTransform: 'none',
              minWidth: 100,
              height: 36,
              fontWeight: 600,
              '&:disabled': {
                color: 'rgba(0, 0, 0, 0.26)',
                borderColor: 'rgba(0, 0, 0, 0.12)',
              },
            }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Box sx={{ position: 'relative', width: '220px' }}>
            <GenericSearch
              placeholder={
                selectedTab === 0 ? getSearchPlaceholder() : 'Search Jobs'
              }
              onSearch={handleSearch}
              value={searchQuery}
              isMobile={isMobile}
              onFilterClick={() => setShowFieldDialog(true)}
              filterSx={{
                backgroundColor: themeColors?.primary || '#313131',
                '&:hover': {
                  backgroundColor: themeColors?.primaryDark || '#222',
                },
              }}
            />
            {searchLoading && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  right: '60px',
                  transform: 'translateY(-50%)',
                  zIndex: 1,
                  pointerEvents: 'none',
                }}
              >
                <LoadingSpinner
                  variant="dotted-circle"
                  size={16}
                  color="#053E7F"
                  showMessage={false}
                />
              </Box>
            )}
          </Box>

          {/* Date Navigation Component */}
          <DateNavigation
            label={formatDateDisplay(dateRange)}
            onPrev={() => navigateDate('left')}
            onNext={() => navigateDate('right')}
            onLabelClick={handleCalendarClick}
            userEmail={userEmail}
            sx={{
              borderColor: themeColors?.primary,

              '&:hover': {
                borderColor: themeColors?.primary,
              },
            }}
            labelSx={{
              color: themeColors?.primary,
            }}
          />

          {/* New Job/New Order Buttons */}
          <Box
            display="flex"
            gap={1}
            alignItems="center"
            justifyContent={isMobile ? 'space-between' : 'flex-end'}
          >
            <SplitButton
              label={t('orders.newOrder')}
              onLabelClick={handleNewOrderClick}
              showDropdown={true}
              onExport={handleExportOrders}
              // onImport={() => setModalOpen(true)}
              onImportERP={() => setModalOpenERP(true)}
              onExecute={handleToggleSelectionMode}
              exportLabel="Export Orders"
              importLabel="Import Orders"
              importERPLabel="Import ERP Orders"
              executeLabel={
                isSelectionMode ? 'Cancel selection' : 'Select to delete'
              }
              executeIcon={<DeleteForeverIcon />}
              onDeleteToday={
                selectedTab === 0 ? handleDeleteTodayOrders : undefined
              }
              deleteTodayLabel={`Delete orders for ${formatDateDisplay(dateRange)}`}
              deleteTodayDisabled={deleteTodayLoading || selectedTab !== 0}
              deleteTodayDisabledTooltip={
                deleteTodayLoading ? 'Deletion in progress…' : ''
              }
              sx={{
                '& .MuiButtonGroup-grouped': {
                  backgroundColor: `${
                    themeColors?.primary || '#313131'
                  } !important`,
                  '&:hover': {
                    backgroundColor: `${
                      themeColors?.primaryDark || themeColors?.primary || '#222'
                    } !important`,
                  },
                  '&:disabled': {
                    backgroundColor: '#d3d3d3 !important',
                  },
                },
              }}
            />
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(event, nextMode) => {
                if (nextMode) {
                  setViewMode(nextMode);
                }
              }}
              size="small"
              sx={{
                '& .MuiToggleButton-root': {
                  border: `1px solid ${
                    themeColors?.borderLight || 'rgba(0, 0, 0, 0.12)'
                  }`,
                  px: {
                    xs: 1,
                    '@media (min-width: 820px) and (max-width: 1180px)': 1.25,
                    sm: 1.5,
                  },
                  minWidth: {
                    xs: 40,
                    '@media (min-width: 820px) and (max-width: 1180px)': 42,
                    sm: 44,
                  },
                  height: {
                    xs: 36,
                    '@media (min-width: 820px) and (max-width: 1180px)': 37,
                    sm: 38,
                  },
                  '&.Mui-selected': {
                    backgroundColor: 'primary.backgroundSecondary',
                    borderColor:
                      themeColors?.primary ||
                      themeColors?.borderColor ||
                      '#0e4e97',
                    '&:hover': {
                      backgroundColor: 'primary.backgroundSecondary',
                      borderColor:
                        themeColors?.primary ||
                        themeColors?.borderColor ||
                        '#0e4e97',
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'action.hover',
                    borderColor:
                      themeColors?.borderColor ||
                      themeColors?.primary ||
                      '#0e4e97',
                  },
                },
              }}
            >
              <ToggleButton value="list" aria-label="list view">
                <FormatListBulletedIcon
                  fontSize="small"
                  sx={{
                    fontSize: {
                      xs: '1.1rem',
                      '@media (min-width: 820px) and (max-width: 1180px)':
                        '1.15rem',
                      sm: '1.2rem',
                    },
                    color: themeColors?.textPrimary || 'inherit',
                  }}
                />
              </ToggleButton>
              <ToggleButton value="grid" aria-label="grid view">
                <GridViewIcon
                  fontSize="small"
                  sx={{
                    fontSize: {
                      xs: '1.1rem',
                      '@media (min-width: 820px) and (max-width: 1180px)':
                        '1.15rem',
                      sm: '1.2rem',
                    },
                    color: themeColors?.textPrimary || 'inherit',
                  }}
                />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>
      </Box>

      {/* Filters, Search, and Action Buttons */}

      {selectedTab === 0 && dashboardOrderFilter && (
        <Alert
          severity="info"
          sx={{ mx: 2, mb: 1 }}
          action={
            <Button color="inherit" size="small" onClick={clearDashboardOrderFilter}>
              Clear dashboard filter
            </Button>
          }
        >
          Showing {getDashboardFilterLabel(dashboardOrderFilter)}. Date filters are
          ignored while this view is active.
        </Alert>
      )}

      {selectedTab === 0 && ordersPageError && (
        <Alert
          severity="error"
          onClose={() => setOrdersPageError('')}
          sx={{ mb: 2 }}
        >
          {ordersPageError}
        </Alert>
      )}

      {/* <Box flex={1} overflow="auto"> */}
      <TransportOrderPage
        onSelectedOrdersChange={handleSelectedOrdersChange}
        orders={transportOrders.map((order) => ({
          ...order,
          routeName: routeMap[order.branchId] || '-',
        }))}
        handleDelete={openConfirmation}
        handleUpdate={handleUpdate}
        loading={loading}
        searchLoading={searchLoading}
        searchQuery={searchQuery}
        userEmail={userEmail}
        onSearch={handleSearch}
        isMobile={isMobile}
        onFilterClick={() => setShowFieldDialog(true)}
        searchPlaceholder={`${
          selectedTab === 0 ? getSearchPlaceholder() : 'Search Jobs'
        }`}
        selectedOrders={selectedOrders}
        onBulkDelete={handleBulkDelete}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isSelectionMode={isSelectionMode}
        onExitSelectionMode={handleExitSelectionMode}
        manualStatusUpdateEnabled={manualStatusUpdateEnabled}
        onRequestStatusUpdate={handleRequestStatusUpdate}
      />
      {/* </Box> */}

      <PaginationComponent
        totalItems={selectedTab === 0 ? totalItems : totalJobItems}
        pageSize={selectedTab === 0 ? pageSize : jobPageSize}
        currentPage={selectedTab === 0 ? currentPage : jobCurrentPage}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        first={(selectedTab === 0 ? currentPage : jobCurrentPage) === 1}
        last={
          (selectedTab === 0 ? currentPage : jobCurrentPage) >=
          Math.ceil(
            (selectedTab === 0 ? totalItems : totalJobItems) /
              (selectedTab === 0 ? pageSize : jobPageSize)
          )
        }
        empty={(selectedTab === 0 ? totalItems : totalJobItems) === 0}
      />

      <SnackbarComponentMUI
        open={snackbar.open}
        handleClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        severity={snackbar.severity}
      />

      <UpdateOrderStatusDialog
        open={statusUpdateDialog.open}
        order={statusUpdateDialog.order}
        nextStatus={statusUpdateDialog.nextStatus}
        submitting={statusUpdateSubmitting}
        onClose={handleCloseStatusUpdateDialog}
        onConfirm={handleConfirmStatusUpdate}
      />

      <ConfirmationDialog
        visible={showConfirm}
        onAccept={() => handleDelete(selectedId)}
        onReject={() => setShowConfirm(false)}
        message="Do you really want to delete this item?"
        header="Delete Confirmation"
      />

      <ConfirmationDialog
        visible={showDeleteTodayConfirm}
        onAccept={handleConfirmDeleteTodayOrders}
        onReject={() => {
          if (!deleteTodayLoading) setShowDeleteTodayConfirm(false);
        }}
        message={`Permanently delete all transport orders, jobs, route schedules, packages, and related data for ${formatDateDisplay(dateRange)}? This cannot be undone.`}
        header="Delete orders for date"
      />

      {/* Field Selection Dialog */}
      <FieldSelectionDialog
        open={showFieldDialog}
        onClose={() => setShowFieldDialog(false)}
        enabledFields={enabledFields}
        searchFields={SEARCH_FIELDS}
        onToggleField={handleToggleField}
        onToggleAll={() => {
          if (enabledFields.length === SEARCH_FIELDS.length) {
            setEnabledFields([]);
          } else {
            setEnabledFields(SEARCH_FIELDS.map((f) => f.value));
          }
        }}
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        onApply={() => setShowFieldDialog(false)}
      />
      <ModalView
        open={modalOpen}
        onClose={handleModalClose}
        maxWidth={tableData ? 'md' : 'sm'}
        hideActions
        headerActions={excelModalHeaderActions}
      >
        <OrderExcelModal
          handleDownloadTemplate={handleDownloadTemplate}
          handleFileUpload={handleFileUpload}
          uploadStatus={uploadStatus}
          uploadMessage={uploadMessage}
          uploading={uploading}
          tableData={tableData}
          hidePreviewBack
        >
          <OrderExcelTable
            previewData={previewData}
            editRowIdx={editRowIdx}
            setEditRowData={setEditRowData}
            editRowData={editRowData}
            onCancelEdit={handleCancelEdit}
            onDeleteRow={handleDeleteRow}
            onEditRow={handleEditRow}
            onSaveRow={handleSaveRow}
            onSendToBackend={handleSendToBackend}
            masterData={masterData}
            branchData={branchData}
            packageData={packageData}
            uploading={uploading}
            hideFooterActions
          />
        </OrderExcelModal>
      </ModalView>

      <ModalView
        open={modalOpenERP}
        onClose={handleModalCloseERP}
        maxWidth={erpStep === 'packing' ? 'lg' : tableData ? 'md' : 'sm'}
        title={
          erpStep === 'packing'
            ? 'Import Orders ERP — Packaging'
            : 'Import Orders ERP'
        }
        paperSx={
          erpStep === 'packing'
            ? { minHeight: '70vh', maxHeight: '90vh' }
            : undefined
        }
        hideActions
        headerActions={erpModalHeaderActions}
        btnSx={{
          backgroundColor: themeColors?.primary,
          color: '#fff',
        }}
      >
        {erpStep === 'packing' ? (
          <PackingPlanningScreen
            tableData={tableData}
            erpMeta={erpMeta}
            masterData={masterData}
            branchData={branchData}
            defaultCustomerId={defaultCustomerId}
            themeColors={themeColors}
            shiftTimeMap={shiftTimeMap}
            toLocalUtcIso={toLocalUtcIso}
            onSave={handleSavePlannedOrders}
            onBack={() => setErpStep('preview')}
            uploading={uploading}
            uploadProgressMessage={erpUploadProgress.message}
            uploadBatchIndex={erpUploadProgress.batchIndex}
            uploadBatchTotal={erpUploadProgress.batchTotal}
            hideHeaderActions
            onHeaderStateChange={handlePackingStateChange}
          />
        ) : (
          <OrderExcelErpModal
            handleFileUpload={handleFileUploadERP}
            uploadStatus={uploadStatus}
            uploadMessage={uploadMessage}
            uploading={uploading}
            tableData={tableData}
            erpMeta={erpMeta}
            erpMetaErrors={erpMetaErrors}
            onErpMetaChange={handleErpMetaChange}
            importSummary={erpImportSummary}
            hidePreviewBack
            isUploadDisabled={
              isValidatingRouteAssignment || !isRouteAssignmentValid
            }
            isValidatingRouteAssignment={isValidatingRouteAssignment}
            validationMessage={
              routeAssignmentValidationError || routeAssignmentValidationMessage
            }
            validationError={Boolean(routeAssignmentValidationError)}
            onAssignRoute={handleAssignRoute}
            onBack={() => {
              setPreviewData(null);
              setTableData(null);
              setUploadStatus(null);
              setUploadMessage('');
              setEditRowIdx(null);
              setEditRowData([]);
            }}
            btnSx={{
              backgroundColor: themeColors?.primary,
              color: '#fff',
            }}
          >
            <OrderExcelErpTable
              previewData={previewData}
              editRowIdx={editRowIdx}
              setEditRowData={setEditRowData}
              editRowData={editRowData}
              onCancelEdit={handleCancelEdit}
              onDeleteRow={handleDeleteRowERP}
              onEditRow={handleEditRow}
              onSaveRow={handleSaveRowERP}
              onSendToBackend={handleSendERPToBackend}
              onNextToPacking={() => setErpStep('packing')}
              showNextInsteadOfSave={true}
              masterData={masterData}
              branchData={branchData}
              packageData={packageData}
              erpMetaErrors={erpMetaErrors}
              uploading={uploading}
              uploadProgressMessage={erpUploadProgress.message}
              uploadBatchIndex={erpUploadProgress.batchIndex}
              uploadBatchTotal={erpUploadProgress.batchTotal}
              hideFooterActions
            />
          </OrderExcelErpModal>
        )}
      </ModalView>
      {/* Calendar Popover */}
      <Popover
        open={openCalendar}
        anchorEl={anchorEl}
        onClose={handleCalendarClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            boxShadow: `0 8px 32px ${
              themeColors?.shadow || 'rgba(0, 0, 0, 0.1)'
            }`,
            mt: 1,
            p: 1,
            bgcolor: themeColors?.cardBackground || '#ffffff',
            border: `1px solid ${themeColors?.borderColor || '#e0e0e0'}`,
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Calendar
            value={dateRange}
            onChange={(e) => handleDateSelect(e.value)}
            inline
            showButtonBar
            style={{
              borderColor: themeColors?.borderColor || '#e0e0e0',
            }}
            inputStyle={{
              borderColor: themeColors?.borderColor || '#e0e0e0',
              color: themeColors?.textPrimary || '#333333',
            }}
          />
        </Box>
      </Popover>
      {/* Hidden measurer to check if status chips would fit */}
      <Box
        ref={chipsMeasurerRef}
        sx={{
          position: 'absolute',
          visibility: 'hidden',
          pointerEvents: 'none',
          top: -1000,
          left: 0,
          whiteSpace: 'nowrap',
          display: 'inline-flex',
        }}
      >
        <StatusIndicators
          statuses={orderStatuses.map((s) => ({
            ...s,
            status: s.displayName || s.status,
            statusKey: s.status,
          }))}
          selectedStatus="All"
          handleStatusClick={() => {
            /* no-op */
          }}
          statusColors={STATUS_COLORS}
          statusKeyMap={orderStatuses.reduce((map, s) => {
            map[s.displayName || s.status] = s.status;
            return map;
          }, {})}
        />
      </Box>

      <Backdrop
        open={deleteTodayLoading}
        sx={{
          zIndex: (theme) => theme.zIndex.modal + 2,
          color: themeColors?.primary || '#053E7F',
          backgroundColor: 'rgba(255, 255, 255, 0.72)',
        }}
      >
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          gap={1.5}
        >
          <LoadingSpinner
            variant="dotted-circle"
            size={52}
            color={themeColors?.primary || '#053E7F'}
            showMessage={false}
          />
          <Typography variant="body1" fontWeight={600} color="text.primary">
            Deleting orders for {formatDateDisplay(dateRange)}…
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please wait until the process completes
          </Typography>
        </Box>
      </Backdrop>
    </div>
  );
};

export default TransportOrderAllTabs;
