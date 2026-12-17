import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ToastViewport from '@/components/ui/Toast'
import WebSocketProvider from '@/realtime/WebSocketProvider'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false },
  },
})

export default function Providers({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <WebSocketProvider>{children}</WebSocketProvider>
      <ToastViewport />
    </QueryClientProvider>
  )
}