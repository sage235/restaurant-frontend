import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cancelOrder, completeOrder, confirmOrder, pickUpOrder, rejectOrder } from '@/api/order.api'
import { recordCashPayment } from '@/api/payment.api'
import { getErrorMessage } from '@/api/errors'
import { patchOrder, placeOrder } from '@/hooks/orderCache'
import { toast } from '@/store/toast.store'

export const ALL_STATUSES = [
  'PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED', 'PICKED_UP', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'REJECTED',
]

export function useOrderActions() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['orders', 'status'] })

  const moved = (message, alsoRefresh = false) => (order) => {
    placeOrder(queryClient, order, ALL_STATUSES)
    toast.success(message)
    if (alsoRefresh) refresh() // a refund may have changed the payment status too
  }
  const onError = (error) => {
    toast.error(getErrorMessage(error))
    refresh()
  }

  const confirm = useMutation({ mutationFn: confirmOrder, onSuccess: moved('Order confirmed. The kitchen has been told.'), onError })
  const reject = useMutation({ mutationFn: rejectOrder, onSuccess: moved('Order rejected.', true), onError })
  const cancel = useMutation({ mutationFn: (id) => cancelOrder(id), onSuccess: moved('Order cancelled.', true), onError })
  const pickUp = useMutation({ mutationFn: pickUpOrder, onSuccess: moved('Marked as picked up.'), onError })
  const complete = useMutation({ mutationFn: completeOrder, onSuccess: moved('Order completed.'), onError })
  const cash = useMutation({
    mutationFn: recordCashPayment,
    onSuccess: (_payment, orderId) => {
      patchOrder(queryClient, orderId, { paymentStatus: 'PAID' }, ALL_STATUSES)
      toast.success('Payment recorded.')
    },
    onError,
  })

  const busy = [confirm, reject, cancel, pickUp, complete, cash].find((m) => m.isPending)

  return {
    confirm: confirm.mutate,
    reject: reject.mutate,
    cancel: cancel.mutate,
    pickUp: pickUp.mutate,
    complete: complete.mutate,
    recordCash: cash.mutate,
    busyId: busy ? busy.variables : null,
  }
}