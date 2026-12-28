# PlantSafe PTW — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Open Read, Verified Write**: Operational permit records (`/permits`) contain zero personal emails, phone numbers, or home addresses, so plant teams can view the live active dashboard without login hurdles (`isPublic == true`). Creating or closing permits requires a verified Google sign-in (`request.auth != null && request.auth.token.email_verified == true`).
2. **Permit Identity & Ownership**: Every created permit must bind `createdByUid == request.auth.uid`, match `^PTW-[0-9]{4}-[0-9]{3,6}$`, and preserve immutable `permitNumber`, `permitType`, `dateKey`, `issuedAt`, `createdAt`, `createdByUid`, `ppeCheckedIds`, and photo flags.
3. **Mandatory Photo Evidence Integrity**: Every permit must be created with `hasLotoPhoto == true` and `hasAreaPhoto == true`, and matching `/permits/{permitId}/evidence/loto` and `/permits/{permitId}/evidence/area` docs verified via `existsAfter()`.
4. **Strict PPE Allowlist**: `ppeCheckedIds` must be a non-empty list (`<= 12` items) containing only recognized PPE item keys.
5. **Terminal State Locking**: Once a permit transitions from `active` to `closed` (setting `closedAt == request.time`, `closedByUid == request.auth.uid`, `closedByName`), no subsequent non-admin updates are allowed.
6. **Evidence Immutability**: Photo evidence docs (`loto`, `area`) cannot be overwritten or deleted by non-admins after creation.
7. **Temporal Integrity**: `createdAt`, `issuedAt`, `updatedAt`, `closedAt`, and `capturedAt` must strictly equal `request.time`.
8. **Size & Type Hardening**: All string fields have strict `.size()` bounds; photo `dataUrl` is capped at `350000` characters.

## 2. The "Dirty Dozen" Malicious Payloads (Must All Return `PERMISSION_DENIED`)
1. **Unauthenticated Permit Create**: Anonymous/signed-out write to `/permits/PTW-2026-999`.
2. **Spoofed Creator UID**: Signed-in user A creates permit with `createdByUid: "user_b_uid"`.
3. **Shadow Field Injection**: Valid permit payload plus extra ghost field `isVerified: true`.
4. **Oversized Machine ID (Denial of Wallet)**: `machineNumber` set to a 5,000-character string.
5. **Invalid Permit Type Enum**: `permitType: "nuclear_work"`.
6. **Poisoned PPE Array**: `ppeCheckedIds: ["fake_ppe_override"]`.
7. **Orphaned Permit Without Evidence**: Permit created in batch/single write without `/evidence/loto` and `/evidence/area`.
8. **Client-Forged Timestamp**: `createdAt` set to a past ISO/timestamp value instead of `request.time`.
9. **Reopening a Closed Permit**: Non-admin tries to update `status` from `'closed'` back to `'active'`.
10. **Partial Close Missing `closedAt`**: Non-admin sets `status: 'closed'` without setting `closedAt == request.time` and `closedByUid == request.auth.uid`.
11. **Evidence Tampering / Overwrite**: Non-admin updates `/permits/PTW-2026-001/evidence/loto` with a different `dataUrl`.
12. **Unverified Admin Email Spoof**: User with email `karanchaube@gmail.com` and `email_verified: false` tries to delete a permit.

## 3. Verification Runner
See `firestore.rules.test.ts` (conceptual emulator verification cases mapping each payload above to expected `PERMISSION_DENIED`).
