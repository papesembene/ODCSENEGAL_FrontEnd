export function permissionAdminType(adminType, adminScope) {
  if (adminType === "admin") return "super_admin"
  if (adminType === "competences" && adminScope !== "interview_member") return "super_admin"
  return adminType
}
