/**
 * Creates pagination query parameters
 * @param {Object} params - Pagination parameters
 * @param {number} [params.page=0] - Page number
 * @param {number} [params.size] - Page size
 * @param {string|string[]} [params.sort] - Sort parameters
 * @returns {Object} Query parameters object
 */
export const createPaginationParams = (params = {}) => {
  const { page, size, sort } = params;
  const queryParams = {};

  // Only include pagination params when explicitly provided
  if (page !== undefined && page !== null) {
    queryParams.page = page;
  }

  if (size !== undefined && size !== null) {
    queryParams.size = size;
  }

  if (sort) {
    queryParams.sort = sort;
  }

  return queryParams;
};

/**
 * Returns the formatted paginated response data
 * @param {Object} response - API response
 * @returns {Object} Formatted paginated response data
 */
export const getPaginatedContent = (response) => {
  const data = response?.data || {};
  return {
    content: data.content || [],
    totalElements: data.totalElements || 0,
    currentPage: data.number || 0,
    totalPages: data.totalPages || 0,
    first: data.first || false,
    last: data.last || false,
  };
};
