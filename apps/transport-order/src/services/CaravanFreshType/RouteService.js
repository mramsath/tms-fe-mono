import { createPaginationParams, coreApiClient, adminApiClient, getPaginatedContent } from "@tms/shared";
import { formatDateForAPI } from '../../utils/dateUtils';


export const getAllRoutes = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);

        // Add search parameter
        if (params.search) {
            queryParams.search = params.search;
        }

        // Add date range parameters
        if (params.startDate) {
            queryParams.startDate = params.startDate;
        }

        if (params.endDate) {
            queryParams.endDate = params.endDate;
        }

        // Add status parameter
        if (params.status) {
            queryParams.active = params.status;
        }

        const response = await coreApiClient.get('/routes', { params: queryParams });
        
        // Handle new response structure with routeDTOS and routeCountByStatusDTOS
        const data = response?.data || {};
        const routeDTOS = data.routeDTOS || {};
        const routeCountByStatusDTOS = data.routeCountByStatusDTOS || [];
        
        return {
            content: routeDTOS.content || [],
            totalElements: routeDTOS.totalElements || 0,
            currentPage: routeDTOS.number || 0,
            totalPages: routeDTOS.totalPages || 0,
            first: routeDTOS.first || false,
            last: routeDTOS.last || false,
            routeCountByStatusDTOS: routeCountByStatusDTOS
        };
    } catch (error) {
        console.error('Error fetching all routes:', error);
        throw error;
    }
};


export const getRoute = async (id) => {
    try {
        const response = await coreApiClient.get(`/routes/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching route:', error);
        throw error;
    }
}

export const updateTransportOrdersOfRoute = async (routeId, branches) => {
    try {
        const response = await coreApiClient.post(`/routes/${routeId}/branches`,  branches );
        return response.data;
    } catch (error) {
        console.error('Error updating branches of route:', error);
        throw error;
    }
}


export const getAllOutlets = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);

        // Add search parameter
        if (params.search) {
            queryParams.search = params.search;
        }

        // Add status parameter (PENDING, IN_PROGRESS, COMPLETED, CANCELLED) - optional
        if (params.status) {
            queryParams.status = params.status;
        }

        // Determine the date for the API path (backend expects LocalDate)
        let apiDate;
        if (params.selectedDate) {
            // Format as YYYY-MM-DD
            apiDate = formatDateForAPI(new Date(params.selectedDate));
        } else if (params.date) {
            // If date is provided as a string, use it directly or format it
            const dateObj = typeof params.date === 'string' ? new Date(params.date) : params.date;
            apiDate = formatDateForAPI(dateObj);
        } else {
            // Default to today's date
            apiDate = formatDateForAPI(new Date());
        }

        // Add time-based filtering parameters to align with UI filtering logic
        if (params.selectedDate && params.selectedTime) {
            const today = new Date();
            const selectedDate = new Date(params.selectedDate);
            const selectedDateString = formatDateForAPI(selectedDate);
            const todayString = formatDateForAPI(today);

            // If selected date is today, add time range filtering
            if (selectedDateString === todayString) {
                // Format selected time as HH:mm
                const startTime = `${String(params.selectedTime.getHours()).padStart(2, '0')}:${String(params.selectedTime.getMinutes()).padStart(2, '0')}`;
                const endTime = '23:00'; // End at 11:00 PM
                
                queryParams.startTime = startTime;
                queryParams.endTime = endTime;
            }
            // Note: For past or future dates, we rely on the date in the URL path
        }

        console.log('getAllOutlets - Request params:', queryParams);
        console.log('getAllOutlets - Original params:', params);
        console.log('getAllOutlets - API Date:', apiDate);
        
        const response = await coreApiClient.get(`/transport-orders/grouped-by-delivery-location/${apiDate}`, { params: queryParams });
        
        console.log('getAllOutlets - API Response:', response.data);
        console.log('getAllOutlets - Request URL:', response.config?.url);
        console.log('getAllOutlets - Full response object:', response);
        
        return response.data
    } catch (error) {
        console.error('Error fetching all outlets:', error);
        throw error;
    }
}



export const getAllBranches = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);

        // Add search parameter
        if (params.search) {
            queryParams.search = params.search;
        }

        const response = await adminApiClient.get('/branch-location', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all branches:', error);
        throw error;
    }
};

export const getAllVehicles = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);

        // Add search parameter
        if (params.search) {
            queryParams.search = params.search;
        }

        // Add status filter
        if (params.status && params.status !== 'All') {
            queryParams.status = params.status;
        }

        const response = await adminApiClient.get('/vehicles/unassigned-to-routes', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all vehicles:', error);
        throw error;
    }
};

// Get all vehicles including assigned ones (for vehicle change functionality)
export const getAllVehiclesIncludingAssigned = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);

        // Add search parameter
        if (params.search) {
            queryParams.search = params.search;
        }

        // Add status filter
        if (params.status && params.status !== 'All') {
            queryParams.status = params.status;
        }

        const response = await adminApiClient.get('/vehicles', { params: queryParams });
        return getPaginatedContent(response);
    } catch (error) {
        console.error('Error fetching all vehicles including assigned:', error);
        throw error;
    }
};

export const createRoute = async (routeData) => {
    try {
        const response = await coreApiClient.post('/routes', routeData);
        return response.data;
    } catch (error) {
        console.error('Error creating route:', error);
        throw error;
    }
};

export const updateRoute = async (routeId, routeData) => {
    try {
        const response = await coreApiClient.put(`/routes/${routeId}`, routeData);
        return response.data;
    } catch (error) {
        console.error('Error updating route:', error);
        throw error;
    }
};

export const createRouteSchedule = async (scheduleData) => {
    try {
        const response = await coreApiClient.post('/route-schedules', scheduleData);
        return response.data;
    } catch (error) {
        console.error('Error creating route schedule:', error);
        throw error;
    }
};

export const getAllRouteSchedules = async (params = {}) => {
    try {
        const queryParams = createPaginationParams(params);

        // Add search parameter
        if (params.search) {
            queryParams.search = params.search;
        }

        // Add date range parameters
        if (params.startDate) {
            queryParams.startDate = params.startDate;
        }

        if (params.endDate) {
            queryParams.endDate = params.endDate;
        }

        // Add route filter
        if (params.routeId) {
            queryParams.routeId = params.routeId;
        }

        const response = await coreApiClient.get('/route-schedules', { params: queryParams });
        console.log('getAllRouteSchedules - Raw API response:', response);
        console.log('getAllRouteSchedules - Response data:', response.data);
        
        // Check if response.data is already an array (not paginated)
        if (Array.isArray(response.data)) {
            console.log('getAllRouteSchedules - Response is array, returning directly:', response.data);
            return response.data;
        }
        
        // Otherwise use pagination handling
        const paginatedResult = getPaginatedContent(response);
        console.log('getAllRouteSchedules - Paginated result:', paginatedResult);
        return paginatedResult;
    } catch (error) {
        console.error('Error fetching route schedules:', error);
        throw error;
    }
};

export const getRouteSchedulesByDate = async (date) => {
    try {
        // Format date as YYYY-MM-DD using timezone-safe formatting
        const formattedDate = formatDateForAPI(date);

        const response = await coreApiClient.get('/route-schedules/by-date', { 
            params: { date: formattedDate } 
        });
        
        console.log('getRouteSchedulesByDate - Raw API response:', response);
        console.log('getRouteSchedulesByDate - Response data:', response.data);
        
        // Check if response.data is already an array (not paginated)
        if (Array.isArray(response.data)) {
            console.log('getRouteSchedulesByDate - Response is array, returning directly:', response.data);
            return response.data;
        }
        
        // Otherwise use pagination handling or return content if available
        const result = response.data.content || response.data;
        console.log('getRouteSchedulesByDate - Final result:', result);
        return result;
    } catch (error) {
        console.error('Error fetching route schedules by date:', error);
        throw error;
    }
};

export const deleteRoute = async (routeId) => {
    try {
        const response = await coreApiClient.delete(`/routes/${routeId}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting route:', error);
        throw error;
    }
};

export const updateTransportOrdersOfRoutes = async (routes) => {
    try {
        const response = await coreApiClient.put('/routes/batch', { routes });
        return response.data;
    } catch (error) {
        console.error('Error updating branches of routes:', error);
        throw error;
    }
}

export const processRouteScheduleJob = async (scheduleId, jobData) => {
    try {
        const response = await coreApiClient.post(`/route-schedules/${scheduleId}/process-job`, jobData);
        return response.data;
    } catch (error) {
        console.error('Error processing route schedule job:', error);
        throw error;
    }
}

export const createRouteScheduleTemplates = async (routeScheduleIds) => {
    try {
        const response = await coreApiClient.post('/route-schedule-templates', routeScheduleIds);
        console.log('createRouteScheduleTemplates - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error creating route schedule templates:', error);
        throw error;
    }
}

export const getRouteScheduleTemplatesByDay = async (dayOfWeek) => {
    try {
        const response = await coreApiClient.get('/route-schedule-templates/by-day', {
            params: { dayOfWeek: dayOfWeek }
        });
        console.log('getRouteScheduleTemplatesByDay - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error fetching route schedule templates by day:', error);
        throw error;
    }
}

export const saveTemplateAsRouteSchedule = async (templateId, scheduleDate) => {
    try {
        const response = await coreApiClient.post(`/route-schedule-templates/${templateId}/create-schedule`, {
            scheduleDate: scheduleDate
        });
        console.log('saveTemplateAsRouteSchedule - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error saving template as route schedule:', error);
        throw error;
    }
}

export const deleteRouteScheduleTemplate = async (templateId) => {
    try {
        const response = await coreApiClient.delete(`/route-schedule-templates/${templateId}`);
        console.log('deleteRouteScheduleTemplate - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error deleting route schedule template:', error);
        throw error;
    }
}

export const deleteRouteSchedule = async (scheduleId) => {
    try {
        const response = await coreApiClient.delete(`/route-schedules/${scheduleId}`);
        console.log('deleteRouteSchedule - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error deleting route schedule:', error);
        throw error;
    }
}

export const bulkUpdateRouteSchedules = async (routeSchedules) => {
    try {
        const response = await coreApiClient.post('/route-schedules/bulk', routeSchedules);
        console.log('bulkUpdateRouteSchedules - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error bulk updating route schedules:', error);
        throw error;
    }
}

// Process job in bulk for permanent route schedules
export const processJobInBulk = async (routeSchedules) => {
    try {
        const response = await coreApiClient.post('/route-schedules/process-job-in-bulk', routeSchedules);
        console.log('processJobInBulk - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error processing job in bulk:', error);
        throw error;
    }
}

// Process job in bulk for temporary route schedules
export const processJobInBulkForTemp = async (routeSchedules) => {
    try {
        const response = await coreApiClient.post('/route-schedules/process-job-in-bulk-for-temp', routeSchedules);
        console.log('processJobInBulkForTemp - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error processing job in bulk for temp:', error);
        throw error;
    }
}

// Update a single route when transport orders are removed
export const updateRouteSchedule = async (routeSchedule) => {
    try {
        const response = await coreApiClient.post('/route-schedules/process-job-in-bulk', [routeSchedule]);
        console.log('updateRouteSchedule - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error updating route schedule:', error);
        throw error;
    }
}

// Update vehicle for route schedules
export const updateRouteScheduleVehicle = async (routeSchedules) => {
    try {
        const response = await coreApiClient.put('/route-schedules/update-branch-ids', routeSchedules);
        console.log('updateRouteScheduleVehicle - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error updating route schedule vehicle:', error);
        throw error;
    }
}

// Execute today's route schedules
export const executeTodayRouteSchedules = async (scheduleIds) => {
    try {
        const response = await coreApiClient.post('/route-schedules/execute-today', scheduleIds);
        console.log('executeTodayRouteSchedules - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error executing today route schedules:', error);
        throw error;
    }
}

// Delete multiple route schedules in batch
export const deleteRouteSchedulesInBatch = async (scheduleIds) => {
    try {
        const response = await coreApiClient.delete('/route-schedules/delete-in-batch', {
            data: scheduleIds
        });
        console.log('deleteRouteSchedulesInBatch - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error deleting route schedules in batch:', error);
        throw error;
    }
}

// Create route schedules from previous week
export const createFromPreviousWeek = async () => {
    try {
        const response = await coreApiClient.get('/route-schedules/create-from-previous-week');
        console.log('createFromPreviousWeek - Response:', response.data);
        return response.data;
    } catch (error) {
        console.error('Error creating route schedules from previous week:', error);
        throw error;
    }
}

// Update vehicle for a route schedule
export const updateVehicle = async (routeScheduleId, vehicleId) => {
    try {
        const response = await coreApiClient.put('/route-schedules/update-vehicle', {
            routeScheduleId: routeScheduleId,
            vehicleId: vehicleId
        });
        return response.data;
    } catch (error) {
        console.error('Error updating vehicle for route schedule:', error);
        throw error;
    }
}