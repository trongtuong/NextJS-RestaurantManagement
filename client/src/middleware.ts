import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "./lib/utils";
import { Role } from "./constants/type";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { defaultLocale } from "./config";

const managePaths = ["/vi/manage", "/en/manage"];
const guestPaths = ["/vi/guest", "/en/guest"];
const onlyOwnerPath = ["/vi/manage/accounts", "/en/manage/accounts"];
const privatePaths = [...managePaths, ...guestPaths];
const unAuthPaths = ["/vi/login", "/en/login"];

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  const handleI18nRouting = createMiddleware(routing);
  const response = handleI18nRouting(request);

  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;
  const locale = request.cookies.get("NEXT_LOCALE")?.value ?? defaultLocale;

  // 1. Chua dang nhap thi khong cho vao private paths
  if (privatePaths.some((path) => pathname.startsWith(path)) && !refreshToken) {
    const url = new URL(`/${locale}/login`, request.url);
    url.searchParams.set("clearTokens", "true");
    return NextResponse.redirect(url);
    // response.headers.set("x-middleware-rewrite", url.toString());
    // return response;
  }
  // 2. Truong hop da dang nhap
  if (refreshToken) {
    // 2.1 Neu co tinh vao trang login se redirect ve trang chu
    if (unAuthPaths.some((path) => pathname.startsWith(path))) {
      return NextResponse.redirect(new URL(`/${locale}`, request.url));
      // response.headers.set("x-middleware-rewrite", new URL("/", request.url).toString());
      // return response;
    }

    // 2.2 Nhung access token lai het han
    if (
      privatePaths.some((path) => pathname.startsWith(path)) &&
      !accessToken &&
      refreshToken
    ) {
      const url = new URL(`/${locale}/refresh-token`, request.url);
      url.searchParams.set("refreshToken", refreshToken);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
      // response.headers.set("x-middleware-rewrite", url.toString());
      // return response;
    }

    // 2.3 Vao khong dung role, redirect ve trang chu
    const role = decodeToken(refreshToken).role;
    //Guest nhung co vao role owner
    const isGuestGoToManagePath =
      role == Role.Guest &&
      managePaths.some((path) => pathname.startsWith(path));
    //Ko phai guest nhung co vao role guest
    const isNotGuestGoToGuestPath =
      role != Role.Guest &&
      guestPaths.some((path) => pathname.startsWith(path));
    //Khong phai Owner nhung co tinh truy cap route danh cho owner
    const isNotOwnerGoToOwnerPath =
      role !== Role.Owner &&
      onlyOwnerPath.some((path) => pathname.startsWith(path));
    if (
      isGuestGoToManagePath ||
      isNotGuestGoToGuestPath ||
      isNotOwnerGoToOwnerPath
    ) {
      return NextResponse.redirect(new URL(`/${locale}`, request.url));
      // response.headers.set("x-middleware-rewrite", new URL("/", request.url).toString());
      // return response;
    }
    // return NextResponse.next();
    return response;
  }
  return response;
}

export const config = {
  matcher: [
    "/",
    //  "/(vi|en)/:path*",
    '/((?!api|trpc|_next|_vercel|.*\\..*).*)'],
};
