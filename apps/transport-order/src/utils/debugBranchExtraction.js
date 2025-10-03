/**
 * Debug utility to test branch extraction from different route structures
 */

export const debugBranchExtraction = (route) => {
  console.log('=== DEBUGGING BRANCH EXTRACTION ===');
  console.log('Route object:', route);
  
  let routeBranches = [];
  let source = '';
  
  // Try different locations for branch data
  if (route.branches && Array.isArray(route.branches) && route.branches.length > 0) {
    routeBranches = route.branches;
    source = 'route.branches';
  } else if (route.branchLocations && Array.isArray(route.branchLocations) && route.branchLocations.length > 0) {
    routeBranches = route.branchLocations;
    source = 'route.branchLocations';
  } else if (route.transportJobDTO?.branches && Array.isArray(route.transportJobDTO.branches) && route.transportJobDTO.branches.length > 0) {
    routeBranches = route.transportJobDTO.branches;
    source = 'route.transportJobDTO.branches';
  } else if (route.transportJobDTO?.branchIDs && Array.isArray(route.transportJobDTO.branchIDs) && route.transportJobDTO.branchIDs.length > 0) {
    // If we have branch IDs but no branch objects, create minimal branch objects
    routeBranches = route.transportJobDTO.branchIDs.map((branchId, index) => ({
      id: branchId,
      branchId: branchId,
      branchName: route.transportJobDTO.branchNames?.[index] || `Branch ${branchId}`
    }));
    source = 'route.transportJobDTO.branchIDs (converted)';
  }
  
  // Extract branch IDs for order matching
  const branchIds = routeBranches.map(branch => {
    return branch.id || branch.branchId || branch.deliveryLocationId;
  }).filter(Boolean);
  
  console.log('Source:', source);
  console.log('Extracted branches:', routeBranches);
  console.log('Extracted branch IDs:', branchIds);
  console.log('=== END BRANCH EXTRACTION DEBUG ===');
  
  return { routeBranches, branchIds, source };
};