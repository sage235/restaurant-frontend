import client from '@/api/client'

export const getCategories = () => client.get('/categories').then((r) => r.data)
export const getMenuItems = () => client.get('/menu-items').then((r) => r.data)
export const getMenuItem = (id) => client.get(`/menu-items/${id}`).then((r) => r.data)
export const getRatingSummary = (id) => client.get(`/menu-items/${id}/rating-summary`).then((r) => r.data)
export const getItemReviews = (id) => client.get(`/menu-items/${id}/reviews`).then((r) => r.data)

export const createCategory = (body) => client.post('/categories', body).then((r) => r.data)
export const updateCategory = ({ id, ...body }) => client.put(`/categories/${id}`, body).then((r) => r.data)
export const deleteCategory = (id) => client.delete(`/categories/${id}`)
export const createMenuItem = (body) => client.post('/menu-items', body).then((r) => r.data)
export const updateMenuItem = ({ id, ...body }) => client.put(`/menu-items/${id}`, body).then((r) => r.data)
export const setItemAvailability = ({ id, available }) =>
  client.patch(`/menu-items/${id}/availability`, { available }).then((r) => r.data)
export const deleteMenuItem = (id) => client.delete(`/menu-items/${id}`)