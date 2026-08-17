# LineFixBot Improvements — Priority Queue

## Priority Order (rationale: revenue > retention > trust > UX polish)

1. **Landing page** — first thing visitors see, currently "Under Construction". Blocking conversions.
2. **AI diagnosis for ALL users** — core product value. Hardcoded logic is weak. AI gateway already wired.
3. **Diagnostic history** — saves past diagnoses per user. Big retention driver.
4. **Team invite flow** — Team plan promises 10 seats, no invite exists. Broken promise.
5. **Admin panel** — manage users/roles without SQL. Operational necessity as users grow.
6. **Email on sign-up** — welcome email. Trust + retention.
7. **More equipment categories** — compressors, pumps, HVAC, welding, boilers.
8. **Export diagnosis as PDF** — printable report for the floor.
9. **LOTO checklist** — inline lockout/tagout checklist when loto: true.
10. **Testimonials / social proof** — landing page conversion lift.

## Status
- [ ] 1. Landing page
- [ ] 2. AI diagnosis for all users
- [ ] 3. Diagnostic history
- [ ] 4. Team invite flow
- [ ] 5. Admin panel
- [ ] 6. Email on sign-up
- [ ] 7. More equipment categories
- [ ] 8. Export diagnosis as PDF
- [ ] 9. LOTO checklist
- [ ] 10. Testimonials on landing page

## Notes
- AI gateway: AI_GATEWAY_BASE_URL + AI_GATEWAY_API_KEY already in .env
- Email: need to check if send-email is configured
- S3/R2: already working for PDF uploads
- DB: Turso/libsql, drizzle ORM
