# Security Specification - Basha Bari Hemayetpur

## Data Invariants
1. A listing must have a valid `ownerId` which is a string.
2. `rentAmount` must be a positive number.
3. `imageUrls` must be an array of strings with at least one image.
4. `status` can only be `active` or `deleted`.

## The "Dirty Dozen" Payloads (Deny Cases)
1. Creating a listing with a very large title (Denial of Wallet).
2. Updating `ownerId` to someone else's ID.
3. Deleting a listing that doesn't belong to the user (ownerId check).
4. Injecting malicious scripts into the `description`.
5. Setting `rentAmount` to a negative value.
6. Uploading 100 images in a single listing (bypassing the 5 image limit).
7. Modifying `createdAt` during an update.
8. Using an invalid `listingId` (non-alphanumeric).
9. Setting status to an undefined value like `admin`.
10. Anonymous user trying to write to a potential system path.
11. Spoofing another user's deviceId in the payload.
12. Bulk reading all listings via a query that bypasses filters.

## Implementation Strategy
- Use `isValidListing` helper for all writes.
- Enforce `resource.data.ownerId == request.resource.data.ownerId` for updates.
- Note: Since we don't use Auth, `ownerId` is just a client-provided string. We will enforce that it must exist and match during updates.
