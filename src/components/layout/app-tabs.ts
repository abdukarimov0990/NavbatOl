/** Top-level "tab" screens. Other screens (details, booking) use their own top bar on mobile. */
export const TAB_ROUTES = ["/", "/doctors", "/clinics", "/appointments", "/favorites", "/profile"]

export function isTabRoute(pathname: string) {
  return TAB_ROUTES.includes(pathname) || pathname === "/booking/success"
}
