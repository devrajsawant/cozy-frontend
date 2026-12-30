This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Customer authentication

The existing `NEXT_PUBLIC_API_BASE_URL` is the API root. The frontend appends:

| Operation | Method | Path relative to API root | Success payload |
| --- | --- | --- | --- |
| Login (existing path) | POST | `auth/v1/customer/login` | `{ success: true, data: { accessToken, user } }` |
| Register (existing path) | POST | `auth/v1/customer/register` | Existing `{ success: true, ... }` response |
| Refresh | POST | `auth/v1/refresh` | `{ success: true, data: { accessToken } }` |
| Current customer | GET | `auth/v1/me` | `{ success: true, data: { user } }` |
| Logout | POST | `auth/v1/logout` | No response body required |

**Contract confirmation required:** the login payload and refresh suffix were supplied, but no refresh/profile response examples or existing `/me` implementation were available. The refresh envelope, profile path/method, and `data.user` mapping above are explicit integration assumptions. Confirm them against the backend; adjust `authBase`, `readAccessToken`, or the profile mapping in `lib/auth.ts` if needed. Unexpected payloads fail validation rather than restoring an invalid session. Customer fields match the supplied login example (`id`, `first_name`, `last_name`, `email`, `role`, `status`, `email_verified`).

The access token and customer exist only in module memory, exposed to React by the existing `AuthProvider`. There are no token writes to localStorage/sessionStorage. Startup deletes the old `cozy.customer-session` storage entry without restoring it. JavaScript never reads or stores the HttpOnly refresh token.

All API requests use `credentials: "include"` (the fetch equivalent of Axios `withCredentials: true`). On startup, one shared refresh call rotates the cookie and obtains an access token, then `/me` fetches the customer. Authentication remains uninitialized until both finish. Failure leaves the visitor anonymous without redirecting public pages.

Use `apiFetch` from `@/lib/auth` for protected browser requests. It waits for initialization and adds `Authorization: Bearer <accessToken>`. A 401 shares a single in-flight refresh per browser tab, updates memory, and retries once. Late failures from the previous token reuse the new token. Refresh failure or a second 401 clears auth state and redirects to `/login`. Login, registration, and public catalog requests opt out of recovery. Aborting an individual request does not cancel refresh for other callers.

Wrap private page content in `components/require-auth.tsx`; it waits for initialization before redirecting and does not mount private content until authenticated. The current app only has public home, shop, and login routes, so none were made private. Backend endpoints must still enforce authorization.

The signed-in account view on `/login` provides a logout button through `AuthProvider.signOut`. Logout uses the shared transport to POST `auth/v1/logout` with cookies and the current access token, bypassing 401 recovery. Whether the request succeeds or fails, it clears the in-memory access token and customer and redirects to `/login` (or shows the login form if already there). The backend must expire the refresh-token cookie; a failed request cannot guarantee the server session has ended. Session listing and revocation are not implemented.

### Backend deployment requirements

- For cross-origin requests, allow the exact frontend origin (not `*`), return `Access-Control-Allow-Credentials: true`, and support unauthenticated OPTIONS preflights with the applicable methods and `Authorization`/`Content-Type` headers. Apply credential-compatible CORS to public catalog endpoints too, since the shared client includes credentials. See [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS).
- Set and rotate `refreshToken` with `HttpOnly` and an explicit cookie path covering the refresh endpoint, such as `/api/auth/v1` when the API root is `/api`. A default cookie path derived from `/auth/v1/customer/login` would not cover `/auth/v1/refresh`. Ensure cookie host/domain matches the backend. Use HTTPS and `Secure` in production; cross-site deployments require `SameSite=None; Secure`, subject to browser third-party cookie restrictions. See [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).
- Refresh must accept the cookie without an access-token header and return the new access token in its JSON response. Return 401 for expired/invalid authentication and 403 for authenticated permission denials.

### Verification

Run `node tests/auth.test.mjs` for isolated transport/state tests using mocked backend responses and the installed TypeScript compiler (no added dependencies). Run `npx --no-install tsc --noEmit`, `npm run lint`, and `npm run build` for project checks. Live cookie/CORS behavior and the unconfirmed response contracts still need verification against the backend.
