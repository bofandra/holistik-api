# Mastering DTO, command dan contoh — v0.2.1-draft

60 operasi dengan DTO kandidat terstruktur; 2 legacy delivery diblokir; 7 reuse Sprint 01. Semua usulan harus direview sebelum freeze. Field minimum response bukan representasi lengkap untuk semua layar; identitas job/batch dan lifecycle import masih usulan. Tidak ada API live/mock. Error codes dan response examples bukan hasil UAT.

## Aturan command

14 body yang sebelumnya tidak didefinisikan kini **usulan** {reason: string nonempty}; actor, timestamp, status, approval outcome dari server. Idempotency-Key dan If-Match tetap sesuai kontrak draft; 412/428 usulan. Body reason tidak menjadi bypass validasi atau pengganti bukti. Tidak memutuskan lifecycle yang belum ada endpoint.

- `holistikApproveProfile`: Alasan persetujuan profil; bukti ditautkan melalui workflow profil yang belum freeze.
- `holistikApproveRole`: Alasan persetujuan role; approver dari sesi, tidak boleh self-escalation.
- `holistikPublishSchedule`: Alasan publikasi; tidak mengesampingkan overlap atau privilege.
- `holistikActivateService`: Alasan aktivasi; tidak override license/tariff blocker.
- `holistikActivateObservationType`: Alasan aktivasi; tidak override binding.
- `holistikActivateMapping`: Alasan aktivasi; tidak override semantic review.
- `holistikValidateImport`: Alasan dry-run; tidak menulis katalog.
- `holistikPublishImport`: Alasan publikasi; maker-checker dan validasi tetap wajib.
- `holistikActivateDrugProduct`: Alasan aktivasi lokal; bukan FHIR ready.
- `holistikApproveFormulary`: Alasan persetujuan; evidence tetap diperiksa.
- `holistikPublishFormulary`: Alasan publikasi; tidak override interval.
- `holistikActivatePayer`: Alasan aktivasi; kontrak efektif jika applicable.
- `holistikPublishPayerContract`: Alasan publikasi; approval dan interval diperiksa.
- `holistikPublishTariff`: Alasan publikasi; tidak override overlap.

## Enum registry

| DTO.field | Values | Dasar/status |
|---|---|---|
| OrganizationProfileView.status | draft, active, suspended | Dok01/04 baseline kandidat; review |
| OrganizationProfileView.profileStatus | draft, submitted, approved, active, superseded | Dok01/04 baseline kandidat; review |
| ProfileView.status | draft, submitted, approved, active, superseded | Dok01/04 baseline kandidat; review |
| LicenseView.reviewStatus | pending, verified, rejected | Dok01/04 baseline kandidat; review |
| LocationView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| UnitView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| UserView.status | invited, active, suspended, deactivated | Dok01/04 baseline kandidat; review |
| AssignmentView.status | requested, approved, effective, revoked, expired | Dok01/04 baseline kandidat; review |
| PractitionerView.status | draft, verified, active, suspended | Dok01/04 baseline kandidat; review |
| CredentialView.reviewStatus | pending, verified, rejected, revoked | Dok01/04 baseline kandidat; review |
| PrivilegeView.status | requested, approved, revoked | Dok01/04 baseline kandidat; review |
| ScheduleView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| OperatingHoursView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| CalendarExceptionView.kind | closed, override | Dok01/04 baseline kandidat; review |
| CalendarExceptionView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| ScheduleExceptionView.kind | leave, cancel, substitute | Dok01/04 baseline kandidat; review |
| ScheduleExceptionView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| ServiceView.serviceType | consultation, procedure, external_referral, other | Dok01/04 baseline kandidat; review |
| ServiceView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| ObservationTypeView.valueType | quantity, coded, text, boolean | Dok01/04 baseline kandidat; review |
| ObservationTypeView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| ReleaseView.status | staging, validated, published, retired | Dok01/04 baseline kandidat; review |
| MappingView.sourceKind | service, observation, drug, local_code | Dok01/04 baseline kandidat; review |
| MappingView.targetSystem | SATUSEHAT, BPJS, internal | Dok01/04 baseline kandidat; review |
| MappingView.equivalence | equivalent, broader, narrower, unmatched | Dok01/04 baseline kandidat; review |
| MappingView.status | draft, validated, active, retired | Dok01/04 baseline kandidat; review |
| ImportAccepted.status | queued | Usulan baru |
| ImportAccepted.action | import, validate, publish | Usulan baru |
| ImportView.scopeKind | tenant, global | Usulan baru |
| ImportView.status | queued, processing, validated, published, failed, rejected | Usulan baru |
| ImportRowView.status | valid, rejected | Usulan baru |
| DrugView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| DrugView.mappingStatus | unmapped, review_required, ready, blocked | Usulan baru |
| FormularyView.status | draft, reviewed, approved, active, superseded | Dok01/04 baseline kandidat; review |
| PayerView.payerType | self_pay, BPJS, insurance, other | Dok01/04 baseline kandidat; review |
| PayerView.status | draft, active, inactive | Dok01/04 baseline kandidat; review |
| PayerContractView.paymentModel | self_pay, capitation, non_capitation, contractual | Dok01/04 baseline kandidat; review |
| PayerContractView.status | draft, approved, active, inactive | Dok01/04 baseline kandidat; review |
| TariffView.currency | IDR | Dok01/04 baseline kandidat; review |
| TariffView.status | draft, approved, active, superseded | Dok01/04 baseline kandidat; review |
| TariffSnapshot.currency | IDR | Dok01/04 baseline kandidat; review |

## Katalog respons

| Endpoint | DTO | HTTP / status |
|---|---|---|
| `PATCH /organizations/current` | OrganizationProfileView | 200 |
| `POST /organizations/current/profile-versions/{id}/approve` | ProfileView | 200 |
| `POST /facility-licenses` | LicenseView | 201 |
| `GET /locations` | LocationView | 200 |
| `POST /locations` | LocationView | 201 |
| `PATCH /locations/{id}` | LocationView | 200 |
| `POST /service-units` | UnitView | 201 |
| `PATCH /service-units/{id}` | UnitView | 200 |
| `POST /users` | UserView | 201 |
| `POST /role-assignments` | AssignmentView | 201 |
| `POST /role-assignments/{id}/approve` | AssignmentView | 200 |
| `POST /role-assignments/{id}/revoke` | AssignmentView | 200 |
| `POST /practitioners` | PractitionerView | 201 |
| `POST /staff-members` | StaffView | 201 |
| `POST /practitioners/{id}/credentials` | CredentialView | 201 |
| `POST /credentials/{id}/verify` | CredentialView | 200 |
| `POST /clinical-privileges` | PrivilegeView | 201 |
| `GET /schedules` | ScheduleView | 200 |
| `POST /operating-hours` | OperatingHoursView | 201 |
| `POST /calendar-exceptions` | CalendarExceptionView | 201 |
| `POST /practitioner-schedules` | ScheduleView | 201 |
| `POST /practitioner-schedules/{id}/publish` | ScheduleView | 200 |
| `POST /schedule-exceptions` | ScheduleExceptionView | 201 |
| GET /integration/deliveries | BLOCKED | P25/P26 reconciliation |
| POST /integration/deliveries/{eventId}/retry | BLOCKED | P25/P26 reconciliation |
| `POST /service-catalog` | ServiceView | 201 |
| `PATCH /service-catalog/{id}` | ServiceView | 200 |
| `POST /service-catalog/{id}/activate` | ServiceView | 200 |
| `POST /service-catalog/{id}/deactivate` | ServiceView | 200 |
| `GET /observation-types` | ObservationTypeView | 200 |
| `POST /observation-types` | ObservationTypeView | 201 |
| `POST /observation-types/{id}/activate` | ObservationTypeView | 200 |
| `GET /terminology/releases` | ReleaseView | 200 |
| `GET /terminology/concepts` | ConceptView | 200 |
| `POST /terminology/validate` | ValidationResult | 200 |
| `GET /terminology/mappings` | MappingView | 200 |
| `POST /terminology/mappings` | MappingView | 201 |
| `POST /terminology/mappings/{id}/validate` | MappingView | 200 |
| `POST /terminology/mappings/{id}/activate` | MappingView | 200 |
| `POST /terminology/mappings/{id}/retire` | MappingView | 200 |
| `POST /master-imports` | ImportAccepted | 202 |
| `GET /master-imports/{id}` | ImportView | 200 |
| `GET /master-imports/{id}/rows` | ImportRowView | 200 |
| `POST /master-imports/{id}/validate` | ImportAccepted | 202 |
| `POST /master-imports/{id}/publish` | ImportAccepted | 202 |
| `GET /drug-products` | DrugView | 200 |
| `POST /drug-products` | DrugView | 201 |
| `PATCH /drug-products/{id}` | DrugView | 200 |
| `POST /drug-products/{id}/activate` | DrugView | 200 |
| `POST /drug-products/{id}/deactivate` | DrugView | 200 |
| `GET /formularies` | FormularyView | 200 |
| `POST /formularies` | FormularyView | 201 |
| `POST /formularies/{id}/approve` | FormularyView | 200 |
| `POST /formularies/{id}/publish` | FormularyView | 200 |
| `POST /payers` | PayerView | 201 |
| `POST /payers/{id}/activate` | PayerView | 200 |
| `POST /payer-contracts` | PayerContractView | 201 |
| `POST /payer-contracts/{id}/publish` | PayerContractView | 200 |
| `GET /tariff-versions` | TariffView | 200 |
| `POST /tariff-versions` | TariffView | 201 |
| `POST /tariff-versions/{id}/publish` | TariffView | 200 |
| `GET /tariffs/resolve` | TariffSnapshot | 200 |

## Contoh dan kamus respons per operasi

Semua UUID dan nilai sintetis, tidak mewakili data klinis; contoh antar endpoint bersifat ilustratif, bukan fixture end-to-end. Field opsional dapat tidak muncul; null tidak diizinkan kecuali eksplisit. Read DTO tidak mengekspos credential number, authSubject, token atau raw import payload. Detail administratif, masking, ETag serta enum perlu freeze.

### org

#### PATCH `/organizations/current` — holistikPatchOrganization

Response DTO: `OrganizationProfileView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `name` | string | Wajib | name — field OrganizationProfileView; makna sesuai domain dan aturan operasi. |
| `timezone` | string | Wajib | timezone — field OrganizationProfileView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |
| `profileVersionId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `profileStatus` | string | Opsional | profileStatus — field OrganizationProfileView; makna sesuai domain dan aturan operasi. |

Request sintetis:

```json
{
  "name": "Master Demo"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "name": "Master Demo",
    "timezone": "Asia/Jakarta",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-patchorganization"
  }
}
```

#### POST `/organizations/current/profile-versions/{id}/approve` — holistikApproveProfile

Response DTO: `ProfileView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `legalName` | string | Wajib | legalName — field ProfileView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `effectiveFrom` | string (date-time) | Opsional | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "legalName": "Klinik Demo",
    "status": "approved",
    "version": 1
  },
  "meta": {
    "traceId": "demo-approveprofile"
  }
}
```

#### POST `/facility-licenses` — holistikCreateLicense

Response DTO: `LicenseView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `profileId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `licenseType` | string | Wajib | licenseType — field LicenseView; makna sesuai domain dan aturan operasi. |
| `validFrom` | string (date) | Wajib | Awal masa berlaku izin/kredensial. |
| `validTo` | string (date) | Opsional | Akhir masa berlaku sesuai dokumen, dapat tidak tersedia. |
| `reviewStatus` | string | Wajib | Status review terpisah dari aktivasi operasional. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "profileId": "20000000-0000-4000-8000-000000000013",
  "licenseType": "demo-license",
  "licenseNumber": "DEMO-NONREAL",
  "validFrom": "2026-12-01"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "profileId": "20000000-0000-4000-8000-000000000013",
    "licenseType": "demo-license",
    "validFrom": "2026-12-01",
    "reviewStatus": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createlicense"
  }
}
```

### unit

#### GET `/locations` — holistikListLocations

Response DTO: `LocationView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field LocationView; makna sesuai domain dan aturan operasi. |
| `physicalType` | string | Wajib | physicalType — field LocationView; makna sesuai domain dan aturan operasi. |
| `parentLocationId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `addressLine` | string | Opsional | addressLine — field LocationView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "code": "DEMO-001",
      "name": "Master Demo",
      "physicalType": "room",
      "status": "draft",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listlocations",
    "nextCursor": null
  }
}
```

#### POST `/locations` — holistikCreateLocation

Response DTO: `LocationView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field LocationView; makna sesuai domain dan aturan operasi. |
| `physicalType` | string | Wajib | physicalType — field LocationView; makna sesuai domain dan aturan operasi. |
| `parentLocationId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `addressLine` | string | Opsional | addressLine — field LocationView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "code": "DEMO-001",
  "name": "Master Demo",
  "physicalType": "room"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "physicalType": "room",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createlocation"
  }
}
```

#### PATCH `/locations/{id}` — holistikPatchLocation

Response DTO: `LocationView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field LocationView; makna sesuai domain dan aturan operasi. |
| `physicalType` | string | Wajib | physicalType — field LocationView; makna sesuai domain dan aturan operasi. |
| `parentLocationId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `addressLine` | string | Opsional | addressLine — field LocationView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "name": "Master Demo"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "physicalType": "room",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-patchlocation"
  }
}
```

#### POST `/service-units` — holistikCreateUnit

Response DTO: `UnitView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field UnitView; makna sesuai domain dan aturan operasi. |
| `serviceType` | string | Wajib | serviceType — field UnitView; makna sesuai domain dan aturan operasi. |
| `locationId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `parentUnitId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "code": "DEMO-001",
  "name": "Master Demo",
  "serviceType": "consultation"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "serviceType": "consultation",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createunit"
  }
}
```

#### PATCH `/service-units/{id}` — holistikPatchUnit

Response DTO: `UnitView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field UnitView; makna sesuai domain dan aturan operasi. |
| `serviceType` | string | Wajib | serviceType — field UnitView; makna sesuai domain dan aturan operasi. |
| `locationId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `parentUnitId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "name": "Master Demo"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "serviceType": "consultation",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-patchunit"
  }
}
```

### iam

#### POST `/users` — holistikCreateUser

Response DTO: `UserView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `username` | string | Wajib | username — field UserView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "username": "demo.user",
  "authSubject": "synthetic-subject"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "username": "demo.user",
    "status": "invited",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createuser"
  }
}
```

#### POST `/role-assignments` — holistikAssignRole

Response DTO: `AssignmentView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `userId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `roleId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `practitionerId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "userId": "20000000-0000-4000-8000-000000000008",
  "roleId": "20000000-0000-4000-8000-000000000007",
  "effectiveFrom": "2026-12-01T00:00:00Z"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "userId": "20000000-0000-4000-8000-000000000008",
    "roleId": "20000000-0000-4000-8000-000000000007",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "requested",
    "version": 1
  },
  "meta": {
    "traceId": "demo-assignrole"
  }
}
```

#### POST `/role-assignments/{id}/approve` — holistikApproveRole

Response DTO: `AssignmentView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `userId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `roleId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `practitionerId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "userId": "20000000-0000-4000-8000-000000000008",
    "roleId": "20000000-0000-4000-8000-000000000007",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "approved",
    "version": 1
  },
  "meta": {
    "traceId": "demo-approverole"
  }
}
```

#### POST `/role-assignments/{id}/revoke` — holistikRevokeRole

Response DTO: `AssignmentView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `userId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `roleId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `practitionerId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "userId": "20000000-0000-4000-8000-000000000008",
    "roleId": "20000000-0000-4000-8000-000000000007",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "revoked",
    "version": 1
  },
  "meta": {
    "traceId": "demo-revokerole"
  }
}
```

### staff

#### POST `/practitioners` — holistikCreatePractitioner

Response DTO: `PractitionerView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `fullName` | string | Wajib | fullName — field PractitionerView; makna sesuai domain dan aturan operasi. |
| `professionCode` | string | Wajib | professionCode — field PractitionerView; makna sesuai domain dan aturan operasi. |
| `specialtyCode` | string | Opsional | specialtyCode — field PractitionerView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "fullName": "Praktisi Demo",
  "professionCode": "demo-profession"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "fullName": "Praktisi Demo",
    "professionCode": "demo-profession",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createpractitioner"
  }
}
```

#### POST `/staff-members` — holistikCreateStaffMember

Response DTO: `StaffView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `staffNo` | string | Wajib | staffNo — field StaffView; makna sesuai domain dan aturan operasi. |
| `fullName` | string | Wajib | fullName — field StaffView; makna sesuai domain dan aturan operasi. |
| `employmentStatus` | string | Wajib | employmentStatus — field StaffView; makna sesuai domain dan aturan operasi. |
| `unitId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `practitionerId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "staffNo": "STAFF-DEMO",
  "fullName": "Praktisi Demo",
  "employmentStatus": "demo"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "staffNo": "STAFF-DEMO",
    "fullName": "Praktisi Demo",
    "employmentStatus": "demo",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createstaffmember"
  }
}
```

#### POST `/practitioners/{id}/credentials` — holistikCreateCredential

Response DTO: `CredentialView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `practitionerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `type` | string | Wajib | type — field CredentialView; makna sesuai domain dan aturan operasi. |
| `validFrom` | string (date) | Wajib | Awal masa berlaku izin/kredensial. |
| `validTo` | string (date) | Opsional | Akhir masa berlaku sesuai dokumen, dapat tidak tersedia. |
| `reviewStatus` | string | Wajib | Status review terpisah dari aktivasi operasional. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "type": "demo-credential",
  "number": "DEMO-NONREAL",
  "validFrom": "2026-12-01"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "practitionerId": "20000000-0000-4000-8000-000000000004",
    "type": "demo-credential",
    "validFrom": "2026-12-01",
    "reviewStatus": "pending",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createcredential"
  }
}
```

#### POST `/credentials/{id}/verify` — holistikVerifyCredential

Response DTO: `CredentialView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `practitionerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `type` | string | Wajib | type — field CredentialView; makna sesuai domain dan aturan operasi. |
| `validFrom` | string (date) | Wajib | Awal masa berlaku izin/kredensial. |
| `validTo` | string (date) | Opsional | Akhir masa berlaku sesuai dokumen, dapat tidak tersedia. |
| `reviewStatus` | string | Wajib | Status review terpisah dari aktivasi operasional. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "decision": "verified",
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "practitionerId": "20000000-0000-4000-8000-000000000004",
    "type": "demo-credential",
    "validFrom": "2026-12-01",
    "reviewStatus": "verified",
    "version": 1
  },
  "meta": {
    "traceId": "demo-verifycredential"
  }
}
```

#### POST `/clinical-privileges` — holistikCreatePrivilege

Response DTO: `PrivilegeView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `practitionerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `serviceCode` | string | Wajib | serviceCode — field PrivilegeView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "practitionerId": "20000000-0000-4000-8000-000000000004",
  "unitId": "20000000-0000-4000-8000-000000000002",
  "serviceCode": "DEMO-SVC",
  "effectiveFrom": "2026-12-01T00:00:00Z"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "practitionerId": "20000000-0000-4000-8000-000000000004",
    "unitId": "20000000-0000-4000-8000-000000000002",
    "serviceCode": "DEMO-SVC",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "requested",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createprivilege"
  }
}
```

### schedule

#### GET `/schedules` — holistikListSchedules

Response DTO: `ScheduleView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `practitionerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `locationId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `weekday` | integer | Wajib | weekday — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `startTime` | string | Wajib | startTime — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `endTime` | string | Wajib | endTime — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `slotMinutes` | integer | Wajib | slotMinutes — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `capacity` | integer | Wajib | capacity — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "practitionerId": "20000000-0000-4000-8000-000000000004",
      "unitId": "20000000-0000-4000-8000-000000000002",
      "locationId": "20000000-0000-4000-8000-000000000006",
      "weekday": 1,
      "startTime": "08:00",
      "endTime": "12:00",
      "slotMinutes": 15,
      "capacity": 16,
      "effectiveFrom": "2026-12-01",
      "status": "draft",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listschedules",
    "nextCursor": null
  }
}
```

#### POST `/operating-hours` — holistikCreateOperatingHours

Response DTO: `OperatingHoursView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `unitId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `weekday` | integer | Wajib | weekday — field OperatingHoursView; makna sesuai domain dan aturan operasi. |
| `openTime` | string | Wajib | openTime — field OperatingHoursView; makna sesuai domain dan aturan operasi. |
| `closeTime` | string | Wajib | closeTime — field OperatingHoursView; makna sesuai domain dan aturan operasi. |
| `spansMidnight` | boolean | Wajib | spansMidnight — field OperatingHoursView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "weekday": 1,
  "openTime": "08:00",
  "closeTime": "12:00",
  "spansMidnight": false,
  "effectiveFrom": "2026-12-01"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "weekday": 1,
    "openTime": "08:00",
    "closeTime": "12:00",
    "spansMidnight": false,
    "effectiveFrom": "2026-12-01",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createoperatinghours"
  }
}
```

#### POST `/calendar-exceptions` — holistikCreateCalendarException

Response DTO: `CalendarExceptionView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `unitId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `localDate` | string (date) | Wajib | localDate — field CalendarExceptionView; makna sesuai domain dan aturan operasi. |
| `kind` | string | Wajib | kind — field CalendarExceptionView; makna sesuai domain dan aturan operasi. |
| `openTime` | string | Opsional | openTime — field CalendarExceptionView; makna sesuai domain dan aturan operasi. |
| `closeTime` | string | Opsional | closeTime — field CalendarExceptionView; makna sesuai domain dan aturan operasi. |
| `reason` | string | Wajib | reason — field CalendarExceptionView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "localDate": "2026-12-01",
  "kind": "closed",
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "localDate": "2026-12-01",
    "kind": "closed",
    "reason": "Alasan sintetis untuk review",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createcalendarexception"
  }
}
```

#### POST `/practitioner-schedules` — holistikCreateSchedule

Response DTO: `ScheduleView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `practitionerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `locationId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `weekday` | integer | Wajib | weekday — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `startTime` | string | Wajib | startTime — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `endTime` | string | Wajib | endTime — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `slotMinutes` | integer | Wajib | slotMinutes — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `capacity` | integer | Wajib | capacity — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "practitionerId": "20000000-0000-4000-8000-000000000004",
  "unitId": "20000000-0000-4000-8000-000000000002",
  "locationId": "20000000-0000-4000-8000-000000000006",
  "weekday": 1,
  "startTime": "08:00",
  "endTime": "12:00",
  "slotMinutes": 15,
  "capacity": 16,
  "effectiveFrom": "2026-12-01"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "practitionerId": "20000000-0000-4000-8000-000000000004",
    "unitId": "20000000-0000-4000-8000-000000000002",
    "locationId": "20000000-0000-4000-8000-000000000006",
    "weekday": 1,
    "startTime": "08:00",
    "endTime": "12:00",
    "slotMinutes": 15,
    "capacity": 16,
    "effectiveFrom": "2026-12-01",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createschedule"
  }
}
```

#### POST `/practitioner-schedules/{id}/publish` — holistikPublishSchedule

Response DTO: `ScheduleView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `practitionerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `locationId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `weekday` | integer | Wajib | weekday — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `startTime` | string | Wajib | startTime — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `endTime` | string | Wajib | endTime — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `slotMinutes` | integer | Wajib | slotMinutes — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `capacity` | integer | Wajib | capacity — field ScheduleView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "practitionerId": "20000000-0000-4000-8000-000000000004",
    "unitId": "20000000-0000-4000-8000-000000000002",
    "locationId": "20000000-0000-4000-8000-000000000006",
    "weekday": 1,
    "startTime": "08:00",
    "endTime": "12:00",
    "slotMinutes": 15,
    "capacity": 16,
    "effectiveFrom": "2026-12-01",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-publishschedule"
  }
}
```

#### POST `/schedule-exceptions` — holistikCreateException

Response DTO: `ScheduleExceptionView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `scheduleId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `localDate` | string (date) | Wajib | localDate — field ScheduleExceptionView; makna sesuai domain dan aturan operasi. |
| `kind` | string | Wajib | kind — field ScheduleExceptionView; makna sesuai domain dan aturan operasi. |
| `substitutePractitionerId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `reason` | string | Wajib | reason — field ScheduleExceptionView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "scheduleId": "20000000-0000-4000-8000-000000000023",
  "localDate": "2026-12-01",
  "kind": "leave",
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "scheduleId": "20000000-0000-4000-8000-000000000023",
    "localDate": "2026-12-01",
    "kind": "leave",
    "reason": "Alasan sintetis untuk review",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createexception"
  }
}
```

### service

#### POST `/service-catalog` — holistikCreateService

Response DTO: `ServiceView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field ServiceView; makna sesuai domain dan aturan operasi. |
| `serviceType` | string | Wajib | serviceType — field ServiceView; makna sesuai domain dan aturan operasi. |
| `unitId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `licenseId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `requiresConsent` | boolean | Wajib | requiresConsent — field ServiceView; makna sesuai domain dan aturan operasi. |
| `requiresPrivilege` | boolean | Wajib | requiresPrivilege — field ServiceView; makna sesuai domain dan aturan operasi. |
| `billable` | boolean | Wajib | billable — field ServiceView; makna sesuai domain dan aturan operasi. |
| `clinicalConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "code": "DEMO-001",
  "name": "Master Demo",
  "serviceType": "consultation",
  "unitId": "20000000-0000-4000-8000-000000000002",
  "requiresConsent": false,
  "requiresPrivilege": false,
  "billable": true
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "serviceType": "consultation",
    "unitId": "20000000-0000-4000-8000-000000000002",
    "requiresConsent": false,
    "requiresPrivilege": false,
    "billable": true,
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createservice"
  }
}
```

#### PATCH `/service-catalog/{id}` — holistikPatchService

Response DTO: `ServiceView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field ServiceView; makna sesuai domain dan aturan operasi. |
| `serviceType` | string | Wajib | serviceType — field ServiceView; makna sesuai domain dan aturan operasi. |
| `unitId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `licenseId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `requiresConsent` | boolean | Wajib | requiresConsent — field ServiceView; makna sesuai domain dan aturan operasi. |
| `requiresPrivilege` | boolean | Wajib | requiresPrivilege — field ServiceView; makna sesuai domain dan aturan operasi. |
| `billable` | boolean | Wajib | billable — field ServiceView; makna sesuai domain dan aturan operasi. |
| `clinicalConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "name": "Master Demo"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "serviceType": "consultation",
    "unitId": "20000000-0000-4000-8000-000000000002",
    "requiresConsent": false,
    "requiresPrivilege": false,
    "billable": true,
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-patchservice"
  }
}
```

#### POST `/service-catalog/{id}/activate` — holistikActivateService

Response DTO: `ServiceView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field ServiceView; makna sesuai domain dan aturan operasi. |
| `serviceType` | string | Wajib | serviceType — field ServiceView; makna sesuai domain dan aturan operasi. |
| `unitId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `licenseId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `requiresConsent` | boolean | Wajib | requiresConsent — field ServiceView; makna sesuai domain dan aturan operasi. |
| `requiresPrivilege` | boolean | Wajib | requiresPrivilege — field ServiceView; makna sesuai domain dan aturan operasi. |
| `billable` | boolean | Wajib | billable — field ServiceView; makna sesuai domain dan aturan operasi. |
| `clinicalConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "serviceType": "consultation",
    "unitId": "20000000-0000-4000-8000-000000000002",
    "requiresConsent": false,
    "requiresPrivilege": false,
    "billable": true,
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-activateservice"
  }
}
```

#### POST `/service-catalog/{id}/deactivate` — holistikDeactivateService

Response DTO: `ServiceView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field ServiceView; makna sesuai domain dan aturan operasi. |
| `serviceType` | string | Wajib | serviceType — field ServiceView; makna sesuai domain dan aturan operasi. |
| `unitId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `licenseId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `requiresConsent` | boolean | Wajib | requiresConsent — field ServiceView; makna sesuai domain dan aturan operasi. |
| `requiresPrivilege` | boolean | Wajib | requiresPrivilege — field ServiceView; makna sesuai domain dan aturan operasi. |
| `billable` | boolean | Wajib | billable — field ServiceView; makna sesuai domain dan aturan operasi. |
| `clinicalConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "serviceType": "consultation",
    "unitId": "20000000-0000-4000-8000-000000000002",
    "requiresConsent": false,
    "requiresPrivilege": false,
    "billable": true,
    "status": "inactive",
    "version": 1
  },
  "meta": {
    "traceId": "demo-deactivateservice"
  }
}
```

### observation

#### GET `/observation-types` — holistikListObservationTypes

Response DTO: `ObservationTypeView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `valueType` | string | Wajib | valueType — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `conceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `categoryCode` | string | Opsional | categoryCode — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "code": "DEMO-001",
      "name": "Master Demo",
      "valueType": "quantity",
      "conceptId": "20000000-0000-4000-8000-000000000009",
      "status": "draft",
      "version": 1,
      "unitConceptId": "20000000-0000-4000-8000-000000000010"
    }
  ],
  "meta": {
    "traceId": "demo-listobservationtypes",
    "nextCursor": null
  }
}
```

#### POST `/observation-types` — holistikCreateObservationType

Response DTO: `ObservationTypeView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `valueType` | string | Wajib | valueType — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `conceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `categoryCode` | string | Opsional | categoryCode — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "code": "DEMO-001",
  "name": "Master Demo",
  "valueType": "quantity",
  "conceptId": "20000000-0000-4000-8000-000000000009",
  "unitConceptId": "20000000-0000-4000-8000-000000000010"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "valueType": "quantity",
    "conceptId": "20000000-0000-4000-8000-000000000009",
    "status": "draft",
    "version": 1,
    "unitConceptId": "20000000-0000-4000-8000-000000000010"
  },
  "meta": {
    "traceId": "demo-createobservationtype"
  }
}
```

#### POST `/observation-types/{id}/activate` — holistikActivateObservationType

Response DTO: `ObservationTypeView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `valueType` | string | Wajib | valueType — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `conceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `unitConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `categoryCode` | string | Opsional | categoryCode — field ObservationTypeView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "valueType": "quantity",
    "conceptId": "20000000-0000-4000-8000-000000000009",
    "status": "active",
    "version": 1,
    "unitConceptId": "20000000-0000-4000-8000-000000000010"
  },
  "meta": {
    "traceId": "demo-activateobservationtype"
  }
}
```

### terminology

#### GET `/terminology/releases` — holistikListTerminologyReleases

Response DTO: `ReleaseView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `systemUri` | string | Wajib | systemUri — field ReleaseView; makna sesuai domain dan aturan operasi. |
| `releaseVersion` | string | Wajib | releaseVersion — field ReleaseView; makna sesuai domain dan aturan operasi. |
| `sourceUri` | string | Opsional | Provenance sumber, tidak digunakan untuk fetch arbitrer. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `publishedAt` | string (date-time) | Opsional | publishedAt — field ReleaseView; makna sesuai domain dan aturan operasi. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "systemUri": "https://example.invalid/code-system",
      "releaseVersion": "demo-1",
      "status": "published"
    }
  ],
  "meta": {
    "traceId": "demo-listterminologyreleases",
    "nextCursor": null
  }
}
```

#### GET `/terminology/concepts` — holistikSearchConcepts

Response DTO: `ConceptView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `releaseId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `display` | string | Wajib | display — field ConceptView; makna sesuai domain dan aturan operasi. |
| `active` | boolean | Wajib | active — field ConceptView; makna sesuai domain dan aturan operasi. |
| `conceptKind` | string | Opsional | conceptKind — field ConceptView; makna sesuai domain dan aturan operasi. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "releaseId": "20000000-0000-4000-8000-000000000011",
      "code": "DEMO-001",
      "display": "Konsep sintetis",
      "active": true
    }
  ],
  "meta": {
    "traceId": "demo-searchconcepts",
    "nextCursor": null
  }
}
```

#### POST `/terminology/validate` — holistikValidateConcept

Response DTO: `ValidationResult`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `valid` | boolean | Wajib | Lihat kontrak domain. |
| `reasons` | array | Wajib | Lihat kontrak domain. |
| `releaseVersion` | string | Wajib | Lihat kontrak domain. |

Request sintetis:

```json
{
  "conceptId": "20000000-0000-4000-8000-000000000009",
  "useCase": "rme-rj",
  "targetPath": "Observation.code.coding"
}
```

Response sintetis:

```json
{
  "data": {
    "valid": true,
    "reasons": [],
    "releaseVersion": "demo-1"
  },
  "meta": {
    "traceId": "demo-validateconcept"
  }
}
```

#### GET `/terminology/mappings` — holistikListMappings

Response DTO: `MappingView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `sourceKind` | string | Wajib | sourceKind — field MappingView; makna sesuai domain dan aturan operasi. |
| `localCode` | string | Wajib | localCode — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `targetSystem` | string | Wajib | targetSystem — field MappingView; makna sesuai domain dan aturan operasi. |
| `useCase` | string | Wajib | useCase — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetPath` | string | Wajib | targetPath — field MappingView; makna sesuai domain dan aturan operasi. |
| `equivalence` | string | Wajib | equivalence — field MappingView; makna sesuai domain dan aturan operasi. |
| `mappingVersion` | integer | Wajib | mappingVersion — field MappingView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "sourceKind": "observation",
      "localCode": "LOCAL-DEMO",
      "targetConceptId": "20000000-0000-4000-8000-000000000012",
      "targetSystem": "SATUSEHAT",
      "useCase": "rme-rj",
      "targetPath": "Observation.code.coding",
      "equivalence": "equivalent",
      "mappingVersion": 1,
      "effectiveFrom": "2026-12-01T00:00:00Z",
      "status": "draft",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listmappings",
    "nextCursor": null
  }
}
```

#### POST `/terminology/mappings` — holistikCreateMapping

Response DTO: `MappingView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `sourceKind` | string | Wajib | sourceKind — field MappingView; makna sesuai domain dan aturan operasi. |
| `localCode` | string | Wajib | localCode — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `targetSystem` | string | Wajib | targetSystem — field MappingView; makna sesuai domain dan aturan operasi. |
| `useCase` | string | Wajib | useCase — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetPath` | string | Wajib | targetPath — field MappingView; makna sesuai domain dan aturan operasi. |
| `equivalence` | string | Wajib | equivalence — field MappingView; makna sesuai domain dan aturan operasi. |
| `mappingVersion` | integer | Wajib | mappingVersion — field MappingView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "sourceKind": "observation",
  "localCode": "LOCAL-DEMO",
  "targetConceptId": "20000000-0000-4000-8000-000000000012",
  "targetSystem": "SATUSEHAT",
  "useCase": "rme-rj",
  "targetPath": "Observation.code.coding",
  "equivalence": "equivalent",
  "effectiveFrom": "2026-12-01T00:00:00Z",
  "rationale": "Alasan pemetaan sintetis"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "sourceKind": "observation",
    "localCode": "LOCAL-DEMO",
    "targetConceptId": "20000000-0000-4000-8000-000000000012",
    "targetSystem": "SATUSEHAT",
    "useCase": "rme-rj",
    "targetPath": "Observation.code.coding",
    "equivalence": "equivalent",
    "mappingVersion": 1,
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createmapping"
  }
}
```

#### POST `/terminology/mappings/{id}/validate` — holistikValidateMapping

Response DTO: `MappingView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `sourceKind` | string | Wajib | sourceKind — field MappingView; makna sesuai domain dan aturan operasi. |
| `localCode` | string | Wajib | localCode — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `targetSystem` | string | Wajib | targetSystem — field MappingView; makna sesuai domain dan aturan operasi. |
| `useCase` | string | Wajib | useCase — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetPath` | string | Wajib | targetPath — field MappingView; makna sesuai domain dan aturan operasi. |
| `equivalence` | string | Wajib | equivalence — field MappingView; makna sesuai domain dan aturan operasi. |
| `mappingVersion` | integer | Wajib | mappingVersion — field MappingView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "sourceKind": "observation",
    "localCode": "LOCAL-DEMO",
    "targetConceptId": "20000000-0000-4000-8000-000000000012",
    "targetSystem": "SATUSEHAT",
    "useCase": "rme-rj",
    "targetPath": "Observation.code.coding",
    "equivalence": "equivalent",
    "mappingVersion": 1,
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "validated",
    "version": 1
  },
  "meta": {
    "traceId": "demo-validatemapping"
  }
}
```

#### POST `/terminology/mappings/{id}/activate` — holistikActivateMapping

Response DTO: `MappingView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `sourceKind` | string | Wajib | sourceKind — field MappingView; makna sesuai domain dan aturan operasi. |
| `localCode` | string | Wajib | localCode — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `targetSystem` | string | Wajib | targetSystem — field MappingView; makna sesuai domain dan aturan operasi. |
| `useCase` | string | Wajib | useCase — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetPath` | string | Wajib | targetPath — field MappingView; makna sesuai domain dan aturan operasi. |
| `equivalence` | string | Wajib | equivalence — field MappingView; makna sesuai domain dan aturan operasi. |
| `mappingVersion` | integer | Wajib | mappingVersion — field MappingView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "sourceKind": "observation",
    "localCode": "LOCAL-DEMO",
    "targetConceptId": "20000000-0000-4000-8000-000000000012",
    "targetSystem": "SATUSEHAT",
    "useCase": "rme-rj",
    "targetPath": "Observation.code.coding",
    "equivalence": "equivalent",
    "mappingVersion": 1,
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-activatemapping"
  }
}
```

#### POST `/terminology/mappings/{id}/retire` — holistikRetireMapping

Response DTO: `MappingView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `sourceKind` | string | Wajib | sourceKind — field MappingView; makna sesuai domain dan aturan operasi. |
| `localCode` | string | Wajib | localCode — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `targetSystem` | string | Wajib | targetSystem — field MappingView; makna sesuai domain dan aturan operasi. |
| `useCase` | string | Wajib | useCase — field MappingView; makna sesuai domain dan aturan operasi. |
| `targetPath` | string | Wajib | targetPath — field MappingView; makna sesuai domain dan aturan operasi. |
| `equivalence` | string | Wajib | equivalence — field MappingView; makna sesuai domain dan aturan operasi. |
| `mappingVersion` | integer | Wajib | mappingVersion — field MappingView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "sourceKind": "observation",
    "localCode": "LOCAL-DEMO",
    "targetConceptId": "20000000-0000-4000-8000-000000000012",
    "targetSystem": "SATUSEHAT",
    "useCase": "rme-rj",
    "targetPath": "Observation.code.coding",
    "equivalence": "equivalent",
    "mappingVersion": 1,
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "retired",
    "version": 1
  },
  "meta": {
    "traceId": "demo-retiremapping"
  }
}
```

### import

#### POST `/master-imports` — holistikCreateMasterImport

Response DTO: `ImportAccepted`. HTTP 202.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `batchId` | string (uuid) | Wajib | ID batch master terkait; identitas job/batch masih review. |
| `jobId` | string (uuid) | Wajib | Kandidat ID job async; bukan ACK atau status selesai. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `action` | string | Wajib | action — field ImportAccepted; makna sesuai domain dan aturan operasi. |

Request sintetis:

```json
{
  "sourceFileId": "20000000-0000-4000-8000-000000000019",
  "scopeKind": "tenant",
  "importKind": "demo-catalog",
  "sourceUri": "https://example.invalid/catalog"
}
```

Response sintetis:

```json
{
  "data": {
    "batchId": "20000000-0000-4000-8000-000000000015",
    "jobId": "20000000-0000-4000-8000-000000000016",
    "status": "queued",
    "action": "import"
  },
  "meta": {
    "traceId": "demo-createmasterimport"
  }
}
```

#### GET `/master-imports/{id}` — holistikGetMasterImport

Response DTO: `ImportView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `scopeKind` | string | Wajib | scopeKind — field ImportView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `totalRows` | integer | Wajib | totalRows — field ImportView; makna sesuai domain dan aturan operasi. |
| `validRows` | integer | Wajib | validRows — field ImportView; makna sesuai domain dan aturan operasi. |
| `rejectedRows` | integer | Wajib | rejectedRows — field ImportView; makna sesuai domain dan aturan operasi. |
| `errorCode` | string | Opsional | Kode error aman, tanpa raw payload. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "scopeKind": "tenant",
    "status": "validated",
    "totalRows": 10,
    "validRows": 8,
    "rejectedRows": 2,
    "version": 1
  },
  "meta": {
    "traceId": "demo-getmasterimport"
  }
}
```

#### GET `/master-imports/{id}/rows` — holistikListImportRows

Response DTO: `ImportRowView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `rowNo` | integer | Wajib | Nomor baris impor; base index kandidat 1. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `errorCode` | string | Opsional | Kode error aman, tanpa raw payload. |

Response sintetis:

```json
{
  "data": [
    {
      "rowNo": 1,
      "status": "rejected",
      "errorCode": "DEMO_INVALID_ROW"
    }
  ],
  "meta": {
    "traceId": "demo-listimportrows",
    "nextCursor": null
  }
}
```

#### POST `/master-imports/{id}/validate` — holistikValidateImport

Response DTO: `ImportAccepted`. HTTP 202.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `batchId` | string (uuid) | Wajib | ID batch master terkait; identitas job/batch masih review. |
| `jobId` | string (uuid) | Wajib | Kandidat ID job async; bukan ACK atau status selesai. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `action` | string | Wajib | action — field ImportAccepted; makna sesuai domain dan aturan operasi. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "batchId": "20000000-0000-4000-8000-000000000015",
    "jobId": "20000000-0000-4000-8000-000000000016",
    "status": "queued",
    "action": "validate"
  },
  "meta": {
    "traceId": "demo-validateimport"
  }
}
```

#### POST `/master-imports/{id}/publish` — holistikPublishImport

Response DTO: `ImportAccepted`. HTTP 202.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `batchId` | string (uuid) | Wajib | ID batch master terkait; identitas job/batch masih review. |
| `jobId` | string (uuid) | Wajib | Kandidat ID job async; bukan ACK atau status selesai. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `action` | string | Wajib | action — field ImportAccepted; makna sesuai domain dan aturan operasi. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "batchId": "20000000-0000-4000-8000-000000000015",
    "jobId": "20000000-0000-4000-8000-000000000016",
    "status": "queued",
    "action": "publish"
  },
  "meta": {
    "traceId": "demo-publishimport"
  }
}
```

### drug

#### GET `/drug-products` — holistikListDrugProducts

Response DTO: `DrugView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `skuCode` | string | Wajib | skuCode — field DrugView; makna sesuai domain dan aturan operasi. |
| `name` | string | Wajib | name — field DrugView; makna sesuai domain dan aturan operasi. |
| `genericName` | string | Opsional | genericName — field DrugView; makna sesuai domain dan aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `baseUnitConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `strengthDisplay` | string | Opsional | strengthDisplay — field DrugView; makna sesuai domain dan aturan operasi. |
| `highAlert` | boolean | Wajib | highAlert — field DrugView; makna sesuai domain dan aturan operasi. |
| `lasa` | boolean | Wajib | lasa — field DrugView; makna sesuai domain dan aturan operasi. |
| `controlledClass` | string | Opsional | controlledClass — field DrugView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `mappingStatus` | string | Wajib | Kandidat kesiapan mapping; tidak sama dengan status aktif lokal. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "skuCode": "SKU-DEMO",
      "name": "Master Demo",
      "baseUnitConceptId": "20000000-0000-4000-8000-000000000010",
      "highAlert": false,
      "lasa": false,
      "status": "draft",
      "mappingStatus": "unmapped",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listdrugproducts",
    "nextCursor": null
  }
}
```

#### POST `/drug-products` — holistikCreateDrugProduct

Response DTO: `DrugView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `skuCode` | string | Wajib | skuCode — field DrugView; makna sesuai domain dan aturan operasi. |
| `name` | string | Wajib | name — field DrugView; makna sesuai domain dan aturan operasi. |
| `genericName` | string | Opsional | genericName — field DrugView; makna sesuai domain dan aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `baseUnitConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `strengthDisplay` | string | Opsional | strengthDisplay — field DrugView; makna sesuai domain dan aturan operasi. |
| `highAlert` | boolean | Wajib | highAlert — field DrugView; makna sesuai domain dan aturan operasi. |
| `lasa` | boolean | Wajib | lasa — field DrugView; makna sesuai domain dan aturan operasi. |
| `controlledClass` | string | Opsional | controlledClass — field DrugView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `mappingStatus` | string | Wajib | Kandidat kesiapan mapping; tidak sama dengan status aktif lokal. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "skuCode": "SKU-DEMO",
  "name": "Master Demo",
  "baseUnitConceptId": "20000000-0000-4000-8000-000000000010",
  "highAlert": false,
  "lasa": false,
  "ingredients": [
    {
      "ingredientConceptId": "20000000-0000-4000-8000-000000000025"
    }
  ],
  "unitConversions": [
    {
      "fromUnitId": "20000000-0000-4000-8000-000000000024",
      "factorToBase": "10.0"
    }
  ]
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "skuCode": "SKU-DEMO",
    "name": "Master Demo",
    "baseUnitConceptId": "20000000-0000-4000-8000-000000000010",
    "highAlert": false,
    "lasa": false,
    "status": "draft",
    "mappingStatus": "unmapped",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createdrugproduct"
  }
}
```

#### PATCH `/drug-products/{id}` — holistikPatchDrugProduct

Response DTO: `DrugView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `skuCode` | string | Wajib | skuCode — field DrugView; makna sesuai domain dan aturan operasi. |
| `name` | string | Wajib | name — field DrugView; makna sesuai domain dan aturan operasi. |
| `genericName` | string | Opsional | genericName — field DrugView; makna sesuai domain dan aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `baseUnitConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `strengthDisplay` | string | Opsional | strengthDisplay — field DrugView; makna sesuai domain dan aturan operasi. |
| `highAlert` | boolean | Wajib | highAlert — field DrugView; makna sesuai domain dan aturan operasi. |
| `lasa` | boolean | Wajib | lasa — field DrugView; makna sesuai domain dan aturan operasi. |
| `controlledClass` | string | Opsional | controlledClass — field DrugView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `mappingStatus` | string | Wajib | Kandidat kesiapan mapping; tidak sama dengan status aktif lokal. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "name": "Master Demo"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "skuCode": "SKU-DEMO",
    "name": "Master Demo",
    "baseUnitConceptId": "20000000-0000-4000-8000-000000000010",
    "highAlert": false,
    "lasa": false,
    "status": "draft",
    "mappingStatus": "unmapped",
    "version": 1
  },
  "meta": {
    "traceId": "demo-patchdrugproduct"
  }
}
```

#### POST `/drug-products/{id}/activate` — holistikActivateDrugProduct

Response DTO: `DrugView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `skuCode` | string | Wajib | skuCode — field DrugView; makna sesuai domain dan aturan operasi. |
| `name` | string | Wajib | name — field DrugView; makna sesuai domain dan aturan operasi. |
| `genericName` | string | Opsional | genericName — field DrugView; makna sesuai domain dan aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `baseUnitConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `strengthDisplay` | string | Opsional | strengthDisplay — field DrugView; makna sesuai domain dan aturan operasi. |
| `highAlert` | boolean | Wajib | highAlert — field DrugView; makna sesuai domain dan aturan operasi. |
| `lasa` | boolean | Wajib | lasa — field DrugView; makna sesuai domain dan aturan operasi. |
| `controlledClass` | string | Opsional | controlledClass — field DrugView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `mappingStatus` | string | Wajib | Kandidat kesiapan mapping; tidak sama dengan status aktif lokal. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "skuCode": "SKU-DEMO",
    "name": "Master Demo",
    "baseUnitConceptId": "20000000-0000-4000-8000-000000000010",
    "highAlert": false,
    "lasa": false,
    "status": "active",
    "mappingStatus": "unmapped",
    "version": 1
  },
  "meta": {
    "traceId": "demo-activatedrugproduct"
  }
}
```

#### POST `/drug-products/{id}/deactivate` — holistikDeactivateDrugProduct

Response DTO: `DrugView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `skuCode` | string | Wajib | skuCode — field DrugView; makna sesuai domain dan aturan operasi. |
| `name` | string | Wajib | name — field DrugView; makna sesuai domain dan aturan operasi. |
| `genericName` | string | Opsional | genericName — field DrugView; makna sesuai domain dan aturan operasi. |
| `doseFormConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `baseUnitConceptId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `strengthDisplay` | string | Opsional | strengthDisplay — field DrugView; makna sesuai domain dan aturan operasi. |
| `highAlert` | boolean | Wajib | highAlert — field DrugView; makna sesuai domain dan aturan operasi. |
| `lasa` | boolean | Wajib | lasa — field DrugView; makna sesuai domain dan aturan operasi. |
| `controlledClass` | string | Opsional | controlledClass — field DrugView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `mappingStatus` | string | Wajib | Kandidat kesiapan mapping; tidak sama dengan status aktif lokal. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "skuCode": "SKU-DEMO",
    "name": "Master Demo",
    "baseUnitConceptId": "20000000-0000-4000-8000-000000000010",
    "highAlert": false,
    "lasa": false,
    "status": "inactive",
    "mappingStatus": "unmapped",
    "version": 1
  },
  "meta": {
    "traceId": "demo-deactivatedrugproduct"
  }
}
```

### formulary

#### GET `/formularies` — holistikListFormularies

Response DTO: `FormularyView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `formularyCode` | string | Wajib | formularyCode — field FormularyView; makna sesuai domain dan aturan operasi. |
| `revisionNo` | integer | Wajib | revisionNo — field FormularyView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `itemCount` | integer | Wajib | Jumlah item versi, bukan daftar obat lengkap. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "formularyCode": "FORM-DEMO",
      "revisionNo": 1,
      "effectiveFrom": "2026-12-01T00:00:00Z",
      "status": "draft",
      "itemCount": 1,
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listformularies",
    "nextCursor": null
  }
}
```

#### POST `/formularies` — holistikCreateFormulary

Response DTO: `FormularyView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `formularyCode` | string | Wajib | formularyCode — field FormularyView; makna sesuai domain dan aturan operasi. |
| `revisionNo` | integer | Wajib | revisionNo — field FormularyView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `itemCount` | integer | Wajib | Jumlah item versi, bukan daftar obat lengkap. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "formularyCode": "FORM-DEMO",
  "revisionNo": 1,
  "effectiveFrom": "2026-12-01T00:00:00Z",
  "items": [
    {
      "drugId": "20000000-0000-4000-8000-000000000017",
      "requiresOverride": false
    }
  ]
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "formularyCode": "FORM-DEMO",
    "revisionNo": 1,
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "draft",
    "itemCount": 1,
    "version": 1
  },
  "meta": {
    "traceId": "demo-createformulary"
  }
}
```

#### POST `/formularies/{id}/approve` — holistikApproveFormulary

Response DTO: `FormularyView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `formularyCode` | string | Wajib | formularyCode — field FormularyView; makna sesuai domain dan aturan operasi. |
| `revisionNo` | integer | Wajib | revisionNo — field FormularyView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `itemCount` | integer | Wajib | Jumlah item versi, bukan daftar obat lengkap. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "formularyCode": "FORM-DEMO",
    "revisionNo": 1,
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "approved",
    "itemCount": 1,
    "version": 1
  },
  "meta": {
    "traceId": "demo-approveformulary"
  }
}
```

#### POST `/formularies/{id}/publish` — holistikPublishFormulary

Response DTO: `FormularyView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `formularyCode` | string | Wajib | formularyCode — field FormularyView; makna sesuai domain dan aturan operasi. |
| `revisionNo` | integer | Wajib | revisionNo — field FormularyView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `itemCount` | integer | Wajib | Jumlah item versi, bukan daftar obat lengkap. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "formularyCode": "FORM-DEMO",
    "revisionNo": 1,
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "active",
    "itemCount": 1,
    "version": 1
  },
  "meta": {
    "traceId": "demo-publishformulary"
  }
}
```

### payer

#### POST `/payers` — holistikCreatePayer

Response DTO: `PayerView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field PayerView; makna sesuai domain dan aturan operasi. |
| `payerType` | string | Wajib | payerType — field PayerView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "code": "DEMO-001",
  "name": "Master Demo",
  "payerType": "self_pay"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "payerType": "self_pay",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createpayer"
  }
}
```

#### POST `/payers/{id}/activate` — holistikActivatePayer

Response DTO: `PayerView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `code` | string | Wajib | Kode string, pertahankan leading zero. |
| `name` | string | Wajib | name — field PayerView; makna sesuai domain dan aturan operasi. |
| `payerType` | string | Wajib | payerType — field PayerView; makna sesuai domain dan aturan operasi. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "code": "DEMO-001",
    "name": "Master Demo",
    "payerType": "self_pay",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-activatepayer"
  }
}
```

#### POST `/payer-contracts` — holistikCreatePayerContract

Response DTO: `PayerContractView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `payerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `contractNo` | string | Wajib | contractNo — field PayerContractView; makna sesuai domain dan aturan operasi. |
| `paymentModel` | string | Wajib | paymentModel — field PayerContractView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "payerId": "20000000-0000-4000-8000-000000000005",
  "contractNo": "CONTRACT-DEMO",
  "paymentModel": "self_pay",
  "effectiveFrom": "2026-12-01T00:00:00Z"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "payerId": "20000000-0000-4000-8000-000000000005",
    "contractNo": "CONTRACT-DEMO",
    "paymentModel": "self_pay",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createpayercontract"
  }
}
```

#### POST `/payer-contracts/{id}/publish` — holistikPublishPayerContract

Response DTO: `PayerContractView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `payerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `contractNo` | string | Wajib | contractNo — field PayerContractView; makna sesuai domain dan aturan operasi. |
| `paymentModel` | string | Wajib | paymentModel — field PayerContractView; makna sesuai domain dan aturan operasi. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "payerId": "20000000-0000-4000-8000-000000000005",
    "contractNo": "CONTRACT-DEMO",
    "paymentModel": "self_pay",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-publishpayercontract"
  }
}
```

### tariff

#### GET `/tariff-versions` — holistikListTariffs

Response DTO: `TariffView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `serviceId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `payerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `amount` | string | Wajib | Nominal decimal string; tidak boleh floating point. |
| `currency` | string | Wajib | currency — field TariffView; makna sesuai domain dan aturan operasi. |
| `financingConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "serviceId": "20000000-0000-4000-8000-000000000003",
      "payerId": "20000000-0000-4000-8000-000000000005",
      "amount": "50000.00",
      "currency": "IDR",
      "effectiveFrom": "2026-12-01T00:00:00Z",
      "status": "draft",
      "version": 1
    }
  ],
  "meta": {
    "traceId": "demo-listtariffs",
    "nextCursor": null
  }
}
```

#### POST `/tariff-versions` — holistikCreateTariff

Response DTO: `TariffView`. HTTP 201.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `serviceId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `payerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `amount` | string | Wajib | Nominal decimal string; tidak boleh floating point. |
| `currency` | string | Wajib | currency — field TariffView; makna sesuai domain dan aturan operasi. |
| `financingConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "serviceId": "20000000-0000-4000-8000-000000000003",
  "payerId": "20000000-0000-4000-8000-000000000005",
  "amount": "50000.00",
  "currency": "IDR",
  "effectiveFrom": "2026-12-01T00:00:00Z"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "serviceId": "20000000-0000-4000-8000-000000000003",
    "payerId": "20000000-0000-4000-8000-000000000005",
    "amount": "50000.00",
    "currency": "IDR",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "draft",
    "version": 1
  },
  "meta": {
    "traceId": "demo-createtariff"
  }
}
```

#### POST `/tariff-versions/{id}/publish` — holistikPublishTariff

Response DTO: `TariffView`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `id` | string (uuid) | Wajib | UUID internal server; bukan identifier nasional. |
| `serviceId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `payerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `amount` | string | Wajib | Nominal decimal string; tidak boleh floating point. |
| `currency` | string | Wajib | currency — field TariffView; makna sesuai domain dan aturan operasi. |
| `financingConceptId` | string (uuid) | Opsional | UUID referensi, scope server. |
| `effectiveFrom` | string (date-time) | Wajib | Awal interval efektif. |
| `effectiveTo` | string (date-time) | Opsional | Akhir interval eksklusif, opsional jika terbuka. |
| `status` | string | Wajib | Status lifecycle sesuai enum domain, bukan izin pengguna. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Request sintetis:

```json
{
  "reason": "Alasan sintetis untuk review"
}
```

Response sintetis:

```json
{
  "data": {
    "id": "20000000-0000-4000-8000-000000000001",
    "serviceId": "20000000-0000-4000-8000-000000000003",
    "payerId": "20000000-0000-4000-8000-000000000005",
    "amount": "50000.00",
    "currency": "IDR",
    "effectiveFrom": "2026-12-01T00:00:00Z",
    "status": "active",
    "version": 1
  },
  "meta": {
    "traceId": "demo-publishtariff"
  }
}
```

#### GET `/tariffs/resolve` — holistikResolveTariff

Response DTO: `TariffSnapshot`. HTTP 200.

| Field data | Tipe | Kehadiran | Makna |
|---|---|---|---|
| `tariffVersionId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `serviceId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `payerId` | string (uuid) | Wajib | UUID referensi, scope server. |
| `amount` | string | Wajib | Nominal decimal string; tidak boleh floating point. |
| `currency` | string | Wajib | currency — field TariffSnapshot; makna sesuai domain dan aturan operasi. |
| `asOf` | string (date-time) | Wajib | asOf — field TariffSnapshot; makna sesuai domain dan aturan operasi. |
| `version` | integer | Wajib | Versi aggregate; header ETag merujuk versi yang sama apabila tersedia. |

Response sintetis:

```json
{
  "data": {
    "tariffVersionId": "20000000-0000-4000-8000-000000000018",
    "serviceId": "20000000-0000-4000-8000-000000000003",
    "payerId": "20000000-0000-4000-8000-000000000005",
    "amount": "50000.00",
    "currency": "IDR",
    "asOf": "2026-12-15T00:00:00Z",
    "version": 1
  },
  "meta": {
    "traceId": "demo-resolvetariff"
  }
}
```


## Freeze blockers

- Legacy /integration/deliveries dan retry eventId tidak digunakan; P25/P26 Doc36 canonical candidate, delivery_item sole authority. Tidak ada resend ACK atau ambiguous outcome tanpa reconcile.
- DTO proposal belum persetujuan; detail admin reused routes, command evidence/reason, response shape patch organization/profile, job identity, nested drug DTO, lifecycle edit/deactivate/approval yang hilang, role/enum registry, canonical Doc38 dan 268 PRD operations masih perlu review. Tidak ada mock/backend.
