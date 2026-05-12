export function isActiveRoute(pathname: string, url: string) {
  return pathname === url || pathname.startsWith(`${url}/`)
}

export function getSidebarItemActive(
  pathname: string,
  url: string,
  isActive?: boolean
) {
  return isActive ?? isActiveRoute(pathname, url)
}