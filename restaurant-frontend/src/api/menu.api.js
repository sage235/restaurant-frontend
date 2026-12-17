import client from '@/api/client'

export const getCategories = () => client.get('/categories').then((r) => r.data)
export const getMenuItems = () => client.get('/menu-items').then((r) => r.data)
export const getMenuItem = (id) => client.get(`/menu-items/${id}`).then((r) => r.data)
export const getRatingSummary = (id) => client.get(`/menu-items/${id}/rating-summary`).then((r) => r.data)
export const getItemReviews = (id) => client.get(`/menu-items/${id}/reviews`).then((r) => r.data)