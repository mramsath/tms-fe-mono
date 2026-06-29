import React, { Suspense, useEffect, useState } from 'react';
import {
  getBusinessTypeByTenantId,
  isRouteAllowed,
  resolveMenuRouteKey,
  PageLoader,
  getTenantComponentType,
  getTenantColors,
} from '@tms/shared';
import NotificationsPage from '../pages/NotificationsPage';
import Dashboard from '../pages/Dashboard';
import VehicleTrackingPage from '../pages/VehicleTrackingPage';
import VehicleMonitoringPage from '../pages/VehicleMonitoringPage';
import UnassignedResourcesPage from '../pages/UnassignedResourcesPage';
import BranchGeofencesPage from '../pages/BranchGeofencesPage';
import SettingsPage from '../pages/SettingsPage';
import ProfilePage from '../pages/ProfilePage';
import SetupPage from '../pages/SetupPage';
import SetupParametersPage from '../pages/setup-parameters/SetupParametersPage';
import AdminCreateUser from '../users/AdminCreateUser';
import UsersPage from '../users/UsersPage';
import BranchManagersPage from '../users/BranchManagersPage';
import TenantPage from '../tenants/TenantPage';
import BusinessTypePage from '../business-types/BusinessTypePage';
import UITypePage from '../ui-types/UITypePage';
import UIComponentPage from '../ui-components/UIComponentPage';
import WebSocketTest from '../websocket/WebSocketTest';
import WialonTriggerCreator from '../WialonTriggerCreator/WialonTriggerCreator';
// Remote component imports
const RemoteDriverPage = React.lazy(() =>
  import('mfe_driver/DriverPage').catch(() => {
    return {
      default: () => <div>Driver Page not found, please try again.</div>,
    };
  })
);

const RemoteCustomerPage = React.lazy(() =>
  import('mfe_customer/Branches').catch(() => {
    return {
      default: () => <div>Customer Page not found, please try again.</div>,
    };
  })
);

const RemoteBranchV2Page = React.lazy(() =>
  import('mfe_customer/BranchV2Page').catch(() => {
    return {
      default: () => <div>Customer Page not found, please try again.</div>,
    };
  })
);

const RemoteEntityPage = React.lazy(() =>
  import('mfe_customer/Entities').catch(() => {
    return {
      default: () => <div>Entities Page not found, please try again.</div>,
    };
  })
);

const RemoteEntityV2Page = React.lazy(() =>
  import('mfe_customer/EntitiesV2Page').catch(() => {
    return {
      default: () => <div>Entities Page not found, please try again.</div>,
    };
  })
);

const RemoteVehiclePage = React.lazy(() =>
  import('mfe_vehicle/VehiclePage').catch(() => {
    return {
      default: () => <div>Vehicle Page not found, please try again.</div>,
    };
  })
);

const RemoteVehiclePageV2 = React.lazy(() =>
  import('mfe_vehicle/VehiclePageV2').catch(() => {
    return {
      default: () => <div>Vehicle Page V2 not found, please try again.</div>,
    };
  })
);

const RemoteItemPage = React.lazy(() =>
  import('mfe_transport_order/ProductPage').catch(() => {
    return { default: () => <div>Item Page not found, please try again.</div> };
  })
);

const RemoteCategoryPage = React.lazy(() =>
  import('mfe_transport_order/CategoryPage').catch(() => {
    return {
      default: () => <div>Category Page not found, please try again.</div>,
    };
  })
);

const RemoteItemPageV2 = React.lazy(() =>
  import('mfe_transport_order/ProductPageV2').catch(() => {
    return { default: () => <div>Item Page not found, please try again.</div> };
  })
);

const RemoteCategoryPageV2 = React.lazy(() =>
  import('mfe_transport_order/CategoryPageV2').catch(() => {
    return {
      default: () => <div>Category Page not found, please try again.</div>,
    };
  })
);

const RemotePackagePage = React.lazy(() =>
  import('mfe_transport_order/PackageType').catch(() => {
    return {
      default: () => <div>Package Page not found, please try again.</div>,
    };
  })
);

const RemoteWarehousePage = React.lazy(() =>
  import('mfe_transport_order/WarehousePage').catch(() => {
    return {
      default: () => <div>Warehouse Page not found, please try again.</div>,
    };
  })
);

const RemoteRoutePage = React.lazy(() =>
  import('mfe_transport_order/RoutePage').catch(() => {
    return {
      default: () => <div>Route Page not found, please try again.</div>,
    };
  })
);

const RemoteTransportOrderPage = React.lazy(() =>
  import('mfe_transport_order/TransportOrderPage').catch(() => {
    return {
      default: () => (
        <div>Transport Order Page not found, please try again.</div>
      ),
    };
  })
);

const RemoteTransportOrderV2Page = React.lazy(() =>
  import('mfe_transport_order/TransportOrderV2Page').catch(() => {
    return {
      default: () => (
        <div>Transport Order Page not found, please try again.</div>
      ),
    };
  })
);

const RemoteTransportJobPageBt1 = React.lazy(() =>
  import('mfe_transport_order/TransportJobPage_bt1').catch(() => {
    return {
      default: () => <div>Transport Job Page not found, please try again.</div>,
    };
  })
);

const RemoteTransportJobPageBt2 = React.lazy(() =>
  import('mfe_transport_order/TransportJobPage_bt2').catch(() => {
    return {
      default: () => <div>Transport Job Page not found, please try again.</div>,
    };
  })
);

const RemoteTransportJobStatusPageBt1 = React.lazy(() =>
  import('mfe_transport_order/TransportJobStatusPage_bt1').catch(() => {
    return {
      default: () => (
        <div>Transport Job Status Page not found, please try again.</div>
      ),
    };
  })
);

const RemoteTransportJobStatusPageBt2 = React.lazy(() =>
  import('mfe_transport_order/TransportJobStatusPage_bt2').catch(() => {
    return {
      default: () => (
        <div>Transport Job Status Page not found, please try again.</div>
      ),
    };
  })
);

const RemoteNewLoadScreen = React.lazy(() =>
  import('mfe_transport_order/NewLoadScreen').catch(() => {
    return {
      default: () => <div>New Load Screen not found, please try again.</div>,
    };
  })
);

const RemoteDeliveryUpdateScreen = React.lazy(() =>
  import('mfe_transport_order/DeliveryUpdateScreen').catch(() => {
    return {
      default: () => (
        <div>Delivery Update Screen not found, please try again.</div>
      ),
    };
  })
);

const RemoteFactoryExitUpdateScreen = React.lazy(() =>
  import('mfe_transport_order/FactoryExitUpdateScreen').catch(() => {
    return {
      default: () => (
        <div>Factory Exit Update Screen not found, please try again.</div>
      ),
    };
  })
);

const RemoteBranchManagerUpdateScreen = React.lazy(() =>
  import('mfe_transport_order/BranchManagerUpdateScreen').catch(() => {
    return {
      default: () => (
        <div>Branch Manager Update Screen not found, please try again.</div>
      ),
    };
  })
);

const RemoteClearVehicleAllocation = React.lazy(() =>
  import('mfe_vehicle/ClearVehicleAllocation').catch(() => {
    return {
      default: () => (
        <div>
          Clear Vehicle Allocation component not found, please try again.
        </div>
      ),
    };
  })
);

const ContentRenderer = ({ activeMenuItem, token, keycloak, userInfo }) => {
  // const [businessType, setBusinessType] = useState(null);
  // const [businessTypeLoading, setBusinessTypeLoading] = useState(false);
  // const [businessTypeError, setBusinessTypeError] = useState(null);

  const route = resolveMenuRouteKey(activeMenuItem);
  const tenantId = userInfo?.tenantId;
  // Only check for 'standard' role if explicitly present, no fallback
  const foundRole = userInfo?.roles?.find((role) =>
    [
      'admin',
      'superadmin',
      'standard',
      'manager',
      'branchmanager',
      'user',
    ].includes(role?.toLowerCase?.())
  );
  // Fallback to 'standard' if authenticated but no role found
  const userRole = foundRole?.toLowerCase() || 'standard';

  // Helper function to get component type for a route
  const getComponentType = (routeName) => {
    if (tenantId) {
      return getTenantComponentType(tenantId, routeName);
    }
    return 'default';
  };

  // Normalize dynamic tabs (e.g., "Transport Job Status/load/:id") to static keys for routing below
  const lowerActive = (activeMenuItem || '').toLowerCase();
  let normalizedActive = activeMenuItem || 'Dashboard';

  // Handle case-insensitive matching for Branch Manager Update
  if (lowerActive === 'branch manager update') {
    normalizedActive = 'Branch Manager Update';
  }

  if (lowerActive === 'transport order' || lowerActive === 'transport orders') {
    normalizedActive = 'Transport Orders';
  }

  if (lowerActive === 'vehicle' || lowerActive === 'vehicles') {
    normalizedActive = 'Vehicles';
  }

  if (lowerActive === 'driver' || lowerActive === 'drivers') {
    normalizedActive = 'Drivers';
  }

  if (lowerActive === 'vehicle tracking') {
    normalizedActive = 'Vehicle Tracking';
  }

  if (lowerActive === 'vehicle monitoring') {
    normalizedActive = 'Vehicle Monitoring';
  }

  if (lowerActive === 'notifications') {
    normalizedActive = 'Notifications';
  }

  if (lowerActive === 'unassigned branches' || lowerActive === 'unassigned to routes') {
    normalizedActive = 'Unassigned Branches';
  }

  if (
    route === 'unassigned-branches' ||
    lowerActive === 'unassigned-branches'
  ) {
    normalizedActive = 'Unassigned Branches';
  }

  if (
    lowerActive === 'branch managers' ||
    route === 'branch-managers' ||
    lowerActive === 'branch-managers'
  ) {
    normalizedActive = 'Branch Managers';
  }

  if (
    lowerActive === 'unassigned vehicles' ||
    lowerActive === 'unassigned vehicles (today)' ||
    lowerActive === 'unassigned vehicles today' ||
    lowerActive === 'vehicle allocations' ||
    lowerActive === 'vehicle allocation' ||
    lowerActive === 'unassigned today' ||
    route === 'unassigned-vehicles' ||
    lowerActive === 'unassigned-vehicles'
  ) {
    normalizedActive = 'Vehicle Allocations';
  }

  if (
    lowerActive === 'unassigned drivers' ||
    lowerActive === 'unassigned drivers (today)' ||
    lowerActive === 'unassigned drivers today' ||
    lowerActive === 'driver allocation' ||
    lowerActive === 'driver allocations' ||
    route === 'unassigned-drivers' ||
    lowerActive === 'unassigned-drivers'
  ) {
    normalizedActive = 'Driver Allocation';
  }

  if (
    lowerActive === 'wialon geofences' ||
    lowerActive === 'branch geofences' ||
    route === 'wialon-geofences' ||
    route === 'branch-geofences' ||
    lowerActive === 'wialon-geofences' ||
    lowerActive === 'branch-geofences'
  ) {
    normalizedActive = 'Wialon Geofences';
  }

  if (
    lowerActive === 'transport job planning' ||
    lowerActive === 'transport jobs planning' ||
    lowerActive === 'jobs planning' ||
    lowerActive === 'job planning' ||
    lowerActive === 'transport jobs' ||
    lowerActive === 'transport job'
  ) {
    normalizedActive = 'Jobs Planning';
  }

  if (lowerActive.startsWith('job tracking/load')) {
    normalizedActive = 'Job Tracking/load';
  }
  if (lowerActive.startsWith('job tracking/new-load')) {
    normalizedActive = 'Job Tracking/new-load';
  }

  // Fetch business type when component mounts or userInfo.tenantId changes
  // useEffect(() => {
  //   const fetchBusinessType = async () => {
  //     if (!userInfo?.tenantId) return;

  //     setBusinessTypeLoading(true);
  //     setBusinessTypeError(null);

  //     try {
  //       const data = await getBusinessTypeByTenantId(userInfo.tenantId);
  //       setBusinessType(data);
  //     } catch (error) {
  //       setBusinessTypeError(error.message || 'Failed to fetch business type');
  //       console.error('Error fetching business type:', error);
  //     } finally {
  //       setBusinessTypeLoading(false);
  //     }
  //   };

  //   fetchBusinessType();
  // }, [userInfo?.tenantId]);

  const tenantColors = getTenantColors(userInfo?.tenantId);

  const loadingFallback = (
    <PageLoader
      message="Loading..."
      variant="dotted-circle"
      size={60}
      color={tenantColors.primary || '#053E7F'}
      height="100%"
      backgroundColor="transparent"
    />
  );

  // Show loading while userInfo is being populated
  if (!userInfo?.tenantId) {
    return loadingFallback;
  }

  // Simple tenant + role check
  // Only allow access if user has a valid role (admin, superadmin, or standard)
  const isAllowed =
    tenantId && userRole && isRouteAllowed(tenantId, userRole, route);

  if (!isAllowed) {
    console.warn(
      `[AUTH ERROR] Unauthorized access attempt: Route: ${route}, Tenant: ${tenantId}, Role: ${userRole}`
    );
    console.log('[AUTH ERROR] Full User Info:', userInfo);

    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#d32f2f' }}>
        <h2 style={{ marginBottom: '10px' }}>Unauthorized Access</h2>
        <div
          style={{
            fontSize: '14px',
            color: '#666',
            marginTop: '20px',
            borderTop: '1px solid #eee',
            paddingTop: '20px',
          }}
        >
          <strong>Debug Info:</strong>
          <div style={{ marginTop: '10px' }}>Route: {route}</div>
          <div>Tenant: {tenantId}</div>
          <div>Role: {userRole}</div>
          <div>Email: {userInfo?.email}</div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (normalizedActive) {
      case 'Dashboard':
        return <Dashboard userInfo={userInfo} />;

      case 'Vehicle Tracking':
        return <VehicleTrackingPage userInfo={userInfo} />;

      case 'Vehicle Monitoring':
        return <VehicleMonitoringPage userInfo={userInfo} />;
      case 'Unassigned Branches':
        return <UnassignedResourcesPage type="branches" userInfo={userInfo} />;
      case 'Vehicle Allocations':
        return <UnassignedResourcesPage type="vehicles" userInfo={userInfo} />;
      case 'Driver Allocation':
        return <UnassignedResourcesPage type="drivers" userInfo={userInfo} />;
      case 'Wialon Geofences':
      case 'Branch Geofences':
        return <BranchGeofencesPage userInfo={userInfo} />;
      case 'Branch Managers':
        return <BranchManagersPage userInfo={userInfo} />;
      case 'Notifications':
        return <NotificationsPage userInfo={userInfo} />;

      case 'WebSocket Test':
        return <WebSocketTest userInfo={userInfo} />;

      case 'Wialon Trigger Creator':
        return <WialonTriggerCreator />;
      // case 'Customer Branches':
      //   return (
      //     <Suspense fallback={loadingFallback}>
      //       <RemoteCustomerPage token={token} keycloak={keycloak} />
      //     </Suspense>
      //   );
      case 'Customer Branches':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('customers') === 'v2' ? (
              <RemoteBranchV2Page
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            ) : (
              <RemoteCustomerPage
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            )}
          </Suspense>
        );
      case 'Branches':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('customers') === 'v2' ? (
              <RemoteBranchV2Page
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            ) : (
              <RemoteCustomerPage
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            )}
          </Suspense>
        );
      case 'Customers':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('customers') === 'v2' ? (
              <RemoteEntityV2Page
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            ) : (
              <RemoteEntityPage
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            )}
          </Suspense>
        );
      case 'Users':
        return <UsersPage userInfo={userInfo} />;
      case 'Vehicles':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('vehicles') === 'v2' ? (
              <RemoteVehiclePageV2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            ) : (
              <RemoteVehiclePage
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            )}
          </Suspense>
        );
      case 'Drivers':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteDriverPage
              token={token}
              keycloak={keycloak}
              userEmail={userInfo.email}
              tenantId={userInfo.tenantId}
            />
          </Suspense>
        );
      case 'create-user':
        return <AdminCreateUser userInfo={userInfo} />;
      case 'Transport Orders':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('transport-orders') === 'v2' ? (
              <RemoteTransportOrderV2Page
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                onNavigateToJob={() => {
                  if (window.setActiveTab) {
                    window.setActiveTab('Transport Jobs');
                  }
                }}
              />
            ) : (
              <RemoteTransportOrderPage
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                onNavigateToJob={() => {
                  if (window.setActiveTab) {
                    window.setActiveTab('Transport Jobs');
                  }
                }}
              />
            )}
          </Suspense>
        );
      // case 'Transport Jobs':
      //   return (
      //     <Suspense fallback={loadingFallback}>
      //       {userInfo.email === 'caravanadmin@gmail.com' ? (
      //         <RemoteTransportJobPageBt2 token={token} keycloak={keycloak} />
      //       ) : (
      //         <RemoteTransportJobPageBt1 token={token} keycloak={keycloak} />
      //       )}
      //     </Suspense>
      //   );
      case 'Transport Job Planning':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('transportJobPlanning') === 'v2' ||
            getComponentType('transportJobs') === 'v2' ? (
              <RemoteTransportJobPageBt2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                onNavigateToJobStatus={() => {
                  if (window.setActiveTab) {
                    window.setActiveTab('Transport Job Status');
                  }
                }}
              />
            ) : (
              <RemoteTransportJobPageBt1
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                onNavigateToJobStatus={() => {
                  if (window.setActiveTab) {
                    window.setActiveTab('Transport Job Status');
                  }
                }}
              />
            )}
          </Suspense>
        );
      case 'Transport Job':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('transport-job') === 'v2' ? (
              <RemoteTransportJobPageBt2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                onNavigateToJobStatus={() => {
                  if (window.setActiveTab) {
                    window.setActiveTab('Job Tracking');
                  }
                }}
              />
            ) : (
              <RemoteTransportJobPageBt1
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                onNavigateToJobStatus={() => {
                  if (window.setActiveTab) {
                    window.setActiveTab('Transport Job Status');
                  }
                }}
              />
            )}
          </Suspense>
        );

      case 'Jobs Planning':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('transport-job') === 'v2' ? (
              <RemoteTransportJobPageBt2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                onNavigateToJobStatus={() => {
                  if (window.setActiveTab) {
                    window.setActiveTab('Job Tracking');
                  }
                }}
              />
            ) : (
              <RemoteTransportJobPageBt1
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                onNavigateToJobStatus={() => {
                  if (window.setActiveTab) {
                    window.setActiveTab('Transport Job Status');
                  }
                }}
              />
            )}
          </Suspense>
        );

      case 'Transport Job Status':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('transportJobStatus') === 'v2' ||
            getComponentType('jobTracking') === 'v2' ? (
              <RemoteTransportJobStatusPageBt2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            ) : (
              <RemoteTransportJobStatusPageBt1
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            )}
          </Suspense>
        );
      case 'Job Tracking':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('job-tracking') === 'v2' ? (
              <RemoteTransportJobStatusPageBt2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            ) : (
              <RemoteTransportJobStatusPageBt1
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            )}
          </Suspense>
        );
      case 'Job Tracking/load':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('job-tracking-load') === 'v2' ? (
              <RemoteTransportJobStatusPageBt2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                loadView={true}
              />
            ) : (
              <RemoteTransportJobStatusPageBt1
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
                loadView={true}
              />
            )}
          </Suspense>
        );
      case 'Job Tracking/new-load':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteNewLoadScreen userEmail={userInfo.email} />
          </Suspense>
        );
      case 'Delivery Update':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteDeliveryUpdateScreen userEmail={userInfo.email} />
          </Suspense>
        );
      case 'Factory Exit Update':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteFactoryExitUpdateScreen userEmail={userInfo.email} />
          </Suspense>
        );

      case 'Clear Vehicle Allocation':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteClearVehicleAllocation />
          </Suspense>
        );

      case 'Branch Manager Update':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteBranchManagerUpdateScreen
              userEmail={userInfo.email}
              branchName={userInfo.branchName}
              onBack={() => {
                if (window.setActiveTab) {
                  window.setActiveTab('Dashboard');
                }
              }}
            />
          </Suspense>
        );

      case 'Categories':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('categories') === 'v2' ? (
              <RemoteCategoryPageV2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            ) : (
              <RemoteCategoryPage
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            )}
          </Suspense>
        );
      case 'Items':
        return (
          <Suspense fallback={loadingFallback}>
            {getComponentType('items') === 'v2' ? (
              <RemoteItemPageV2
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            ) : (
              <RemoteItemPage
                token={token}
                keycloak={keycloak}
                userEmail={userInfo.email}
              />
            )}
          </Suspense>
        );
      case 'Packages':
        return (
          <Suspense fallback={loadingFallback}>
            <RemotePackagePage userInfo={userInfo} userEmail={userInfo.email} />
          </Suspense>
        );
      case 'Warehouses':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteWarehousePage
              token={token}
              keycloak={keycloak}
              userEmail={userInfo.email}
            />
          </Suspense>
        );
      case 'Routes':
        return (
          <Suspense fallback={loadingFallback}>
            <RemoteRoutePage
              token={token}
              keycloak={keycloak}
              userEmail={userInfo.email}
            />
          </Suspense>
        );
      case 'Tenant':
        return <TenantPage userInfo={userInfo} />;
      case 'business-types':
        return <BusinessTypePage userInfo={userInfo} />;
      case 'ui-types':
        return <UITypePage userInfo={userInfo} />;
      case 'ui-components':
        return <UIComponentPage userInfo={userInfo} />;
      case 'Settings':
        return (
          <Suspense fallback={loadingFallback}>
            <SettingsPage userInfo={userInfo} />
          </Suspense>
        );
      case 'Profile':
        return (
          <Suspense fallback={loadingFallback}>
            <ProfilePage userInfo={userInfo} />
          </Suspense>
        );
      case 'Setup':
        return (
          <Suspense fallback={loadingFallback}>
            <SetupPage userInfo={userInfo} />
          </Suspense>
        );
      // case 'setup':
      //   return (
      //     <Suspense fallback={loadingFallback}>
      //       <SetupPage userInfo={userInfo} />
      //     </Suspense>
      //   );
      case 'Parameters':
        return <SetupParametersPage userInfo={userInfo} />;
      default:
        return <Dashboard userInfo={userInfo} />;
    }
  };

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        overflow: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
      className="custom-scrollbar"
    >
      {renderContent()}
    </div>
  );
};

export default ContentRenderer;
