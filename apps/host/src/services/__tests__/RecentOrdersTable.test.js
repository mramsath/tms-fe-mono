import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import RecentOrdersTable from '../../components/main_content/RecentOrdersTable';

// Mock the TransportOrderService
jest.mock('../../services/TransportOrderService', () => ({
  getTransportOrders: jest.fn()
}));

import { getTransportOrders } from '../../services/TransportOrderService';

describe('RecentOrdersTable', () => {
  const mockUserEmail = 'test@example.com';
  
  const mockApiResponse = {
    content: [
      {
        id: 3005,
        customerName: "Caravan Fresh",
        orderStatus: "IN_PROGRESS",
        priority: "MEDIUM",
        branchName: "Gampaha 11000",
        createdAt: "2025-10-25T04:42:54.471119"
      },
      {
        id: 3004,
        customerName: "Caravan Fresh",
        orderStatus: "IN_PROGRESS",
        priority: "MEDIUM",
        branchName: "Wattala",
        createdAt: "2025-10-25T04:42:54.392323"
      }
    ],
    totalElements: 10,
    totalPages: 1,
    number: 0,
    size: 10,
    first: true,
    last: true
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render orders table with data', async () => {
    getTransportOrders.mockResolvedValue(mockApiResponse);

    render(<RecentOrdersTable userEmail={mockUserEmail} />);

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Order ID')).toBeInTheDocument();
      expect(screen.getByText('Customer')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
      expect(screen.getByText('Priority')).toBeInTheDocument();
      expect(screen.getByText('Branch')).toBeInTheDocument();
      expect(screen.getByText('Created')).toBeInTheDocument();
    });

    // Check if orders are displayed
    expect(screen.getByText('3005')).toBeInTheDocument();
    expect(screen.getByText('Caravan Fresh')).toBeInTheDocument();
    expect(screen.getByText('IN_PROGRESS')).toBeInTheDocument();
    expect(screen.getByText('MEDIUM')).toBeInTheDocument();
    expect(screen.getByText('Gampaha 11000')).toBeInTheDocument();
  });

  it('should show pagination when totalPages > 1', async () => {
    const multiPageResponse = {
      ...mockApiResponse,
      totalPages: 3,
      last: false
    };
    
    getTransportOrders.mockResolvedValue(multiPageResponse);

    render(<RecentOrdersTable userEmail={mockUserEmail} />);

    await waitFor(() => {
      expect(screen.getByText('Showing 1 to 10 of 10 orders')).toBeInTheDocument();
    });
  });

  it('should not show pagination when totalPages = 1', async () => {
    getTransportOrders.mockResolvedValue(mockApiResponse);

    render(<RecentOrdersTable userEmail={mockUserEmail} />);

    await waitFor(() => {
      expect(screen.queryByText('Showing 1 to 10 of 10 orders')).not.toBeInTheDocument();
    });
  });

  it('should handle API errors gracefully', async () => {
    getTransportOrders.mockRejectedValue(new Error('API Error'));

    render(<RecentOrdersTable userEmail={mockUserEmail} />);

    await waitFor(() => {
      expect(screen.getByText('API Error')).toBeInTheDocument();
    });
  });
});
