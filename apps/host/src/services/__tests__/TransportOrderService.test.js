import { getTransportOrders, getRecentTransportOrders } from '../TransportOrderService';

// Mock the coreApiClient
jest.mock('@tms/shared', () => ({
  coreApiClient: {
    get: jest.fn()
  }
}));

import { coreApiClient } from '@tms/shared';

describe('TransportOrderService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getTransportOrders', () => {
    it('should fetch transport orders with default parameters', async () => {
      const mockResponse = {
        data: {
          content: [
            {
              id: 1,
              orderNo: 'TO-001',
              customerName: 'Test Customer',
              status: 'PENDING',
              priority: 'HIGH',
              branchName: 'Test Branch',
              createdAt: '2024-01-15T10:00:00Z'
            }
          ],
          totalElements: 1,
          totalPages: 1,
          number: 0,
          size: 10
        }
      };

      coreApiClient.get.mockResolvedValue(mockResponse);

      const result = await getTransportOrders();

      expect(coreApiClient.get).toHaveBeenCalledWith('/transport-orders', {
        params: {
          page: 0,
          size: 10,
          sort: 'createdAt,desc'
        }
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should fetch transport orders with custom parameters', async () => {
      const mockResponse = {
        data: {
          content: [],
          totalElements: 0,
          totalPages: 0,
          number: 0,
          size: 5
        }
      };

      coreApiClient.get.mockResolvedValue(mockResponse);

      const result = await getTransportOrders({
        page: 1,
        size: 5,
        sort: 'id,asc',
        status: 'PENDING'
      });

      expect(coreApiClient.get).toHaveBeenCalledWith('/transport-orders', {
        params: {
          page: 1,
          size: 5,
          sort: 'id,asc',
          status: 'PENDING'
        }
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should handle API errors', async () => {
      const error = new Error('API Error');
      coreApiClient.get.mockRejectedValue(error);

      await expect(getTransportOrders()).rejects.toThrow('API Error');
    });
  });

  describe('getRecentTransportOrders', () => {
    it('should fetch recent transport orders with default limit', async () => {
      const mockResponse = {
        data: {
          content: [
            {
              id: 1,
              orderNo: 'TO-001',
              customerName: 'Test Customer',
              status: 'PENDING',
              priority: 'HIGH',
              branchName: 'Test Branch',
              createdAt: '2024-01-15T10:00:00Z'
            }
          ],
          totalElements: 1,
          totalPages: 1,
          number: 0,
          size: 10
        }
      };

      coreApiClient.get.mockResolvedValue(mockResponse);

      const result = await getRecentTransportOrders();

      expect(coreApiClient.get).toHaveBeenCalledWith('/transport-orders', {
        params: {
          page: 0,
          size: 10,
          sort: 'createdAt,desc'
        }
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should fetch recent transport orders with custom limit', async () => {
      const mockResponse = {
        data: {
          content: [],
          totalElements: 0,
          totalPages: 0,
          number: 0,
          size: 5
        }
      };

      coreApiClient.get.mockResolvedValue(mockResponse);

      const result = await getRecentTransportOrders({ limit: 5 });

      expect(coreApiClient.get).toHaveBeenCalledWith('/transport-orders', {
        params: {
          page: 0,
          size: 5,
          sort: 'createdAt,desc'
        }
      });
      expect(result).toEqual(mockResponse.data);
    });
  });
});
