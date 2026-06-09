import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Collapse,
  IconButton,
  CircularProgress,
  Grid,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GridViewIcon from '@mui/icons-material/GridView';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import { LoadingButton } from '@tms/shared';
import ErpUploadProgressBanner from '../../common/ErpUploadProgressBanner';
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  getPackageDefinitions,
  getProductPackageDefinitions,
} from '../../../services/CaravanFreshType/packingApiService';
import {
  planPackingFromImportedRows,
  buildOrdersPayloadFromEditablePlan,
} from '../../../utils/packingUtils';
import { formatBranchNameForDisplay } from '../../../utils/transportOrderUtils';
import { getAllPackageTypes } from '../../../services/packageTypeService';
import { getAllProducts } from '../../../services/ProductService';

const deepCloneBranchPlan = (branch) => ({
  ...branch,
  byPackageType: (branch.byPackageType || []).map((g) => ({
    ...g,
    containers: (g.containers || []).map((c) => [...(c || [])]),
  })),
});

const getItemCrateCount = (item = {}) => {
  const quantity = Number(item.quantity) || 0;
  const qtyPerPackage = Math.max(1, Number(item.qtyPerPackage) || 1);
  return Math.ceil(quantity / qtyPerPackage);
};

const getContainerCrateCount = (containerItems = []) =>
  (containerItems || []).reduce(
    (sum, item) => sum + getItemCrateCount(item),
    0
  );

const getContainerItemQty = (containerItems = []) =>
  (containerItems || []).reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

const getBranchPlanSummary = (branch = {}) => {
  const packageTypes = branch.byPackageType || [];
  const totalCrates = packageTypes.reduce(
    (sum, group) =>
      sum + (group.totalContainers || group.containers?.length || 0),
    0
  );
  const totalItems = packageTypes.reduce(
    (sum, group) =>
      sum +
      (group.containers || []).reduce(
        (groupSum, container) => groupSum + getContainerItemQty(container),
        0
      ),
    0
  );

  return { packageTypes, totalCrates, totalItems };
};

const formatBranchDeliveryDate = (value) => {
  if (!value) return '—';
  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return String(value);
  }
};

const BranchPackageBadges = ({ packageTypes = [], compact = false }) => (
  <Box display="flex" flexWrap="wrap" gap={compact ? 0.5 : 0.75}>
    {packageTypes.map((group) => {
      const count = group.totalContainers || group.containers?.length || 0;
      return (
        <Box
          key={String(group.packageTypeId ?? group.type)}
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: compact ? 24 : 28,
            height: compact ? 22 : 24,
            px: compact ? 0.75 : 1,
            borderRadius: '999px',
            backgroundColor: `${group.colorCode}25`,
            border: `1px solid ${group.colorCode}`,
            color: group.colorCode,
            fontSize: compact ? '0.7rem' : '0.75rem',
            fontWeight: 700,
          }}
          title={`${group.displayName || group.type}: ${count}`}
        >
          {count}
        </Box>
      );
    })}
  </Box>
);

const PackingStatBadge = ({
  icon: Icon,
  value,
  label,
  color = '#1565C0',
  compact = false,
}) => (
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 0.4,
      px: compact ? 0.6 : 0.75,
      py: compact ? 0.15 : 0.25,
      borderRadius: 1,
      bgcolor: `${color}14`,
      border: `1px solid ${color}35`,
    }}
  >
    <Icon sx={{ fontSize: compact ? 12 : 14, color, flexShrink: 0 }} />
    <Typography
      component="span"
      sx={{
        fontSize: compact ? '0.68rem' : '0.75rem',
        fontWeight: 700,
        color,
        lineHeight: 1,
      }}
    >
      {value}
    </Typography>
    {!compact && (
      <Typography
        component="span"
        sx={{
          fontSize: '0.62rem',
          fontWeight: 500,
          color: 'text.secondary',
          lineHeight: 1,
        }}
      >
        {label}
      </Typography>
    )}
  </Box>
);

function DraggablePackingItem({
  orderKey,
  packageTypeId,
  containerIdx,
  itemIdx,
  item,
  colorCode = '#1565C0',
  onMoveToPackage,
  otherPackageTypes,
}) {
  const id = `item-${orderKey}__${packageTypeId}__${containerIdx}__${itemIdx}`;
  const crateCount = getItemCrateCount(item);
  const qtyPerPackage = Math.max(1, Number(item.qtyPerPackage) || 1);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id,
    data: { orderKey, packageTypeId, containerIdx, itemIdx, item },
  });
  const [menuAnchor, setMenuAnchor] = useState(null);

  return (
    <Box
      ref={setNodeRef}
      {...attributes}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 0.5,
        py: 0.75,
        px: 1,
        mb: 0.5,
        bgcolor: isDragging ? 'action.selected' : 'background.paper',
        borderRadius: 1,
        border: '1px solid',
        borderColor: isDragging ? `${colorCode}55` : 'divider',
        opacity: isDragging ? 0.85 : 1,
      }}
    >
      <Box
        {...listeners}
        sx={{
          cursor: 'grab',
          touchAction: 'none',
          display: 'flex',
          alignItems: 'center',
          mt: 0.25,
        }}
        aria-label="Drag to move"
      >
        <DragIndicatorIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            fontSize: '0.8rem',
            lineHeight: 1.25,
            mb: 0.5,
          }}
        >
          {item.productName}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 0.5,
          }}
        >
          <PackingStatBadge
            icon={CategoryOutlinedIcon}
            value={item.quantity ?? 0}
            label="items"
            color="#1565C0"
            compact
          />
          <PackingStatBadge
            icon={Inventory2OutlinedIcon}
            value={crateCount}
            label="crates"
            color={colorCode}
            compact
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontSize: '0.65rem', ml: 0.25 }}
          >
            ({qtyPerPackage} per crate)
          </Typography>
        </Box>
      </Box>
      <IconButton
        size="small"
        onClick={(e) => {
          e.stopPropagation();
          setMenuAnchor(e.currentTarget);
        }}
        aria-label="Move to another package"
        sx={{ p: 0.25 }}
      >
        <DriveFileMoveIcon sx={{ fontSize: 18 }} />
      </IconButton>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {otherPackageTypes.map((pkg) => (
          <MenuItem
            key={pkg.packageTypeId}
            onClick={() => {
              onMoveToPackage(
                packageTypeId,
                containerIdx,
                itemIdx,
                pkg.packageTypeId
              );
              setMenuAnchor(null);
            }}
          >
            <ListItemIcon>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: pkg.colorCode,
                  border: '1px solid',
                  borderColor: pkg.colorCode,
                }}
              />
            </ListItemIcon>
            <ListItemText primary={pkg.displayName || pkg.type} />
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
}

function DroppableContainer({
  orderKey,
  packageTypeId,
  containerIdx,
  children,
  colorCode,
  isOver,
  containerItems = [],
}) {
  const id = `drop-${orderKey}__${packageTypeId}__${containerIdx}`;
  const { setNodeRef, isOver: over } = useDroppable({
    id,
    data: { orderKey, packageTypeId, containerIdx },
  });
  const active = isOver ?? over;
  const crateCount = getContainerCrateCount(containerItems);
  const itemQty = getContainerItemQty(containerItems);
  const hasItems = containerItems.length > 0;

  return (
    <Box
      sx={{
        mb: 1,
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: active ? `${colorCode}55` : `${colorCode}30`,
        bgcolor: active ? `${colorCode}12` : `${colorCode}06`,
        overflow: 'hidden',
      }}
    >
      {hasItems && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            px: 1,
            py: 0.5,
            bgcolor: `${colorCode}14`,
            borderBottom: '1px solid',
            borderColor: `${colorCode}25`,
          }}
        >
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, color: colorCode, fontSize: '0.7rem' }}
          >
            Crate group {containerIdx + 1}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PackingStatBadge
              icon={CategoryOutlinedIcon}
              value={itemQty}
              label="items"
              color="#1565C0"
              compact
            />
            <PackingStatBadge
              icon={Inventory2OutlinedIcon}
              value={crateCount}
              label="crates"
              color={colorCode}
              compact
            />
          </Box>
        </Box>
      )}
      <Box
        ref={setNodeRef}
        sx={{
          py: 0.5,
          px: 0.75,
          minHeight: hasItems ? 0 : 28,
          border: active ? `2px dashed ${colorCode}` : 'none',
          borderRadius: hasItems ? 0 : 1,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

function DroppablePackageCard({
  orderKey,
  packageTypeId,
  children,
  colorCode,
  isOver,
  onClick,
  ...cardProps
}) {
  const id = `drop-pkg-${orderKey}__${packageTypeId}`;
  const { setNodeRef, isOver: over } = useDroppable({
    id,
    data: { orderKey, packageTypeId, containerIdx: -1 },
  });
  const active = isOver ?? over;

  return (
    <Card
      ref={setNodeRef}
      variant="outlined"
      sx={{
        minWidth: 200,
        maxWidth: 320,
        border: `2px solid ${active ? colorCode : colorCode}`,
        borderRadius: 2,
        bgcolor: active ? `${colorCode}18` : `${colorCode}08`,
        cursor: 'pointer',
        '&:hover': { bgcolor: `${colorCode}15` },
        ...cardProps.sx,
      }}
      onClick={onClick}
      {...cardProps}
    >
      {children}
    </Card>
  );
}

/**
 * CaravanFresh tenant: Packing planning screen after ERP import.
 * Editable: drag-and-drop and Move to menu to reassign items between packages.
 */
const PackingPlanningScreen = ({
  tableData,
  erpMeta,
  masterData,
  branchData,
  defaultCustomerId,
  themeColors = {},
  shiftTimeMap = { MORNING: '06:00', EVENING: '16:00', NIGHT: '16:00' },
  toLocalUtcIso,
  onSave,
  onBack,
  uploading = false,
  uploadProgressMessage = '',
  uploadBatchIndex = 0,
  uploadBatchTotal = 0,
  hideHeaderActions = false,
  onHeaderStateChange,
}) => {
  const [packageDefinitions, setPackageDefinitions] = useState([]);
  const [productPackageDefinitions, setProductPackageDefinitions] = useState(
    []
  );
  const [loading, setLoading] = useState(true);
  const [expandedType, setExpandedType] = useState(null);
  const [branchViewMode, setBranchViewMode] = useState('grid');
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [editableByBranch, setEditableByBranch] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [pkgRes, prodPkgRes] = await Promise.all([
          getAllPackageTypes(),
          getAllProducts(),
        ]);

        if (!cancelled) {
          setPackageDefinitions(pkgRes?.content ?? []);
          setProductPackageDefinitions(prodPkgRes?.content ?? []);
        }
      } catch (e) {
        if (!cancelled) {
          setPackageDefinitions([]);
          setProductPackageDefinitions([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const rawData = useMemo(() => {
    if (!tableData || tableData.length < 2) return [];
    const headers = tableData[0];
    const ERP_META_FIELDS = [
      'orderDate',
      'deliveryDate',
      'restaurantName',
      'departmentName',
      'shiftName',
    ];
    return tableData
      .slice(1)
      .map((row) => {
        const obj = {};
        headers.forEach((h, i) => {
          obj[h] = row[i];
        });
        // Apply current erpMeta at plan time (meta is not kept in table rows on edit)
        ERP_META_FIELDS.forEach((field) => {
          if (erpMeta?.[field] !== undefined) {
            obj[field] = erpMeta[field];
          }
        });
        return obj;
      })
      .filter((obj) =>
        Object.values(obj).some((v) => v != null && String(v).trim() !== '')
      );
  }, [tableData, erpMeta]);

  const mergedRawData = useMemo(() => {
    return rawData.map((row) => {
      const shift = (
        row.shiftName ||
        row.routeScheduleTime ||
        erpMeta?.shiftName ||
        ''
      )
        .toString()
        .trim()
        .toUpperCase();
      const shiftTime = shiftTimeMap[shift] || '00:00';
      const r = {
        ...row,
        shiftName: shift || row.shiftName,
        routeScheduleTime: shift || row.routeScheduleTime || null,
      };
      if (row.orderDate) {
        r.orderDateTime = toLocalUtcIso
          ? toLocalUtcIso(
              row.orderDate?.toString().trim(),
              row.orderTime?.toString().trim() || shiftTime
            )
          : null;
      }
      const delDate = row.deliveryDate || row.deliveryDateFrom;
      if (delDate) {
        r.deliveryDateFrom = toLocalUtcIso
          ? toLocalUtcIso(
              delDate?.toString().trim(),
              row.deliveryTime?.toString().trim() || shiftTime
            )
          : delDate;
      }
      return r;
    });
  }, [
    rawData,
    shiftTimeMap,
    toLocalUtcIso,
    erpMeta?.shiftName,
    erpMeta?.orderDate,
    erpMeta?.deliveryDate,
  ]);

  const { ordersPayload: initialOrdersPayload, displayPlan } = useMemo(() => {
    if (!mergedRawData.length || !masterData?.length || !branchData?.length) {
      return { ordersPayload: [], displayPlan: { byBranch: [] } };
    }
    return planPackingFromImportedRows(
      mergedRawData,
      packageDefinitions,
      productPackageDefinitions,
      masterData,
      branchData,
      defaultCustomerId
    );
  }, [
    mergedRawData,
    packageDefinitions,
    productPackageDefinitions,
    masterData,
    branchData,
    defaultCustomerId,
  ]);

  useEffect(() => {
    const byBranch = displayPlan?.byBranch ?? [];
    if (byBranch.length) {
      setEditableByBranch(byBranch.map(deepCloneBranchPlan));
    }
  }, [displayPlan?.byBranch]);

  const effectiveOrdersPayload = useMemo(
    () =>
      buildOrdersPayloadFromEditablePlan(
        initialOrdersPayload,
        editableByBranch,
        masterData
      ),
    [initialOrdersPayload, editableByBranch, masterData]
  );

  const primaryColor = themeColors?.primary || '#053E7F';
  const byBranch = editableByBranch.length
    ? editableByBranch
    : displayPlan?.byBranch ?? [];
  const selectedBranchPlan = selectedBranch
    ? byBranch.find((b) => b.orderKey === selectedBranch)
    : null;
  const hasPlan = byBranch.length > 0;

  useEffect(() => {
    if (!onHeaderStateChange) return;
    onHeaderStateChange({
      canSave: hasPlan && effectiveOrdersPayload.length > 0,
      ordersPayload: effectiveOrdersPayload,
    });
  }, [hasPlan, effectiveOrdersPayload, onHeaderStateChange]);

  const moveItem = useCallback(
    (
      orderKey,
      fromPackageTypeId,
      fromContainerIdx,
      fromItemIdx,
      toPackageTypeId,
      toContainerIdx = -1
    ) => {
      setEditableByBranch((prev) => {
        const next = prev.map((branch) => {
          if (branch.orderKey !== orderKey) return branch;
          const branchCopy = deepCloneBranchPlan(branch);
          const fromGroup = branchCopy.byPackageType.find(
            (g) =>
              String(g.packageTypeId ?? g.type) === String(fromPackageTypeId)
          );
          const toGroup = branchCopy.byPackageType.find(
            (g) => String(g.packageTypeId ?? g.type) === String(toPackageTypeId)
          );
          if (!fromGroup || !toGroup) return branchCopy;

          const item = fromGroup.containers[fromContainerIdx]?.[fromItemIdx];
          if (!item) return branchCopy;

          const sameGroup =
            String(fromPackageTypeId) === String(toPackageTypeId);
          fromGroup.containers[fromContainerIdx] = fromGroup.containers[
            fromContainerIdx
          ].filter((_, i) => i !== fromItemIdx);
          const removedContainer =
            fromGroup.containers[fromContainerIdx].length === 0;
          if (removedContainer) {
            fromGroup.containers.splice(fromContainerIdx, 1);
          }
          let targetContainerIdx = toContainerIdx;
          if (sameGroup) {
            if (toContainerIdx === fromContainerIdx) targetContainerIdx = -1;
            else if (removedContainer && toContainerIdx > fromContainerIdx)
              targetContainerIdx = toContainerIdx - 1;
          }
          if (
            targetContainerIdx >= 0 &&
            toGroup.containers[targetContainerIdx]
          ) {
            toGroup.containers[targetContainerIdx].push(item);
          } else {
            toGroup.containers.push([item]);
          }

          // ✅ Recalculate totalContainers for both groups
          [fromGroup, toGroup].forEach((g) => {
            let total = 0;
            (g.containers || []).forEach((c) => {
              (c || []).forEach((it) => {
                total += Math.ceil(
                  (it.quantity || 0) / (it.qtyPerPackage || 1)
                );
              });
            });
            g.totalContainers = total;
          });

          return branchCopy;
        });
        return next;
      });
    },
    []
  );

  const handleDragEnd = useCallback(
    (event) => {
      const { active, over } = event;
      if (!over) return;
      const dragId = active.id;
      const overId = over.id;
      if (typeof dragId !== 'string' || typeof overId !== 'string') return;

      const dragParts = dragId.split('__');
      const isItemDrag = dragId.startsWith('item-') && dragParts.length >= 4;
      const overParts = overId.startsWith('drop-pkg-')
        ? overId.replace(/^drop-pkg-/, '').split('__')
        : overId.startsWith('drop-')
        ? overId.replace(/^drop-/, '').split('__')
        : [];
      if (!isItemDrag || overParts.length < 2) return;

      const orderKey = dragParts[0].replace(/^item-/, '');
      const fromPkgId = dragParts[1];
      const fromContainerIdx = parseInt(dragParts[2], 10);
      const fromItemIdx = parseInt(dragParts[3], 10);

      const toOrderKey = overParts[0];
      const toPkgId = overParts[1];
      if (toOrderKey !== orderKey) return;

      if (overId.startsWith('drop-pkg-')) {
        moveItem(
          orderKey,
          fromPkgId,
          fromContainerIdx,
          fromItemIdx,
          toPkgId,
          -1
        );
      } else {
        const toContainerIdx =
          overParts.length >= 3 ? parseInt(overParts[2], 10) : -1;
        moveItem(
          orderKey,
          fromPkgId,
          fromContainerIdx,
          fromItemIdx,
          toPkgId,
          toContainerIdx
        );
      }
    },
    [moveItem]
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        py={4}
        gap={2}
      >
        <CircularProgress sx={{ color: primaryColor }} />
        <Typography variant="body2" color="text.secondary">
          Loading package definitions…
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        flexWrap="wrap"
        gap={1}
      >
        <Typography variant="subtitle1" fontWeight={600}>
          {selectedBranchPlan
            ? `${formatBranchNameForDisplay(
                selectedBranchPlan.branchName
              )} – Packaging plan`
            : 'Packaging plan by branch'}
        </Typography>
        {!hideHeaderActions && (
          <Box display="flex" gap={1}>
            {selectedBranchPlan ? (
              <Button
                variant="outlined"
                size="small"
                startIcon={<ArrowBackIcon />}
                onClick={() => {
                  setSelectedBranch(null);
                  setExpandedType(null);
                }}
              >
                All branches
              </Button>
            ) : (
              <Button variant="outlined" size="small" onClick={onBack}>
                Back
              </Button>
            )}
            <LoadingButton
              variant="contained"
              onClick={() => onSave(effectiveOrdersPayload)}
              disabled={!hasPlan || effectiveOrdersPayload.length === 0}
              loading={uploading}
              loadingText={uploadProgressMessage || 'Saving…'}
              sx={{
                backgroundColor: primaryColor,
                '&:hover': {
                  backgroundColor: themeColors?.primaryDark || primaryColor,
                },
              }}
            >
              Save orders
            </LoadingButton>
          </Box>
        )}
        {hideHeaderActions && selectedBranchPlan && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<ArrowBackIcon />}
            onClick={() => {
              setSelectedBranch(null);
              setExpandedType(null);
            }}
          >
            All branches
          </Button>
        )}
      </Box>

      <ErpUploadProgressBanner
        uploading={uploading}
        message={uploadProgressMessage}
        batchIndex={uploadBatchIndex}
        batchTotal={uploadBatchTotal}
      />

      {!hasPlan ? (
        <Typography variant="body2" color="text.secondary">
          No packing plan could be generated. Check that imported rows have
          valid branch and product.
        </Typography>
      ) : selectedBranchPlan ? (
        <>
          <Box mb={2} display="flex" alignItems="center" gap={1}>
            <LocalShippingIcon sx={{ color: primaryColor, fontSize: 20 }} />
            <Typography variant="body2" color="text.secondary">
              Drag items between packages or use Move to reassign. Click a card
              to expand.
            </Typography>
          </Box>
          <DndContext onDragEnd={handleDragEnd} sensors={sensors}>
            <Box display="flex" flexWrap="wrap" gap={2}>
              {(selectedBranchPlan.byPackageType || []).map((group) => {
                const typeKey = String(group.packageTypeId ?? group.type);
                const isExpanded = expandedType === typeKey;
                const packageCount =
                  group.totalContainers || group.containers?.length || 0;
                const groupItemQty = (group.containers || []).reduce(
                  (sum, container) => sum + getContainerItemQty(container),
                  0
                );
                const otherPackageTypes = (
                  selectedBranchPlan.byPackageType || []
                ).filter((g) => String(g.packageTypeId ?? g.type) !== typeKey);

                return (
                  <DroppablePackageCard
                    key={typeKey}
                    orderKey={selectedBranchPlan.orderKey}
                    packageTypeId={group.packageTypeId}
                    colorCode={group.colorCode ?? '#757575'}
                    onClick={(e) => {
                      if (
                        e.target.closest('[role="button"]') ||
                        e.target.closest('[data-droppable]')
                      )
                        return;
                      setExpandedType(isExpanded ? null : typeKey);
                    }}
                  >
                    <CardContent>
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        flexWrap="wrap"
                        gap={0.5}
                      >
                        <Box
                          display="flex"
                          alignItems="baseline"
                          gap={1}
                          flexWrap="wrap"
                        >
                          <Typography
                            variant="subtitle2"
                            fontWeight={600}
                            sx={{ color: group.colorCode }}
                          >
                            {group.displayName || group.type}
                          </Typography>
                          <Box
                            sx={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              gap: 0.5,
                            }}
                          >
                            <PackingStatBadge
                              icon={Inventory2OutlinedIcon}
                              value={packageCount}
                              label="crates"
                              color={group.colorCode}
                            />
                            <PackingStatBadge
                              icon={CategoryOutlinedIcon}
                              value={groupItemQty}
                              label="items"
                              color="#1565C0"
                            />
                          </Box>
                        </Box>
                        <IconButton
                          size="small"
                          aria-label={isExpanded ? 'Collapse' : 'Expand'}
                        >
                          {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Box>

                      <Collapse in={isExpanded}>
                        <Box mt={1} pt={1} borderTop={1} borderColor="divider">
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            Items inside (drag or use Move to reassign):
                          </Typography>
                          {group.containers?.map((containerItems, idx) => (
                            <DroppableContainer
                              key={idx}
                              orderKey={selectedBranchPlan.orderKey}
                              packageTypeId={group.packageTypeId}
                              containerIdx={idx}
                              colorCode={group.colorCode ?? '#757575'}
                              containerItems={containerItems}
                            >
                              {(containerItems || []).map((item, i) => (
                                <DraggablePackingItem
                                  key={`${idx}-${i}-${item.productName}`}
                                  orderKey={selectedBranchPlan.orderKey}
                                  packageTypeId={group.packageTypeId}
                                  containerIdx={idx}
                                  itemIdx={i}
                                  item={item}
                                  colorCode={group.colorCode}
                                  otherPackageTypes={otherPackageTypes}
                                  onMoveToPackage={(
                                    fromPkg,
                                    fromC,
                                    fromI,
                                    toPkg
                                  ) =>
                                    moveItem(
                                      selectedBranchPlan.orderKey,
                                      fromPkg,
                                      fromC,
                                      fromI,
                                      toPkg,
                                      -1
                                    )
                                  }
                                />
                              ))}
                            </DroppableContainer>
                          ))}
                        </Box>
                      </Collapse>
                    </CardContent>
                  </DroppablePackageCard>
                );
              })}
            </Box>
          </DndContext>
        </>
      ) : (
        <>
          <Box
            mb={2}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            gap={1}
            flexWrap="wrap"
          >
            <Box display="flex" alignItems="center" gap={1}>
              <StorefrontIcon sx={{ color: primaryColor, fontSize: 20 }} />
              <Typography variant="body2" color="text.secondary">
                Click a branch to view and edit its packaging plan
              </Typography>
            </Box>
            <ToggleButtonGroup
              value={branchViewMode}
              exclusive
              size="small"
              onChange={(_, nextMode) => {
                if (nextMode) setBranchViewMode(nextMode);
              }}
              aria-label="Branch view mode"
            >
              <ToggleButton value="list" aria-label="List view">
                <FormatListBulletedIcon fontSize="small" />
              </ToggleButton>
              <ToggleButton value="grid" aria-label="Cards view">
                <GridViewIcon fontSize="small" />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {branchViewMode === 'grid' ? (
            <Grid container spacing={2}>
              {byBranch.map((branch) => {
                const { packageTypes, totalCrates, totalItems } =
                  getBranchPlanSummary(branch);

                return (
                  <Grid item xs={12} sm={6} md={4} key={branch.orderKey}>
                    <Card
                      variant="outlined"
                      sx={{
                        height: '100%',
                        cursor: 'pointer',
                        border: `2px solid ${primaryColor}30`,
                        borderRadius: 2,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          borderColor: primaryColor,
                          boxShadow: `0 4px 12px ${primaryColor}25`,
                          bgcolor: `${primaryColor}08`,
                        },
                      }}
                      onClick={() => setSelectedBranch(branch.orderKey)}
                    >
                      <CardContent>
                        <Box display="flex" alignItems="flex-start" gap={1.5}>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 2,
                              bgcolor: `${primaryColor}20`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <StorefrontIcon
                              sx={{ color: primaryColor, fontSize: 24 }}
                            />
                          </Box>
                          <Box flex={1} minWidth={0}>
                            <Typography
                              variant="subtitle1"
                              fontWeight={700}
                              noWrap
                              title={formatBranchNameForDisplay(
                                branch.branchName
                              )}
                            >
                              {formatBranchNameForDisplay(branch.branchName)}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              sx={{ mt: 0.25 }}
                            >
                              Delivery:{' '}
                              {formatBranchDeliveryDate(branch.deliveryDateFrom)}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              <BranchPackageBadges packageTypes={packageTypes} />
                            </Box>
                            <Box
                              sx={{
                                mt: 1.25,
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                gap: 1,
                              }}
                            >
                              <PackingStatBadge
                                icon={Inventory2OutlinedIcon}
                                value={totalCrates}
                                label="crates"
                                color={primaryColor}
                              />
                              <PackingStatBadge
                                icon={CategoryOutlinedIcon}
                                value={totalItems}
                                label="items"
                                color="#1565C0"
                              />
                            </Box>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          ) : (
            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell sx={{ fontWeight: 700 }}>Branch</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Delivery</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Packages</TableCell>
                    <TableCell sx={{ fontWeight: 700 }} align="right">
                      Crates
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }} align="right">
                      Items
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700 }} align="center" width={72}>
                      Open
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {byBranch.map((branch) => {
                    const { packageTypes, totalCrates, totalItems } =
                      getBranchPlanSummary(branch);

                    return (
                      <TableRow
                        key={branch.orderKey}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => setSelectedBranch(branch.orderKey)}
                      >
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <StorefrontIcon
                              sx={{ color: primaryColor, fontSize: 18 }}
                            />
                            <Typography variant="body2" fontWeight={600}>
                              {formatBranchNameForDisplay(branch.branchName)}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatBranchDeliveryDate(branch.deliveryDateFrom)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <BranchPackageBadges
                            packageTypes={packageTypes}
                            compact
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={700}>
                            {totalCrates}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={700}>
                            {totalItems}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            aria-label="Open branch packaging plan"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBranch(branch.orderKey);
                            }}
                          >
                            <ChevronRightIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}
    </Box>
  );
};

export default PackingPlanningScreen;
