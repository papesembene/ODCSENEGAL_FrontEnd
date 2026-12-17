import assert from "node:assert/strict"
import test from "node:test"
import { permissionAdminType } from "../lib/admin-roles.js"

test("platform Competences accounts receive the same UI permissions as Super Admin", () => {
  assert.equal(permissionAdminType("competences"), "super_admin")
  assert.equal(permissionAdminType("admin"), "super_admin")
  assert.equal(permissionAdminType("super_admin"), "super_admin")
})

test("interview members keep their restricted UI role", () => {
  assert.equal(permissionAdminType("competences", "interview_member"), "competences")
  assert.equal(permissionAdminType("startups"), "startups")
  assert.equal(permissionAdminType("cm"), "cm")
})
