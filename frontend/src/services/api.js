const BASE_URL = `${location.origin}/api/admin/configurations`;

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.Message || 'API request failed');
  }
  const text = await response.text();
  return text ? JSON.parse(text) : {};
};

const api = {
  getConfigs: async (queryParams, signal) => {
    const params = new URLSearchParams({
      pageNumber: queryParams.page,
      pageSize: queryParams.pageSize,
      searchTerm: queryParams.search,
      sortField: queryParams.sortField,
      sortOrder: queryParams.sortOrder
    });

    const response = await fetch(`${BASE_URL}?${params}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      signal: signal 
    });

    return handleResponse(response);
  },

  createConfig: async (data) => {
    const response = await fetch(`${BASE_URL}/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  updateConfig: async (data) => {
    const response = await fetch(`${BASE_URL}/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse(response);
  },

  deleteConfig: async (dbId) => {
    const response = await fetch(`${BASE_URL}/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: dbId })
    });
    return handleResponse(response);
  }
};

export default api;