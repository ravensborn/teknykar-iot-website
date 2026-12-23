let count = 0

/**
 * The request headers the code under test sees. Each test starts as a new visitor
 * with its own address, so one test's requests never count against another's rate limit.
 */
export const visitor = {
  headers: {} as Record<string, string>,
  reset() {
    count += 1
    this.headers = { 'x-forwarded-for': `10.${(count >> 16) & 255}.${(count >> 8) & 255}.${count & 255}` }
  },
}
