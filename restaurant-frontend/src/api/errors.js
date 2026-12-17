// Turns any Axios error into one sentence a customer can read.
// The backend sends { success: false, message } for its own errors.
export function getErrorMessage(error) {
  if (error?.response) {
    const message = error.response.data?.message
    if (typeof message === 'string' && message) {
      return message.replace(/^\w+:\s/, '') // drops a leading "phone: " field name
    }
    if (error.response.status === 403) return "You don't have permission to do that."
    if (error.response.status >= 500) return 'Something went wrong on our side. Please try again.'
    return 'The request could not be completed.'
  }
  if (error?.request) {
    return "We can't reach the restaurant right now. Check your connection and try again."
  }
  return 'Something went wrong. Please try again.'
}