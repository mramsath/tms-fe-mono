import { coreApiClient } from '@tms/shared';

// Colors CRUD under /v1/colors
export const getAllColors = async () => {
	try {
		const response = await coreApiClient.get('/v1/colors');
		return response.data;
	} catch (error) {
		console.error('Error fetching colors:', error);
		if (error.response) {
			console.error('Response status:', error.response.status);
			console.error('Response data:', error.response.data);
		}
		throw error;
	}
};

export const getColor = async (id) => {
	try {
		const response = await coreApiClient.get(`/v1/colors/${id}`);
		return response.data;
	} catch (error) {
		console.error('Error fetching color:', error);
		if (error.response) {
			console.error('Response status:', error.response.status);
			console.error('Response data:', error.response.data);
		}
		throw error;
	}
};

export const createColor = async (colorData) => {
	try {
		console.log('createColor payload:', colorData);
		const response = await coreApiClient.post('/v1/colors', colorData);
		console.log('createColor response status:', response.status);
		return response.data;
	} catch (error) {
		console.error('Error creating color:', error);
		if (error.response) {
			console.error('Response status:', error.response.status);
			console.error('Response data:', error.response.data);
		}
		throw error;
	}
};

export const updateColor = async (id, colorData) => {
	try {
		const response = await coreApiClient.put(`/v1/colors/${id}`, colorData);
		return response.data;
	} catch (error) {
		console.error('Error updating color:', error);
		if (error.response) {
			console.error('Response status:', error.response.status);
			console.error('Response data:', error.response.data);
		}
		throw error;
	}
};

export const deleteColor = async (id) => {
	try {
		const response = await coreApiClient.delete(`/v1/colors/${id}`);
		return response.data;
	} catch (error) {
		console.error('Error deleting color:', error);
		if (error.response) {
			console.error('Response status:', error.response.status);
			console.error('Response data:', error.response.data);
		}
		throw error;
	}
};

