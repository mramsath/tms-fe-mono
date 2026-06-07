export const getMaintenanceDetail = (item) => {
  const isKm = item.unitType === 'KM' || item.kmLeft != null || item.kmOverdue != null;
  if (isKm) {
    if (item.status === 'OVERDUE' && item.kmOverdue != null) {
      return `${item.kmOverdue.toLocaleString()} km overdue`;
    }
    if (item.kmLeft != null) {
      return `${item.kmLeft.toLocaleString()} km left`;
    }
  }

  if (item.status === 'OVERDUE' && item.daysOverdue != null) {
    return `${item.daysOverdue} days overdue`;
  }
  if (item.daysLeft != null) {
    return `${item.daysLeft} days left`;
  }
  if (item.status === 'DUE_SOON' && item.daysOverdue != null) {
    return `Due in ${Math.abs(item.daysOverdue)} days`;
  }
  return 'Up to date';
};
