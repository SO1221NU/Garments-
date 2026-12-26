# Security Specification — Atelier Homme Digital Store

## Data Invariants
1. **Product Catalog (`/products/{productId}`)**: Publicly readable (`get`, `list`). Only a verified store admin (`isAdmin()`) may create, update, or delete products.
2. **Store Payment Settings (`/storeSettings/payment`)**: Only the `payment` document is publicly readable via `get` (no `list`). Only a verified store admin may write it.
3. **Customer Orders (`/orders/{orderId}`)**:
   - Contains customer PII (`fullName`, `email`, `phone`, `address`, `city`, `postalCode`).
   - `get` and `list` are strictly limited to `isAdmin()` OR the owning verified customer (`resource.data.customerUid == request.auth.uid`).
   - `create` requires a verified signed-in user (`request.auth.token.email_verified == true`), matching `customerUid == request.auth.uid`, initial `status` in `['Pending', 'Processing']`, server timestamps (`request.time`), and strictly validated field keys/types/sizes.
   - `update` is restricted to `isAdmin()`, validating full schema, preserving immutable fields (`customerUid`, `orderNumber`, `createdAt`), and enforcing `affectedKeys().hasOnly(['status', 'paymentDetails', 'updatedAt'])`.
   - `delete` is restricted to `isAdmin()`.
4. **Admins (`/admins/{adminUid}`)**: Read-only by self or existing admin. Zero client writes allowed.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated order creation (`request.auth == null`) -> `PERMISSION_DENIED`.
2. Unverified email spoof trying to claim admin email `sk0872839@gmail.com` with `email_verified: false` -> `PERMISSION_DENIED`.
3. Order creation with spoofed `customerUid` not matching `request.auth.uid` -> `PERMISSION_DENIED`.
4. Order creation with shadow/ghost field (`isAdmin: true` or `paid: true`) -> `PERMISSION_DENIED`.
5. Order creation jumping straight to terminal state (`status: 'Delivered'`) -> `PERMISSION_DENIED`.
6. Order creation with forged client timestamp (`createdAt != request.time`) -> `PERMISSION_DENIED`.
7. Non-admin customer attempting to `get` or `list` another customer's order -> `PERMISSION_DENIED`.
8. Non-admin customer attempting to update an order status or payment verification -> `PERMISSION_DENIED`.
9. Non-admin user creating/modifying/deleting a product or changing merchant `upiId` -> `PERMISSION_DENIED`.
10. Resource poisoning with oversized document ID (`> 128` chars) or invalid characters (`../x`) -> `PERMISSION_DENIED`.
11. Value poisoning with oversized `items` array (`> 25` elements) or non-string `name` -> `PERMISSION_DENIED`.
12. Client attempting to write their own `/admins/{uid}` document for privilege escalation -> `PERMISSION_DENIED`.
