import client from '@/api/client'

export const listStaff = () => client.get('/users').then((r) => r.data)