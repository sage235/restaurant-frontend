import client from '@/api/client'

export const listStaff = () => client.get('/users').then((r) => r.data)

export const createStaff = (body) => client.post('/users', body).then((r) => r.data)
export const updateStaff = ({ id, ...body }) => client.patch(`/users/${id}`, body).then((r) => r.data)
export const deactivateStaff = (id) => client.patch(`/users/${id}/deactivate`).then((r) => r.data)
export const activateStaff = (id) => client.patch(`/users/${id}/activate`).then((r) => r.data)