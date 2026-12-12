import { jsPDF } from "jspdf"

import { getExperienceTotalDuration, personalInfo } from "@/lib/personal-info"

type PdfCursor = { y: number }
type FontStyle = "normal" | "bold" | "italic"

const PAGE_MARGIN = 14
const CONTENT_WIDTH = 182
const RIGHT_COLUMN_WIDTH = 40
const COLUMN_GAP = 4
const LEFT_COLUMN_WIDTH = CONTENT_WIDTH - RIGHT_COLUMN_WIDTH - COLUMN_GAP

const BLACK: [number, number, number] = [0, 0, 0]
const GRAY: [number, number, number] = [70, 70, 70]
const LIGHT_GRAY: [number, number, number] = [150, 150, 150]
const LINK_PURPLE: [number, number, number] = [106, 13, 173]

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

type ConnectionPart = {
  text: string
  url?: string
  color?: [number, number, number]
}

const COMPUTER_MODERN_SOURCES = {
  normal: "/fonts/CMUSerif-Regular.ttf",
  bold: "/fonts/CMUSerif-Bold.ttf",
  italic: "/fonts/CMUSerif-Italic.ttf",
} as const

function bytesToBase64(bytes: Uint8Array) {
  let binary = ""
  const chunkSize = 0x8000

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize)
    binary += String.fromCharCode(...chunk)
  }

  return btoa(binary)
}

async function fetchFontAsBase64(url: string) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to load font: ${url}`)
  }

  const buffer = await response.arrayBuffer()
  return bytesToBase64(new Uint8Array(buffer))
}

export type FontLoader = (path: string) => Promise<string>

async function registerComputerModern(doc: jsPDF, loadFont: FontLoader) {
  const [regular, bold, italic] = await Promise.all([
    loadFont(COMPUTER_MODERN_SOURCES.normal),
    loadFont(COMPUTER_MODERN_SOURCES.bold),
    loadFont(COMPUTER_MODERN_SOURCES.italic),
  ])

  doc.addFileToVFS("CMUSerif-Regular.ttf", regular)
  doc.addFileToVFS("CMUSerif-Bold.ttf", bold)
  doc.addFileToVFS("CMUSerif-Italic.ttf", italic)
  doc.addFont("CMUSerif-Regular.ttf", "CMUSerif", "normal")
  doc.addFont("CMUSerif-Bold.ttf", "CMUSerif", "bold")
  doc.addFont("CMUSerif-Italic.ttf", "CMUSerif", "italic")
}

function ensureSpace(doc: jsPDF, cursor: PdfCursor, heightNeeded: number) {
  const pageHeight = doc.internal.pageSize.getHeight()
  if (cursor.y + heightNeeded <= pageHeight - PAGE_MARGIN) return

  doc.addPage()
  cursor.y = PAGE_MARGIN
}

function splitLines(doc: jsPDF, text: string, maxWidth: number) {
  if (!text) return [""]
  return doc.splitTextToSize(text, maxWidth) as string[]
}

function setFont(doc: jsPDF, size: number, style: FontStyle, color = BLACK) {
  const fontList = doc.getFontList() as Record<string, unknown>
  const family = fontList.CMUSerif ? "CMUSerif" : "times"

  doc.setFont(family, style)
  doc.setFontSize(size)
  doc.setTextColor(...color)
}

function writeLeft(
  doc: jsPDF,
  cursor: PdfCursor,
  text: string,
  opts: {
    size?: number
    style?: FontStyle
    color?: [number, number, number]
    indent?: number
    lineHeight?: number
  } = {}
) {
  const {
    size = 10,
    style = "normal",
    color = BLACK,
    indent = 0,
    lineHeight = size <= 9.5 ? 4.2 : 4.8,
  } = opts

  setFont(doc, size, style, color)
  const lines = splitLines(doc, text, CONTENT_WIDTH - indent)
  ensureSpace(doc, cursor, lines.length * lineHeight)
  doc.text(lines, PAGE_MARGIN + indent, cursor.y)
  cursor.y += lines.length * lineHeight
}

function writeCentered(
  doc: jsPDF,
  cursor: PdfCursor,
  text: string,
  opts: {
    size?: number
    style?: FontStyle
    color?: [number, number, number]
    maxWidth?: number
    lineHeight?: number
  } = {}
) {
  const {
    size = 10,
    style = "normal",
    color = BLACK,
    maxWidth = CONTENT_WIDTH,
    lineHeight = size <= 10 ? 4.4 : 5.3,
  } = opts

  setFont(doc, size, style, color)
  const lines = splitLines(doc, text, maxWidth)
  ensureSpace(doc, cursor, lines.length * lineHeight)

  const centerX = PAGE_MARGIN + CONTENT_WIDTH / 2
  lines.forEach((line, index) => {
    doc.text(line, centerX, cursor.y + index * lineHeight, { align: "center" })
  })

  cursor.y += lines.length * lineHeight
}

function writeSectionTitle(doc: jsPDF, cursor: PdfCursor, title: string) {
  cursor.y += 1.2
  ensureSpace(doc, cursor, 8)
  setFont(doc, 10.5, "bold", BLACK)
  doc.text(title.toUpperCase(), PAGE_MARGIN, cursor.y)

  const titleWidth = doc.getTextWidth(title.toUpperCase())
  const lineStart = PAGE_MARGIN + titleWidth + 4
  doc.setDrawColor(...LIGHT_GRAY)
  doc.setLineWidth(0.25)
  doc.line(
    lineStart,
    cursor.y - 1.4,
    PAGE_MARGIN + CONTENT_WIDTH,
    cursor.y - 1.4
  )

  cursor.y += 4.8
}

// Employment type sits beside location so overlapping dates read as
// part-time or contract work rather than unexplained double employment.
export function formatResumeRoleMeta(role: {
  employmentType?: string
  location?: string
}) {
  return [role.employmentType, role.location].filter(Boolean).join(", ")
}

function formatResumeRolePeriod(role: {
  start: { year: number; month: number }
  end?: { year: number; month: number }
}) {
  const start = `${MONTHS[role.start.month - 1]} ${role.start.year}`
  const end = role.end
    ? `${MONTHS[role.end.month - 1]} ${role.end.year}`
    : "Present"

  return `${start} - ${end}`
}

function writeCenteredConnections(
  doc: jsPDF,
  cursor: PdfCursor,
  parts: ConnectionPart[]
) {
  if (parts.length === 0) return

  setFont(doc, 9, "normal", GRAY)
  const separator = " | "
  const separatorWidth = doc.getTextWidth(separator)
  const totalTextWidth =
    parts.reduce((sum, part) => sum + doc.getTextWidth(part.text), 0) +
    separatorWidth * Math.max(0, parts.length - 1)

  const lineHeight = 4.2
  ensureSpace(doc, cursor, lineHeight)

  const y = cursor.y
  let x = PAGE_MARGIN + (CONTENT_WIDTH - totalTextWidth) / 2

  parts.forEach((part, index) => {
    const width = doc.getTextWidth(part.text)
    doc.setTextColor(...(part.color ?? GRAY))

    if (part.url) {
      doc.textWithLink(part.text, x, y, { url: part.url })
    } else {
      doc.text(part.text, x, y)
    }

    x += width

    if (index < parts.length - 1) {
      doc.setTextColor(...GRAY)
      doc.text(separator, x, y)
      x += separatorWidth
    }
  })

  cursor.y += lineHeight
}

function drawRightColumn(
  doc: jsPDF,
  yStart: number,
  lines: string[],
  opts: {
    size?: number
    style?: FontStyle
    color?: [number, number, number]
  } = {}
) {
  const { size = 9, style = "normal", color = GRAY } = opts
  const lineHeight = size <= 9 ? 4 : 4.5

  setFont(doc, size, style, color)

  let y = yStart
  lines.forEach((raw) => {
    const wrapped = splitLines(doc, raw, RIGHT_COLUMN_WIDTH)
    wrapped.forEach((line) => {
      const textWidth = doc.getTextWidth(line)
      const x = PAGE_MARGIN + CONTENT_WIDTH - textWidth
      doc.text(line, x, y)
      y += lineHeight
    })
  })

  return y - yStart
}

function measureRightColumnHeight(
  doc: jsPDF,
  lines: string[],
  opts: {
    size?: number
    style?: FontStyle
    color?: [number, number, number]
  } = {}
) {
  const { size = 9, style = "normal", color = GRAY } = opts
  const lineHeight = size <= 9 ? 4 : 4.5

  setFont(doc, size, style, color)

  let height = 0
  lines.forEach((raw) => {
    const wrapped = splitLines(doc, raw, RIGHT_COLUMN_WIDTH)
    height += wrapped.length * lineHeight
  })

  return height
}

function drawExperienceBlock(
  doc: jsPDF,
  cursor: PdfCursor,
  roleTitle: string,
  company: string,
  meta: string,
  period: string,
  bullets: string[],
  skills?: string[]
) {
  const leftX = PAGE_MARGIN
  const leftTop = cursor.y

  setFont(doc, 10.2, "bold", BLACK)
  const titleLines = splitLines(
    doc,
    `${roleTitle} - ${company}`,
    CONTENT_WIDTH
  )
  const titleHeight = titleLines.length * 4.8

  setFont(doc, 9.4, "normal", GRAY)
  const bulletsHeights = bullets.reduce((acc, bullet) => {
    const wrapped = splitLines(doc, `- ${bullet}`, LEFT_COLUMN_WIDTH - 4)
    return acc + wrapped.length * 4.4
  }, 0)

  const skillsText =
    skills && skills.length > 0 ? `Skills: ${skills.join(", ")}` : undefined
  const skillsHeight = skillsText
    ? splitLines(doc, skillsText, LEFT_COLUMN_WIDTH - 4).length * 4.2
    : 0

  // Second line: employment type and location on the left, dates on the right.
  const metaLineHeight = 4.4
  const headerHeight = titleHeight + metaLineHeight
  const totalHeight = headerHeight + bulletsHeights + skillsHeight + 4

  ensureSpace(doc, cursor, totalHeight)

  setFont(doc, 10.2, "bold", BLACK)
  doc.text(titleLines, leftX, leftTop)

  const metaY = leftTop + titleHeight
  setFont(doc, 9, "italic", GRAY)
  if (meta) {
    doc.text(meta, leftX, metaY)
  }
  setFont(doc, 9, "normal", GRAY)
  doc.text(period, PAGE_MARGIN + CONTENT_WIDTH - doc.getTextWidth(period), metaY)

  cursor.y = leftTop + headerHeight + 0.8

  bullets.forEach((bullet) => {
    writeLeft(doc, cursor, `- ${bullet}`, {
      size: 9.5,
      indent: 2,
      lineHeight: 4.4,
    })
  })

  if (skillsText) {
    writeLeft(doc, cursor, skillsText, {
      size: 9,
      style: "italic",
      color: GRAY,
      indent: 2,
      lineHeight: 4.2,
    })
  }

  cursor.y += 1.1
}

function writeHeader(doc: jsPDF, cursor: PdfCursor) {
  writeCentered(doc, cursor, personalInfo.basics.name, {
    size: 26,
    style: "bold",
    lineHeight: 7,
  })
  writeCentered(doc, cursor, personalInfo.basics.headline, {
    size: 10.5,
    style: "normal",
    color: GRAY,
    lineHeight: 4.8,
  })

  const socialByLabel = new Map(
    personalInfo.socials.map((social) => [social.label.toLowerCase(), social])
  )
  const linkedin = socialByLabel.get("linkedin")
  const github = socialByLabel.get("github")

  const parts: ConnectionPart[] = []
  if (personalInfo.basics.location) {
    parts.push({ text: personalInfo.basics.location })
  }
  if (personalInfo.basics.email) {
    parts.push({
      text: personalInfo.basics.email,
      url: `mailto:${personalInfo.basics.email}`,
    })
  }
  if (personalInfo.basics.phone) {
    parts.push({
      text: personalInfo.basics.phone,
      url: `tel:${personalInfo.basics.phone}`,
    })
  }
  if (linkedin) {
    parts.push({ text: "LinkedIn", url: linkedin.href, color: LINK_PURPLE })
  }
  if (github) {
    parts.push({ text: "GitHub", url: github.href, color: LINK_PURPLE })
  }

  writeCenteredConnections(doc, cursor, parts)

  cursor.y += 1.5
}

function writeSummaryAndSkills(doc: jsPDF, cursor: PdfCursor) {
  writeSectionTitle(doc, cursor, "Professional Summary")
  writeLeft(doc, cursor, personalInfo.basics.summary, {
    size: 10,
    lineHeight: 4.8,
  })

  cursor.y += 1.2
  writeSectionTitle(doc, cursor, "Skills")

  if (personalInfo.focusAreas.length > 0) {
    writeLeft(
      doc,
      cursor,
      `Focus Areas: ${personalInfo.focusAreas.join(" | ")}`,
      {
        size: 9.5,
        color: GRAY,
        lineHeight: 4.4,
      }
    )
  }

  if (personalInfo.languages.length > 0) {
    const languageLine = personalInfo.languages
      .map((lang) => `${lang.name} (${lang.proficiency})`)
      .join(" | ")
    writeLeft(doc, cursor, `Languages: ${languageLine}`, {
      size: 9.5,
      color: GRAY,
      lineHeight: 4.4,
    })
  }

  personalInfo.skills.forEach((group) => {
    writeLeft(doc, cursor, `${group.title}: ${group.items.join(", ")}`, {
      size: 9.8,
      lineHeight: 4.5,
    })
  })
}

function writeExperience(doc: jsPDF, cursor: PdfCursor) {
  cursor.y += 1
  writeSectionTitle(doc, cursor, "Experience")

  personalInfo.experience.forEach((item) => {
    if (item.roles.length > 1) {
      writeLeft(
        doc,
        cursor,
        `${item.org} (${getExperienceTotalDuration(item)})`,
        {
          size: 10.2,
          style: "bold",
          lineHeight: 4.8,
        }
      )
    }

    item.roles.forEach((role) => {
      drawExperienceBlock(
        doc,
        cursor,
        role.title,
        item.org,
        formatResumeRoleMeta(role),
        formatResumeRolePeriod(role),
        role.points,
        role.skills
      )
    })
  })
}

function writeEducation(doc: jsPDF, cursor: PdfCursor) {
  cursor.y += 0.5
  writeSectionTitle(doc, cursor, "Education")

  personalInfo.education.forEach((item) => {
    const yStart = cursor.y

    setFont(doc, 10.2, "bold", BLACK)
    const institutionLines = splitLines(doc, item.place, LEFT_COLUMN_WIDTH)
    const institutionHeight = institutionLines.length * 4.8

    setFont(doc, 9.6, "italic", BLACK)
    const degreeLines = splitLines(doc, item.title, LEFT_COLUMN_WIDTH)
    const degreeHeight = degreeLines.length * 4.5

    const detailsHeight = item.details.reduce((acc, detail) => {
      const wrapped = splitLines(doc, `- ${detail}`, LEFT_COLUMN_WIDTH - 3)
      return acc + wrapped.length * 4.2
    }, 0)

    const rightHeight = measureRightColumnHeight(doc, [item.period])
    const blockHeight =
      Math.max(institutionHeight + degreeHeight, rightHeight) +
      detailsHeight +
      2

    ensureSpace(doc, cursor, blockHeight)

    setFont(doc, 10.2, "bold", BLACK)
    doc.text(institutionLines, PAGE_MARGIN, yStart)
    setFont(doc, 9.6, "italic", BLACK)
    doc.text(degreeLines, PAGE_MARGIN, yStart + institutionHeight)
    drawRightColumn(doc, yStart, [item.period])

    cursor.y =
      yStart + Math.max(institutionHeight + degreeHeight, rightHeight) + 0.6

    item.details.forEach((detail) => {
      writeLeft(doc, cursor, `- ${detail}`, {
        size: 9.3,
        indent: 2,
        lineHeight: 4.2,
      })
    })

    cursor.y += 0.8
  })
}

function writeProjects(doc: jsPDF, cursor: PdfCursor) {
  cursor.y += 0.5
  writeSectionTitle(doc, cursor, "Projects")

  personalInfo.projects.forEach((project) => {
    writeLeft(doc, cursor, project.title, {
      size: 10,
      style: "bold",
      lineHeight: 4.7,
    })
    writeLeft(doc, cursor, project.summary, {
      size: 9.5,
      indent: 2,
      color: GRAY,
      lineHeight: 4.3,
    })
    writeLeft(doc, cursor, project.href, {
      size: 9,
      indent: 2,
      style: "italic",
      color: GRAY,
      lineHeight: 4.2,
    })
    cursor.y += 0.8
  })
}

function writeSimpleSection(
  doc: jsPDF,
  cursor: PdfCursor,
  title: string,
  items: string[]
) {
  cursor.y += 0.5
  writeSectionTitle(doc, cursor, title)
  items.forEach((item) => {
    writeLeft(doc, cursor, `- ${item}`, {
      size: 9.4,
      lineHeight: 4.2,
    })
  })
}

function addPageNumbers(doc: jsPDF) {
  const totalPages = doc.getNumberOfPages()
  if (totalPages <= 1) return

  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page)
    setFont(doc, 8, "normal", GRAY)
    doc.text(
      `Page ${page} of ${totalPages}`,
      PAGE_MARGIN + CONTENT_WIDTH,
      doc.internal.pageSize.getHeight() - 6,
      { align: "right" }
    )
  }
}

async function buildResumePdf(loadFont: FontLoader = fetchFontAsBase64) {
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  const cursor: PdfCursor = { y: PAGE_MARGIN }

  try {
    await registerComputerModern(doc, loadFont)
  } catch {
    // Fallback to Times if loading Computer Modern fails.
  }

  writeHeader(doc, cursor)
  writeSummaryAndSkills(doc, cursor)
  writeExperience(doc, cursor)
  writeEducation(doc, cursor)
  writeProjects(doc, cursor)
  writeSimpleSection(doc, cursor, "Leadership", personalInfo.leadership)
  writeSimpleSection(doc, cursor, "Certifications", personalInfo.certifications)
  writeSimpleSection(doc, cursor, "Awards", personalInfo.awards)
  addPageNumbers(doc)

  return doc
}

export function downloadResume() {
  return buildResumePdf().then((doc) => {
    const isoDate = new Date().toISOString().slice(0, 10)
    doc.save(`krishant-timilsina-resume-${isoDate}.pdf`)
  })
}

export async function createResumePdf(loadFont?: FontLoader) {
  const doc = await buildResumePdf(loadFont)
  return doc.output("arraybuffer")
}
