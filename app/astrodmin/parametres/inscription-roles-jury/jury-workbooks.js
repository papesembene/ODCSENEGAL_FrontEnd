const IMPORT_HEADERS = ["Prénom", "Nom", "Email", "Rôle", "Référentiels"]
const ENGLISH_IMPORT_HEADERS = ["First name", "Last name", "Email", "Role", "Training programmes"]
const MAX_ROWS = 200
const referenceHeaders = new Map([
  ["Référentiels", ["Nom du référentiel", "Numéro à copier", "Code interne"]],
  ["Training programmes", ["Programme name", "Number to copy", "Internal code"]],
])

const normalize = (value) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()
const ROLES = { validateur: "validator", validator: "validator", coach: "coach" }

export async function readJuryImport(file, catalog, translate = (value) => value) {
  if (!/\.xlsx$/i.test(file.name) || file.size > 2 * 1024 * 1024) {
    throw new Error(translate("Choisissez un fichier Excel .xlsx de 2 Mo maximum."))
  }
  const { read, utils } = await import("xlsx")
  const buffer = await file.arrayBuffer()
  const workbook = read(buffer, { sheetRows: MAX_ROWS + 2, sheets: 0 })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  if (!sheet?.["!ref"]) throw new Error(translate("Le fichier ne contient aucun utilisateur."))
  const range = utils.decode_range(sheet["!fullref"] || sheet["!ref"])
  if (range.e.r > MAX_ROWS || range.e.c > 49) {
    throw new Error(translate("Le fichier doit contenir au maximum 200 lignes de données et 50 colonnes."))
  }
  const [headers = [], ...rows] = utils.sheet_to_json(sheet, {
    header: 1, defval: "", blankrows: true, range: { s: { r: 0, c: 0 }, e: range.e }, raw: false,
  })
  const columns = IMPORT_HEADERS.map((header, index) => headers.findIndex((value) =>
    [header, ENGLISH_IMPORT_HEADERS[index], ...(index === 1 ? ["Name", "Nom de famille"] : [])].some((alias) => normalize(String(value)) === normalize(alias)),
  ))
  if (columns.some((column, index) => column === -1 && index !== 3)) {
    throw new Error(translate("Les colonnes Prénom, Nom, Email et Référentiels sont requises."))
  }
  const formationsByName = new Map(catalog.flatMap(({ value, label }) => [
    [normalize(value), value], [normalize(label), value],
  ]))
  const availableCodes = new Set(catalog.map(({ value }) => value))
  let formationsByNumber
  const referenceSheet = workbook.SheetNames.slice(1).find((name) => referenceHeaders.has(name))
  if (referenceSheet) {
    const references = read(buffer, { sheets: referenceSheet, sheetRows: 1001 })
    const [headers = [], ...referenceRows] = utils.sheet_to_json(references.Sheets[referenceSheet], { header: 1, blankrows: false })
    if (referenceHeaders.get(referenceSheet).every((header, index) => headers[index] === header)) {
      formationsByNumber = new Map()
      for (const [, number, code] of referenceRows) {
        const key = String(number)
        formationsByNumber.set(key, formationsByNumber.has(key) ? undefined : code)
      }
    }
  }
  const seenEmails = new Set()
  const users = []
  const issues = []
  rows.forEach((row, index) => {
    const [first_name, last_name, emailText, roleText, formationText] = columns.map((column) => String(row[column] ?? "").trim())
    if (![first_name, last_name, emailText, roleText, formationText].some(Boolean)) return
    const line = index + 2
    const email = emailText.toLowerCase()
    const role = roleText ? ROLES[normalize(roleText)] : "validator"
    const requested = formationText.split(/[;,\n]/).map(normalize).filter(Boolean)
    const formations = [...new Set(requested.map((item) => {
      if (formationsByNumber && /^\d+$/.test(item)) {
        const code = formationsByNumber.get(item)
        return availableCodes.has(code) ? code : undefined
      }
      return formationsByName.get(item)
    }))]

    let error
    if (!first_name || !last_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error = "Prénom, nom ou adresse e-mail invalide."
    } else if (!Object.values(ROLES).includes(role)) {
      error = "Choisissez le rôle Validateur ou Coach."
    } else if (!formations.length || formations.includes(undefined)) {
      error = "Indiquez un ou plusieurs référentiels disponibles."
    } else if (seenEmails.has(email)) {
      error = "Adresse e-mail déjà présente dans le fichier."
    }
    if (error) {
      issues.push({ line, email, error: translate(error) })
      return
    }
    seenEmails.add(email)
    users.push({ line, payload: { first_name, last_name, email, role, formations } })
  })
  if (!users.length && !issues.length) throw new Error(translate("Le fichier ne contient aucun utilisateur."))
  return { users, issues }
}

async function downloadWorkbook(name, sheetName, rows, widths, filter = false) {
  const { utils, writeFile } = await import("xlsx")
  const workbook = utils.book_new()
  const sheet = utils.aoa_to_sheet(rows)
  sheet["!cols"] = widths.map((wch) => ({ wch }))
  if (filter) sheet["!autofilter"] = { ref: sheet["!ref"] }
  utils.book_append_sheet(workbook, sheet, sheetName)
  writeFile(workbook, name)
}

export async function downloadJuryTemplate(catalog, translate = (value) => value) {
  const headers = IMPORT_HEADERS.map((header, index) => {
    if (index !== 1) return translate(header)
    const lastName = translate("Nom de famille")
    return lastName === "Nom de famille" ? header : lastName
  })
  const { utils, writeFile } = await import("xlsx")
  const workbook = utils.book_new()
  const usersSheet = utils.aoa_to_sheet([headers])
  usersSheet["!cols"] = [22, 22, 40, 18, 44].map((wch) => ({ wch }))
  utils.book_append_sheet(workbook, usersSheet, translate("Utilisateurs"))

  const referenceSheet = translate("Référentiels")
  const referentialsSheet = utils.aoa_to_sheet([
    referenceHeaders.get(referenceSheet),
    ...catalog.map(({ label, value }, index) => [label, index + 1, value]),
  ])
  referentialsSheet["!cols"] = [{ wch: 48 }, { wch: 22 }, { hidden: true }]
  utils.book_append_sheet(workbook, referentialsSheet, referenceSheet)
  writeFile(workbook, "modele-utilisateurs.xlsx")
}

export function downloadJuryCredentials(credentials, name, translate = (value) => value) {
  const rows = credentials.map(({ firstName, lastName, email, roleLabel, password, emailSent }) => [
    firstName, lastName, email, password, translate(roleLabel), translate(emailSent ? "Oui" : "Non"),
  ])
  return downloadWorkbook(name, translate("Identifiants"), [
    ["Prénom", "Nom", "Identifiant (email)", "Mot de passe temporaire", "Rôle", "Email envoyé"].map((header, index) => {
      const source = index === 1 ? "Nom de famille" : header
      const translated = translate(source)
      return index === 1 && translated === source ? header : translated
    }), ...rows,
  ], [22, 22, 42, 29, 18, 15], true)
}

export function readJuryCredentials(response, fallback) {
  const user = response.data || response.user || {}
  return {
    firstName: user.first_name || fallback.first_name || "",
    lastName: user.last_name || fallback.last_name || "",
    email: user.email || fallback.email,
    password: response.temporary_password || "",
    roleLabel: user.role_label || response.role_label || fallback.roleLabel,
    emailSent: Boolean(response.credentials_email_sent),
    emailMessage: response.credentials_email_message || "",
  }
}
