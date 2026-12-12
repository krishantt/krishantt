import { describe, expect, test } from "bun:test"

import { formatResumeRoleMeta } from "../src/lib/resume.ts"

describe("formatResumeRoleMeta", () => {
  test("shows employment type before location", () => {
    expect(formatResumeRoleMeta({ employmentType: "Contract", location: "Remote" })).toBe("Contract, Remote")
  })

  test("shows employment type alone when there is no location", () => {
    expect(formatResumeRoleMeta({ employmentType: "Part-time" })).toBe("Part-time")
  })

  test("is empty when neither is set", () => {
    expect(formatResumeRoleMeta({})).toBe("")
  })
})
