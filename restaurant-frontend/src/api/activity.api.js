import client from '@/api/client'

export const listActivity = ({ entityType, from, to, page }) =>
  client.get('/activity-logs', { params: { entityType: entityType || undefined, from, to, page, size: 25 } }).then((r) => r.data)