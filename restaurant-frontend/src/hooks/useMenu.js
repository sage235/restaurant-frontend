import { useQuery } from '@tanstack/react-query'
import * as menuApi from '@/api/menu.api'

export const useCategories = () =>
  useQuery({ queryKey: ['categories'], queryFn: menuApi.getCategories, staleTime: 60_000 })

export const useMenuItems = () =>
  useQuery({ queryKey: ['menu-items'], queryFn: menuApi.getMenuItems, staleTime: 60_000 })

export const useMenuItem = (id) =>
  useQuery({ queryKey: ['menu-item', id], queryFn: () => menuApi.getMenuItem(id), retry: false })

export const useRatingSummary = (id) =>
  useQuery({ queryKey: ['rating-summary', id], queryFn: () => menuApi.getRatingSummary(id) })

export const useItemReviews = (id) =>
  useQuery({ queryKey: ['item-reviews', id], queryFn: () => menuApi.getItemReviews(id) })