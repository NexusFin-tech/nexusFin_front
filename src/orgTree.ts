import type { Organization } from './api'

export type OrgRow = Organization & { depth: number }

/** 상위 조직 바로 아래에 하위 조직이 오도록 한 줄로 펼친다. */
export function toRows(orgs: Organization[], parentId: number | null = null, depth = 0): OrgRow[] {
  return orgs
    .filter((org) => org.parentId === parentId)
    .flatMap((org) => [{ ...org, depth }, ...toRows(orgs, org.orgId, depth + 1)])
}
