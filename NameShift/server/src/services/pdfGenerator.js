import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
export const SS5_OFFICIAL_PATH = join(__dirname, '../../assets/ss-5-official.pdf')

// ── Color palette ────────────────────────────────────────────────────────────
const BLUE  = rgb(0.13, 0.35, 0.71)
const GREEN = rgb(0.0,  0.44, 0.22)
const GOLD  = rgb(0.70, 0.52, 0.04)
const BLACK = rgb(0,    0,    0)
const WHITE = rgb(1,    1,    1)
const GRAY  = rgb(0.45, 0.45, 0.45)
const LGRAY = rgb(0.96, 0.96, 0.96)
const MGRAY = rgb(0.75, 0.75, 0.75)
const DG    = rgb(0.30, 0.30, 0.30)
const SSAGRAY = rgb(0.92, 0.92, 0.92)

// ── Shared helpers ───────────────────────────────────────────────────────────
function fullName(a, b, c) { return [a, b, c].filter(Boolean).join(' ') }
function fmtDate(s) {
  if (!s) return ''
  return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
}
function fmtPhone(s) {
  if (!s) return ''
  const d = s.replace(/\D/g, '')
  return d.length === 10 ? `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}` : s
}

function drawField(page, font, bold, x, y, w, h, label, value) {
  page.drawRectangle({ x, y, width: w, height: h, color: LGRAY, borderColor: MGRAY, borderWidth: 0.5 })
  page.drawText(label.toUpperCase(), { x: x + 6, y: y + h - 12, size: 6.5, font, color: GRAY })
  if (value) page.drawText(String(value), { x: x + 6, y: y + 9, size: 11, font: bold, color: BLACK })
}
function drawHeading(page, font, bold, x, y, w, text, color) {
  page.drawText(text, { x, y: y + 8, size: 8, font: bold, color })
  page.drawLine({ start: { x, y }, end: { x: x + w, y }, thickness: 0.75, color })
  return y
}
function drawBox(page, font, x, y, w, lines, bg, border, tc) {
  const lh = 13, h = lines.length * lh + 12
  page.drawRectangle({ x, y: y - h, width: w, height: h, color: bg, borderColor: border, borderWidth: 0.75 })
  lines.forEach((ln, i) => page.drawText(ln, { x: x + 8, y: y - 10 - i * lh, size: 7.5, font, color: tc }))
  return y - h
}

// ── SS-5 Reference Sheet ─────────────────────────────────────────────────────
export async function generateSS5(cert) {
  const doc  = await PDFDocument.create()
  const page = doc.addPage([612, 792])
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const W = 612, H = 792, mx = 48, cw = W - mx * 2

  page.drawRectangle({ x: 0, y: H - 66, width: W, height: 66, color: BLUE })
  page.drawText('SOCIAL SECURITY ADMINISTRATION', { x: mx, y: H - 21, size: 9, font, color: rgb(0.75, 0.87, 1) })
  page.drawText('SS-5 Reference Sheet', { x: mx, y: H - 40, size: 19, font: bold, color: WHITE })
  page.drawText('Pre-filled · Bring this to your nearest SSA office', { x: mx, y: H - 57, size: 8, font, color: rgb(0.8, 0.9, 1) })

  let y = H - 82
  y = drawBox(page, font, mx, y, cw,
    ['You must submit the OFFICIAL SS-5 form in person — use this sheet to complete it faster.',
     'Bring: original certified marriage certificate + a current photo ID. Originals are returned.'],
    rgb(1, 0.97, 0.88), rgb(0.85, 0.65, 0.1), rgb(0.44, 0.30, 0))

  const fw = (cw - 12) / 3
  const hw = (cw - 8) / 2

  y -= 16; const rY1 = y - 16
  drawHeading(page, font, bold, mx, rY1, cw, 'ITEM 1 — YOUR NEW NAME  (to be shown on your Social Security card)', BLUE)
  const f1y = rY1 - 10 - 36
  drawField(page, font, bold, mx,               f1y, fw, 36, 'First Name',  cert.new_first_name)
  drawField(page, font, bold, mx + fw + 6,      f1y, fw, 36, 'Middle Name', cert.new_middle_name || '—')
  drawField(page, font, bold, mx + fw * 2 + 12, f1y, fw, 36, 'Last Name',   cert.new_last_name)
  y = f1y

  y -= 16; const rY2 = y - 16
  drawHeading(page, font, bold, mx, rY2, cw, 'ITEM 1 — FULL NAME AT BIRTH  (your legal name before this marriage)', BLUE)
  const f2y = rY2 - 10 - 36
  drawField(page, font, bold, mx,               f2y, fw, 36, 'First Name',  cert.old_first_name)
  drawField(page, font, bold, mx + fw + 6,      f2y, fw, 36, 'Middle Name', cert.old_middle_name || '—')
  drawField(page, font, bold, mx + fw * 2 + 12, f2y, fw, 36, 'Last Name',   cert.old_last_name)
  y = f2y

  y -= 16; const rY3 = y - 16
  drawHeading(page, font, bold, mx, rY3, cw, 'ITEM 2 + ITEM 4 — SOCIAL SECURITY NUMBER + DATE OF BIRTH', BLUE)
  const f3y = rY3 - 10 - 36
  drawField(page, font, bold, mx,          f3y, hw, 36, 'Current SSN (Item 2)',      cert.current_ssn || '—')
  drawField(page, font, bold, mx + hw + 8, f3y, hw, 36, 'Date of Birth (Item 4)',    cert.date_of_birth ? fmtDate(cert.date_of_birth) : '—')
  y = f3y

  y -= 16; const rY4 = y - 16
  drawHeading(page, font, bold, mx, rY4, cw, 'MARRIAGE DETAILS  (from your California certificate)', BLUE)
  const f4y = rY4 - 10 - 36
  drawField(page, font, bold, mx,          f4y, hw, 36, 'Date of Marriage',              fmtDate(cert.marriage_date))
  drawField(page, font, bold, mx + hw + 8, f4y, hw, 36, 'County of Marriage, California', cert.county)
  y = f4y

  if (cert.phone || cert.street_address) {
    y -= 16; const rY5 = y - 16
    drawHeading(page, font, bold, mx, rY5, cw, 'ITEM 15 + ITEM 16 — PHONE + MAILING ADDRESS', BLUE)
    const f5y = rY5 - 10 - 36
    drawField(page, font, bold, mx,          f5y, hw, 36, 'Daytime Phone (Item 15)', cert.phone ? fmtPhone(cert.phone) : '—')
    drawField(page, font, bold, mx + hw + 8, f5y, hw, 36, 'Street Address (Item 16)', cert.street_address || '—')
    y = f5y
    if (cert.city || cert.zip_code) {
      y -= 4
      const tw = (cw - 12) / 3
      const f6y = y - 36
      drawField(page, font, bold, mx,                    f6y, tw * 1.5,      36, 'City',  cert.city || '—')
      drawField(page, font, bold, mx + tw * 1.5 + 6,    f6y, tw * 0.75 - 3, 36, 'State', cert.state || 'CA')
      drawField(page, font, bold, mx + tw * 2.25 + 9,   f6y, tw * 0.75 - 3, 36, 'ZIP',   cert.zip_code || '—')
      y = f6y
    }
  }

  y -= 16; const rY6 = y - 16
  drawHeading(page, font, bold, mx, rY6, cw, 'WHAT TO BRING TO THE SSA OFFICE', BLUE)
  y = rY6 - 14
  for (const item of [
    'This reference sheet — use it to fill out the official SS-5 at the office',
    'Original certified marriage certificate (SSA will NOT accept photocopies)',
    'Proof of identity: current driver\'s license, state ID, or U.S. passport',
    'The official SS-5 form (pick up at the office, or print from ssa.gov/forms/ss-5.pdf)',
  ]) {
    page.drawText('[ ]', { x: mx + 4,  y, size: 9, font: bold, color: BLUE })
    page.drawText(item,  { x: mx + 22, y, size: 9, font,       color: BLACK })
    y -= 16
  }

  y -= 8; const rY7 = y - 16
  drawHeading(page, font, bold, mx, rY7, cw, 'STEPS AT THE SSA OFFICE', BLUE)
  y = rY7 - 14
  for (const [i, step] of [
    'Pick up the SS-5 at the front desk (or print one from ssa.gov beforehand)',
    'Use this sheet to fill items 1, 2, 4, 15, and 16 — they have everything you need',
    'Fill in remaining fields: citizenship, sex, parents\' names, and signature',
    'Submit with your originals — the SSA returns all documents to you',
    'Your updated card arrives by mail within 10–14 business days',
  ].entries()) {
    page.drawText(`${i + 1}.`, { x: mx + 4,  y, size: 9, font: bold, color: BLUE })
    page.drawText(step,        { x: mx + 22, y, size: 9, font,       color: BLACK })
    y -= 16
  }

  y -= 8
  drawBox(page, font, mx, y, cw,
    ['Find your local SSA office: ssa.gov/locator   |   Call 1-800-772-1213   |   Mon–Fri 9 am–4 pm',
     'Tip: Wednesday mornings tend to be quieter. Bring everything in one folder.'],
    rgb(0.92, 0.95, 1), BLUE, rgb(0.1, 0.25, 0.55))

  page.drawLine({ start: { x: mx, y: 30 }, end: { x: W - mx, y: 30 }, thickness: 0.4, color: MGRAY })
  page.drawText(
    `Generated by NameShift for ${fullName(cert.new_first_name, cert.new_middle_name, cert.new_last_name)}  ·  ${new Date().toLocaleDateString()}  ·  Reference document only — not affiliated with the SSA`,
    { x: mx, y: 16, size: 7, font, color: GRAY })

  return doc.save()
}

// ── SS-5 Official Form Recreation ────────────────────────────────────────────
// Faithfully recreates SS-5 (12-2024) page 5 with user data pre-filled.
// The SSA's PDF uses XFA forms that no open-source library can fill, so we
// draw the form from scratch using the exact same layout.
export async function generateSS5Filled(cert) {
  const doc  = await PDFDocument.create()
  const page = doc.addPage([612, 792])
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)

  const LM = 18, RM = 594   // left/right margins
  const BK = BLACK

  // ── Layout constants ──────────────────────────────────────────────────────
  const NW = 20             // number column width (x: 18→38)
  const NX = LM + NW        // content start x = 38

  // Name-field column x-positions (used in items 1, 9, 10, 12)
  const LBL_W = 110         // label column (NX → NX+110 = 148)
  const F1X = NX + LBL_W   // First name col x = 148
  const F1W = 142
  const F2X = F1X + F1W    // Full Middle col x = 290
  const F2W = 157
  const F3X = F2X + F2W    // Last col x = 447
  const F3W = RM - F3X      // = 147

  // Row Y boundaries (top edge, pdf-lib coords from bottom)
  // Form grid top sits below the title header
  const T = 728
  let top = T

  function nextRow(h) {
    const t = top, b = t - h
    top = b
    return { t, b }       // t = top edge, b = bottom edge
  }

  const r1a  = nextRow(26)   // Item 1 row A: new name
  const r1b  = nextRow(26)   // Item 1 row B: birth name
  const r1c  = nextRow(18)   // Item 1 row C: other names
  const r2   = nextRow(34)   // Item 2: SSN
  const r34  = nextRow(36)   // Items 3+4: place + date of birth
  const r5   = nextRow(30)   // Item 5: citizenship
  const r67  = nextRow(44)   // Items 6+7: ethnicity + race
  const r8   = nextRow(22)   // Item 8: sex
  const r9a  = nextRow(24)   // Item 9A: mother name
  const r9b  = nextRow(26)   // Item 9B: mother SSN
  const r10a = nextRow(24)   // Item 10A: father name
  const r10b = nextRow(26)   // Item 10B: father SSN
  const r11  = nextRow(36)   // Item 11: previous card
  const r12  = nextRow(30)   // Item 12: previous name on card
  const r13  = nextRow(24)   // Item 13: different DOB
  const r1415 = nextRow(26)  // Items 14+15: date + phone
  const r16a = nextRow(22)   // Item 16 row 1: street
  const r16b = nextRow(22)   // Item 16 row 2: city/state/zip
  const r1718 = nextRow(48)  // Items 17+18: signature + relationship
  const rSSA  = nextRow(86)  // SSA use only

  // ── Drawing helpers ───────────────────────────────────────────────────────
  const hl = (y, x1=LM, x2=RM, t=0.5) =>
    page.drawLine({ start:{x:x1,y}, end:{x:x2,y}, thickness:t, color:BK })
  const vl = (x, y1, y2, t=0.5) =>
    page.drawLine({ start:{x,y:y1}, end:{x,y:y2}, thickness:t, color:BK })
  const lbl = (x, y, txt, sz=5.5) =>
    page.drawText(txt, { x, y, size:sz, font, color:DG })
  const hdr = (x, y, txt, sz=6.5) =>
    page.drawText(txt, { x, y, size:sz, font:bold, color:BK })
  const val = (x, y, txt, sz=9.5) => {
    if (!txt) return
    page.drawText(String(txt), { x, y, size:sz, font:bold, color:BK })
  }
  const cb = (x, y, checked=false, sz=7) => {
    page.drawRectangle({ x, y:y-sz, width:sz, height:sz, borderColor:BK, borderWidth:0.5 })
    if (checked) page.drawText('X', { x:x+1, y:y-sz+1, size:sz-2, font:bold, color:BK })
  }
  // Text baseline: 8 pts above row bottom
  const ty = (row) => row.b + 8

  // ── Page header ───────────────────────────────────────────────────────────
  page.drawText('Form SS-5 (12-2024) UF',           { x:LM, y:790, size:7, font:bold, color:BK })
  page.drawText('Discontinue Prior Editions',         { x:LM, y:782, size:6, font, color:BK })
  page.drawText('Social Security Administration',     { x:LM, y:775, size:6, font, color:BK })
  page.drawText('Page 5 of 5',                       { x:500, y:790, size:7, font, color:BK })
  page.drawText('OMB No. 0960-0066',                 { x:500, y:782, size:7, font, color:BK })
  // Title
  const titleW = 296
  const titleX = (612 - titleW) / 2
  page.drawText('Application for a Social Security Card',
    { x:titleX, y:762, size:13, font:bold, color:BK })
  hl(759, titleX, titleX + titleW, 0.75)
  hl(T)  // top of form grid

  // ── Outer border ─────────────────────────────────────────────────────────
  vl(LM, T, rSSA.b)
  vl(RM, T, rSSA.b)
  hl(rSSA.b)

  // ── Item 1 ────────────────────────────────────────────────────────────────
  // Number "1" spans rows A+B+C vertically
  page.drawText('1', { x:LM+6, y: r1b.t - 8, size:11, font:bold, color:BK })
  vl(NX, r1a.t, r1c.b)

  // Column dividers for name fields (rows A and B only)
  vl(F1X, r1a.t, r1b.b); vl(F2X, r1a.t, r1b.b); vl(F3X, r1a.t, r1b.b)

  // Row 1A
  hl(r1a.b)
  hdr(NX+2, r1a.t-8,  'NAME')
  lbl(NX+2, r1a.t-15, 'TO BE SHOWN ON CARD')
  lbl(F1X+2, r1a.t-6, 'First')
  lbl(F2X+2, r1a.t-6, 'Full Middle Name')
  lbl(F3X+2, r1a.t-6, 'Last')
  val(F1X+3, ty(r1a)+2, cert.new_first_name)
  val(F2X+3, ty(r1a)+2, cert.new_middle_name || '')
  val(F3X+3, ty(r1a)+2, cert.new_last_name)

  // Row 1B
  hl(r1b.b)
  lbl(NX+2, r1b.t-7,  'FULL NAME AT BIRTH')
  lbl(NX+2, r1b.t-13, 'IF OTHER THAN ABOVE')
  lbl(F1X+2, r1b.t-6, 'First')
  lbl(F2X+2, r1b.t-6, 'Full Middle Name')
  lbl(F3X+2, r1b.t-6, 'Last')
  val(F1X+3, ty(r1b)+2, cert.old_first_name)
  val(F2X+3, ty(r1b)+2, cert.old_middle_name || '')
  val(F3X+3, ty(r1b)+2, cert.old_last_name)

  // Row 1C
  hl(r1c.b)
  lbl(NX+2, r1c.t-7, 'OTHER NAMES USED')

  // ── Item 2 — SSN ──────────────────────────────────────────────────────────
  hl(r2.b)
  page.drawText('2', { x:LM+6, y:ty(r2)+6, size:11, font:bold, color:BK })
  lbl(NX+2, r2.t-7,
    'Social Security number previously assigned to the person listed in item 1', 6)

  // Draw 9 individual SSN digit boxes (groups: 3-2-4)
  const ssnStartX = NX + 200
  const bW = 26, bH = r2.t - r2.b - 8, gapX = 14
  const g1 = ssnStartX
  const g2 = g1 + 3*bW + gapX
  const g3 = g2 + 2*bW + gapX
  ;[...Array(3)].forEach((_,i) => page.drawRectangle({ x:g1+i*bW, y:r2.b+4, width:bW, height:bH, borderColor:BK, borderWidth:0.5 }))
  ;[...Array(2)].forEach((_,i) => page.drawRectangle({ x:g2+i*bW, y:r2.b+4, width:bW, height:bH, borderColor:BK, borderWidth:0.5 }))
  ;[...Array(4)].forEach((_,i) => page.drawRectangle({ x:g3+i*bW, y:r2.b+4, width:bW, height:bH, borderColor:BK, borderWidth:0.5 }))

  if (cert.current_ssn) {
    const d = cert.current_ssn.replace(/\D/g, '')
    const xs = [
      g1+5, g1+bW+5, g1+2*bW+5,
      g2+5, g2+bW+5,
      g3+5, g3+bW+5, g3+2*bW+5, g3+3*bW+5,
    ]
    xs.forEach((px, i) => {
      if (d[i]) page.drawText(d[i], { x:px, y:r2.b+8, size:12, font:bold, color:BK })
    })
  }

  // ── Items 3+4 — Place + Date of Birth ────────────────────────────────────
  hl(r34.b)
  page.drawText('3', { x:LM+6, y:ty(r34)+12, size:11, font:bold, color:BK })
  hdr(NX+2, r34.t-8,  'PLACE OF', 7)
  hdr(NX+2, r34.t-16, 'BIRTH', 7)
  lbl(NX+2, r34.b+3, '(Do Not Abbreviate)')

  // City / State sub-cols
  const r34cityX = NX+54, r34stateX = r34cityX+160
  vl(r34stateX, r34.t, r34.b)
  lbl(r34cityX, r34.b+3, 'City')
  lbl(r34stateX+2, r34.b+3, 'State or Foreign Country')

  // Office Use Only + FCI box
  const offX = r34stateX + 140
  page.drawRectangle({ x:offX, y:r34.b, width:44, height:r34.t-r34.b, color:SSAGRAY, borderColor:BK, borderWidth:0.5 })
  lbl(offX+3, r34.t-8,  'Office')
  lbl(offX+3, r34.t-14, 'Use Only')
  lbl(offX+3, r34.b+12, 'FCI')

  // Item 4
  const r4x = offX + 44
  vl(r4x, r34.t, r34.b)
  page.drawText('4', { x:r4x+3, y:r34.t-14, size:11, font:bold, color:BK })
  hdr(r4x+16, r34.t-8,  'DATE', 7); hdr(r4x+16, r34.t-15, 'OF', 7); hdr(r4x+16, r34.t-22, 'BIRTH', 7)
  lbl(r4x+3, r34.b+3, 'MM/DD/YYYY')
  if (cert.date_of_birth) val(r4x+3, ty(r34)+8, fmtDate(cert.date_of_birth), 9)

  // ── Item 5 — Citizenship ─────────────────────────────────────────────────
  hl(r5.b)
  page.drawText('5', { x:LM+6, y:ty(r5)+6, size:11, font:bold, color:BK })
  hdr(NX+2, r5.t-8, 'CITIZENSHIP', 7)
  lbl(NX+2, r5.t-15, '(Check One)')
  const c5y = r5.t - 18
  const c5 = [
    { x:NX+80,  label:'U.S. Citizen' },
    { x:NX+162, label:'Legal Alien\nAllowed To\nWork' },
    { x:NX+270, label:'Legal Alien Not Allowed To\nWork(See Instructions\nOn Page 3)' },
    { x:NX+420, label:'Other (See\nInstructions On\nPage 3)' },
  ]
  c5.forEach(({ x:cx, label:cl }) => {
    cb(cx, c5y)
    cl.split('\n').forEach((line, i) => lbl(cx+10, c5y-2-i*7, line))
  })

  // ── Items 6+7 — Ethnicity + Race ─────────────────────────────────────────
  hl(r67.b)
  const r67sp = NX + 138
  vl(r67sp, r67.t, r67.b)
  page.drawText('6', { x:LM+6, y:ty(r67)+16, size:11, font:bold, color:BK })
  hdr(NX+2, r67.t-8, 'ETHNICITY', 7)
  lbl(NX+2, r67.t-16, 'Are You Hispanic or Latino?')
  lbl(NX+2, r67.t-23, '(Your Response is Voluntary)')
  cb(NX+4, r67.b+26); lbl(NX+13, r67.b+19, 'Yes')
  cb(NX+42, r67.b+26); lbl(NX+51, r67.b+19, 'No')

  page.drawText('7', { x:r67sp+3, y:ty(r67)+16, size:11, font:bold, color:BK })
  hdr(r67sp+16, r67.t-8, 'RACE', 7)
  lbl(r67sp+16, r67.t-15, 'Select One or More')
  lbl(r67sp+16, r67.t-22, '(Your Response is Voluntary)')
  const r7boxes = [
    { x:r67sp+116, y:r67.t-12, label:'Native Hawaiian' },
    { x:r67sp+116, y:r67.t-22, label:'Alaska Native' },
    { x:r67sp+116, y:r67.t-32, label:'Asian' },
    { x:r67sp+230, y:r67.t-12, label:'American Indian' },
    { x:r67sp+230, y:r67.t-22, label:'Black/African American' },
    { x:r67sp+355, y:r67.t-12, label:'Other Pacific Islander' },
    { x:r67sp+355, y:r67.t-22, label:'White' },
  ]
  r7boxes.forEach(({ x:bx, y:by, label:bl }) => {
    cb(bx, by+7); lbl(bx+10, by, bl)
  })

  // ── Item 8 — Sex ──────────────────────────────────────────────────────────
  hl(r8.b)
  page.drawText('8', { x:LM+6, y:ty(r8)+4, size:11, font:bold, color:BK })
  hdr(NX+2, r8.t-9, 'SEX', 7)
  cb(NX+62, r8.t-14); lbl(NX+71, r8.t-20, 'Male')
  cb(NX+130, r8.t-14); lbl(NX+139, r8.t-20, 'Female')

  // ── Item 9 — Mother ───────────────────────────────────────────────────────
  // "9" spans both A and B rows
  page.drawText('9', { x:LM+6, y:(r9a.t+r9b.b)/2-4, size:11, font:bold, color:BK })
  vl(NX, r9a.t, r9b.b)
  hl(r9a.b)
  vl(F1X, r9a.t, r9a.b); vl(F2X, r9a.t, r9a.b); vl(F3X, r9a.t, r9a.b)
  hdr(NX+2, r9a.t-8, 'A. PARENT/ MOTHER\'S', 6)
  hdr(NX+2, r9a.t-15, 'NAME AT HER BIRTH', 6)
  lbl(F1X+2, r9a.t-6, 'First'); lbl(F2X+2, r9a.t-6, 'Full Middle Name'); lbl(F3X+2, r9a.t-6, 'Last')

  hl(r9b.b)
  hdr(NX+2, r9b.t-7, 'B. PARENT/ MOTHER\'S SOCIAL SECURITY', 6)
  lbl(NX+2, r9b.t-14, 'NUMBER (See instructions for 9B on Page 3)')
  // SSN boxes
  const mX = NX+218, mBW=20, mBH=r9b.t-r9b.b-6, mG=8
  ;[...Array(3)].forEach((_,i) => page.drawRectangle({x:mX+i*mBW, y:r9b.b+3, width:mBW, height:mBH, borderColor:BK, borderWidth:0.5}))
  const mg2=mX+3*mBW+mG; const mg3=mg2+2*mBW+mG
  ;[...Array(2)].forEach((_,i) => page.drawRectangle({x:mg2+i*mBW, y:r9b.b+3, width:mBW, height:mBH, borderColor:BK, borderWidth:0.5}))
  ;[...Array(4)].forEach((_,i) => page.drawRectangle({x:mg3+i*mBW, y:r9b.b+3, width:mBW, height:mBH, borderColor:BK, borderWidth:0.5}))
  cb(mg3+4*mBW+8, r9b.b+mBH+7); lbl(mg3+4*mBW+18, r9b.b+4, 'Unknown')

  // ── Item 10 — Father ──────────────────────────────────────────────────────
  page.drawText('10', { x:LM+4, y:(r10a.t+r10b.b)/2-4, size:10, font:bold, color:BK })
  vl(NX, r10a.t, r10b.b)
  hl(r10a.b)
  vl(F1X, r10a.t, r10a.b); vl(F2X, r10a.t, r10a.b); vl(F3X, r10a.t, r10a.b)
  hdr(NX+2, r10a.t-8, 'A. PARENT/ FATHER\'S', 6)
  hdr(NX+2, r10a.t-15, 'NAME', 6)
  lbl(F1X+2, r10a.t-6, 'First'); lbl(F2X+2, r10a.t-6, 'Full Middle Name'); lbl(F3X+2, r10a.t-6, 'Last')

  hl(r10b.b)
  hdr(NX+2, r10b.t-7, 'B. PARENT/ FATHER\'S SOCIAL SECURITY', 6)
  lbl(NX+2, r10b.t-14, 'NUMBER (See instructions for 10B on Page 3)')
  const fX=NX+218, fg2=fX+3*mBW+mG, fg3=fg2+2*mBW+mG
  ;[...Array(3)].forEach((_,i) => page.drawRectangle({x:fX+i*mBW, y:r10b.b+3, width:mBW, height:mBH, borderColor:BK, borderWidth:0.5}))
  ;[...Array(2)].forEach((_,i) => page.drawRectangle({x:fg2+i*mBW, y:r10b.b+3, width:mBW, height:mBH, borderColor:BK, borderWidth:0.5}))
  ;[...Array(4)].forEach((_,i) => page.drawRectangle({x:fg3+i*mBW, y:r10b.b+3, width:mBW, height:mBH, borderColor:BK, borderWidth:0.5}))
  cb(fg3+4*mBW+8, r10b.b+mBH+7); lbl(fg3+4*mBW+18, r10b.b+4, 'Unknown')

  // ── Item 11 — Previous card ───────────────────────────────────────────────
  hl(r11.b)
  page.drawText('11', { x:LM+4, y:ty(r11)+12, size:10, font:bold, color:BK })
  lbl(NX+2, r11.t-7, 'Has the person listed in item 1 or anyone acting on his/her behalf ever filed for or received a Social Security number card before?', 6)
  // For a name change: Yes is correct
  const r11cy = r11.t-20
  cb(NX+2, r11cy, true); lbl(NX+12, r11cy-6, 'Yes (If "yes" answer questions 12-13)')
  cb(NX+200, r11cy); lbl(NX+210, r11cy-6, 'No')
  cb(NX+240, r11cy); lbl(NX+250, r11cy-6, 'Don\'t Know (If "don\'t know," skip to question 14.)')

  // ── Item 12 — Previous name on card ──────────────────────────────────────
  hl(r12.b)
  page.drawText('12', { x:LM+4, y:ty(r12)+8, size:10, font:bold, color:BK })
  lbl(NX+2, r12.t-7,  'Name shown on the most recent Social', 6)
  lbl(NX+2, r12.t-14, 'Security card issued for the person', 6)
  lbl(NX+2, r12.t-21, 'listed in item 1', 6)
  const r12f=NX+116, r12m=r12f+140, r12l=r12m+168
  vl(r12f, r12.t, r12.b); vl(r12m, r12.t, r12.b); vl(r12l, r12.t, r12.b)
  lbl(r12f+2, r12.t-6, 'First'); lbl(r12m+2, r12.t-6, 'Full Middle Name'); lbl(r12l+2, r12.t-6, 'Last')
  // Old name was what was on the most recent card
  val(r12f+3, ty(r12)+2, cert.old_first_name, 8)
  val(r12m+3, ty(r12)+2, cert.old_middle_name || '', 8)
  val(r12l+3, ty(r12)+2, cert.old_last_name, 8)

  // ── Item 13 — Different DOB ───────────────────────────────────────────────
  hl(r13.b)
  page.drawText('13', { x:LM+4, y:ty(r13)+4, size:10, font:bold, color:BK })
  lbl(NX+2, r13.t-7,  'Enter any different date of birth if used on an', 6)
  lbl(NX+2, r13.t-14, 'earlier application for a card', 6)
  const r13dX = NX+318
  vl(r13dX, r13.t, r13.b)
  lbl(r13dX+2, r13.b+3, 'MM/DD/YYYY')

  // ── Items 14+15 — Today's date + Phone ───────────────────────────────────
  hl(r1415.b)
  page.drawText('14', { x:LM+4, y:ty(r1415)+6, size:10, font:bold, color:BK })
  hdr(NX+2, r1415.t-8,  'TODAY\'S', 7)
  hdr(NX+2, r1415.t-16, 'DATE', 7)
  const r14dX = NX+54
  lbl(r14dX, r1415.b+3, 'MM/DD/YYYY')
  val(r14dX, ty(r1415)+6, new Date().toLocaleDateString('en-US',{month:'2-digit',day:'2-digit',year:'numeric'}), 9)

  const r15x = r14dX + 86
  vl(r15x, r1415.t, r1415.b)
  page.drawText('15', { x:r15x+3, y:ty(r1415)+6, size:10, font:bold, color:BK })
  hdr(r15x+16, r1415.t-8,  'DAYTIME PHONE', 7)
  hdr(r15x+16, r1415.t-16, 'NUMBER', 7)
  const r15acX = r15x+120, r15nX = r15acX+58
  vl(r15acX, r1415.t, r1415.b); vl(r15nX, r1415.t, r1415.b)
  lbl(r15acX+2, r1415.b+3, 'Area Code'); lbl(r15nX+2, r1415.b+3, 'Number')
  if (cert.phone) {
    const d = cert.phone.replace(/\D/g, '')
    if (d.length === 10) {
      val(r15acX+4, ty(r1415)+6, d.slice(0,3), 9)
      val(r15nX+4,  ty(r1415)+6, `${d.slice(3,6)}-${d.slice(6)}`, 9)
    }
  }

  // ── Item 16 — Mailing address ─────────────────────────────────────────────
  hl(r16a.b)
  page.drawText('16', { x:LM+4, y:r16a.t-10, size:10, font:bold, color:BK })
  hdr(NX+2, r16a.t-8, 'MAILING ADDRESS', 7)
  lbl(NX+2, r16a.b+3, '(Do Not Abbreviate)')
  const r16sX = NX+78
  vl(r16sX, r16a.t, r16a.b)
  lbl(r16sX+2, r16a.t-6, 'Street Address, Apt. No., PO Box, Rural Route No.')
  if (cert.street_address) val(r16sX+3, ty(r16a)+4, cert.street_address, 9)

  hl(r16b.b)
  const r16cX=NX+2, r16stX=NX+252, r16zX=NX+402
  vl(r16stX, r16b.t, r16b.b); vl(r16zX, r16b.t, r16b.b)
  lbl(r16cX,    r16b.t-6, 'City')
  lbl(r16stX+2, r16b.t-6, 'State/Foreign Country')
  lbl(r16zX+2,  r16b.t-6, 'ZIP Code')
  if (cert.city)     val(r16cX,    ty(r16b)+4, cert.city, 9)
  if (cert.state)    val(r16stX+3, ty(r16b)+4, cert.state, 9)
  if (cert.zip_code) val(r16zX+3,  ty(r16b)+4, cert.zip_code, 9)

  // ── Items 17+18 — Signature + Relationship ────────────────────────────────
  hl(r1718.b)
  page.drawText('17', { x:LM+4, y:ty(r1718)+16, size:10, font:bold, color:BK })
  lbl(NX+2, r1718.t-7, 'I declare under penalty of perjury that I have examined all the information on this form, and on any accompanying', 6)
  lbl(NX+2, r1718.t-14, 'statements or forms, and it is true and correct to the best of my knowledge.', 6)
  hdr(NX+2, r1718.t-24, 'YOUR SIGNATURE', 7)
  // Signature line
  hl(r1718.b+16, NX+2, NX+240, 0.5)

  const r18x = NX+252
  vl(r18x, r1718.t, r1718.b)
  page.drawText('18', { x:r18x+3, y:r1718.t-14, size:10, font:bold, color:BK })
  lbl(r18x+18, r1718.t-7, 'YOUR RELATIONSHIP TO THE PERSON IN ITEM 1 IS:')
  const r18items = [
    { label:'Self',                   checked:true  },
    { label:'Natural Or\nAdoptive Parent', checked:false },
    { label:'Legal\nGuardian',        checked:false },
    { label:'Other\nSpecify ____',    checked:false },
  ]
  let r18cx = r18x+18
  r18items.forEach(({ label:rl, checked }) => {
    cb(r18cx, r1718.t-20, checked)
    rl.split('\n').forEach((line, i) => lbl(r18cx+10, r1718.t-22-i*8, line))
    r18cx += 72
  })

  // ── SSA use only ──────────────────────────────────────────────────────────
  page.drawRectangle({ x:LM, y:rSSA.b, width:RM-LM, height:rSSA.t-rSSA.b, color:SSAGRAY })
  hl(rSSA.t)
  hdr(NX+2, rSSA.t-9, 'DO NOT WRITE BELOW THIS LINE (FOR SSA USE ONLY)', 7)

  const ssaR1=rSSA.t-20, ssaR2=ssaR1-20, ssaR3=ssaR2-24
  hl(ssaR1); hl(ssaR2); hl(ssaR3)

  // Row 1: NPN / DOC / NTI / CAN / ITV
  ;[{x:LM,l:'NPN'},{x:LM+78,l:'DOC'},{x:LM+138,l:'NTI'},{x:LM+198,l:'CAN'},{x:LM+318,l:'ITV'}].forEach(({x,l},i)=>{
    if(i) vl(x, ssaR1, ssaR2); lbl(x+2, ssaR1-8, l, 6)
  })
  // Row 2: PBC / EVI / EVA / EVC / PRA / NWR / DNR / UNIT
  ;[{x:LM,l:'PBC'},{x:LM+50,l:'EVI'},{x:LM+100,l:'EVA'},{x:LM+150,l:'EVC'},{x:LM+200,l:'PRA'},{x:LM+250,l:'NWR'},{x:LM+320,l:'DNR'},{x:LM+380,l:'UNIT'}].forEach(({x,l},i)=>{
    if(i) vl(x, ssaR2, ssaR3); lbl(x+2, ssaR2-8, l, 6)
  })
  // Row 3: Evidence / Signature+Title / Date / DCL / Date
  const ssaSigX=LM+248, ssaDateX=LM+428
  vl(ssaSigX, ssaR3, rSSA.b); vl(ssaDateX, ssaR3, rSSA.b)
  lbl(LM+2, ssaR3-8, 'EVIDENCE SUBMITTED', 6)
  lbl(ssaSigX+2, ssaR3-8, 'SIGNATURE AND TITLE OF EMPLOYEE(S) REVIEWING', 6)
  lbl(ssaSigX+2, ssaR3-14, 'EVIDENCE AND/OR CONDUCTING INTERVIEW', 6)
  lbl(ssaDateX+2, ssaR3-8, 'DATE', 6)
  // DCL / Date row at very bottom
  const ssaDCLy = rSSA.b + 14
  hl(ssaDCLy, LM, RM, 0.5)
  const ssaDCLdX = LM + 316
  vl(ssaDCLdX, ssaDCLy, rSSA.b)
  lbl(LM+2, ssaDCLy-8, 'DCL', 6)
  lbl(ssaDCLdX+2, ssaDCLy-8, 'DATE', 6)

  return doc.save()
}

// ── DL 44 ────────────────────────────────────────────────────────────────────
export async function generateDL44(cert) {
  const doc  = await PDFDocument.create()
  const page = doc.addPage([612, 792])
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const W = 612, H = 792, mx = 48, cw = W - mx * 2

  page.drawRectangle({ x:0, y:H-66, width:W, height:66, color:GREEN })
  page.drawText('CALIFORNIA DEPARTMENT OF MOTOR VEHICLES', { x:mx, y:H-21, size:9, font, color:rgb(0.7,1,0.8) })
  page.drawText('DL 44 Reference Sheet', { x:mx, y:H-40, size:19, font:bold, color:WHITE })
  page.drawText('Pre-filled · In-person visit required', { x:mx, y:H-57, size:8, font, color:rgb(0.8,1,0.85) })

  let y = H - 82
  y = drawBox(page, font, mx, y, cw,
    ['The DL 44 is only available at DMV offices — you cannot download it. Complete the SSA step FIRST,',
     'then bring your updated Social Security card. You must appear in person.'],
    rgb(0.9,1,0.92), GREEN, rgb(0,0.28,0.12))

  const fw = (cw - 12) / 3
  const hw = (cw - 8) / 2

  y -= 16; const r1 = y - 16
  drawHeading(page, font, bold, mx, r1, cw, 'YOUR NEW NAME  (as it should appear on your license)', GREEN)
  const fy1 = r1 - 10 - 36
  drawField(page, font, bold, mx,               fy1, fw, 36, 'New First Name',  cert.new_first_name)
  drawField(page, font, bold, mx+fw+6,          fy1, fw, 36, 'New Middle Name', cert.new_middle_name||'—')
  drawField(page, font, bold, mx+fw*2+12,       fy1, fw, 36, 'New Last Name',   cert.new_last_name)
  y = fy1

  y -= 16; const r2 = y - 16
  drawHeading(page, font, bold, mx, r2, cw, 'PREVIOUS NAME  (before marriage)', GREEN)
  const fy2 = r2 - 10 - 36
  drawField(page, font, bold, mx,          fy2, hw, 36, 'Previous Last Name', cert.old_last_name)
  drawField(page, font, bold, mx+hw+8,     fy2, hw, 36, 'Date of Marriage',   fmtDate(cert.marriage_date))
  y = fy2

  y -= 16; const r3 = y - 16
  drawHeading(page, font, bold, mx, r3, cw, 'WHAT TO BRING', GREEN)
  y = r3 - 14
  for (const item of [
    'Updated Social Security card showing your NEW name — must be done before the DMV visit',
    'Original certified marriage certificate',
    'Your current California driver\'s license or ID card',
    'Proof of California residency if your address has changed',
    '$37 fee (driver\'s license) or $28 (ID card) — cash, card, or check accepted',
  ]) {
    page.drawText('[ ]', { x:mx+4, y, size:9, font:bold, color:GREEN })
    page.drawText(item,  { x:mx+22, y, size:9, font, color:BLACK })
    y -= 16
  }

  y -= 8; const r4 = y - 16
  drawHeading(page, font, bold, mx, r4, cw, 'STEPS AT THE DMV', GREEN)
  y = r4 - 14
  for (const [i, step] of [
    'Book an appointment at dmv.ca.gov/portal/appointments (walk-ins accepted but waits are long)',
    'Pick up the DL 44 at the counter — use this sheet to complete the name fields quickly',
    'Pay the fee and have your photo taken — a temporary paper license is issued same day',
    'Your updated physical license arrives by mail within 3–4 weeks',
  ].entries()) {
    page.drawText(`${i+1}.`, { x:mx+4, y, size:9, font:bold, color:GREEN })
    page.drawText(step,      { x:mx+22, y, size:9, font, color:BLACK })
    y -= 16
  }

  y -= 8
  drawBox(page, font, mx, y, cw,
    ['Book online: dmv.ca.gov/portal/appointments   |   Tip: first appointment of the day is fastest.',
     'Name change appointments typically take 15–20 minutes once you\'re called.'],
    rgb(0.9,1,0.92), GREEN, rgb(0,0.3,0.12))

  page.drawLine({ start:{x:mx,y:30}, end:{x:W-mx,y:30}, thickness:0.4, color:MGRAY })
  page.drawText(
    `Generated by NameShift for ${fullName(cert.new_first_name,cert.new_middle_name,cert.new_last_name)}  ·  ${new Date().toLocaleDateString()}  ·  Reference document only — not affiliated with the CA DMV`,
    { x:mx, y:16, size:7, font, color:GRAY })

  return doc.save()
}

// ── Voter Registration ────────────────────────────────────────────────────────
export async function generateVoterReg(cert) {
  const doc  = await PDFDocument.create()
  const page = doc.addPage([612, 792])
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const W = 612, H = 792, mx = 48, cw = W - mx * 2

  page.drawRectangle({ x:0, y:H-66, width:W, height:66, color:GOLD })
  page.drawText('CALIFORNIA SECRETARY OF STATE', { x:mx, y:H-21, size:9, font, color:rgb(1,0.97,0.8) })
  page.drawText('Voter Registration Update',     { x:mx, y:H-40, size:19, font:bold, color:WHITE })
  page.drawText('Update online in ~5 minutes · registertovote.ca.gov', { x:mx, y:H-57, size:8, font, color:rgb(1,0.97,0.8) })

  let y = H - 82
  y = drawBox(page, font, mx, y, cw,
    ['Complete the DMV step before this one — you\'ll need your new license number to verify identity.',
     'Updating your registration also updates your name in the voter rolls automatically.'],
    rgb(1,0.98,0.88), GOLD, rgb(0.40,0.28,0))

  const hw = (cw - 8) / 2

  y -= 16; const r1 = y - 16
  drawHeading(page, font, bold, mx, r1, cw, 'YOUR NAME CHANGE', GOLD)
  const fy1 = r1 - 10 - 36
  drawField(page, font, bold, mx,      fy1, hw, 36, 'Previous Legal Name', fullName(cert.old_first_name,cert.old_middle_name,cert.old_last_name))
  drawField(page, font, bold, mx+hw+8, fy1, hw, 36, 'New Legal Name',      fullName(cert.new_first_name,cert.new_middle_name,cert.new_last_name))
  y = fy1

  y -= 16; const r2 = y - 16
  drawHeading(page, font, bold, mx, r2, cw, 'HOW TO UPDATE ONLINE', GOLD)
  y = r2 - 14
  for (const [i, step] of [
    'Go to registertovote.ca.gov and click "Register to Vote" (also updates existing registrations)',
    'Enter your new legal name as shown above',
    'Enter your new California driver\'s license number (from your updated DMV license)',
    'Confirm your address and submit — changes are typically processed within a few days',
  ].entries()) {
    page.drawText(`${i+1}.`, { x:mx+4, y, size:9, font:bold, color:GOLD })
    page.drawText(step,      { x:mx+22, y, size:9, font, color:BLACK })
    y -= 16
  }

  y -= 8
  drawBox(page, font, mx, y, cw,
    ['Update online: registertovote.ca.gov   |   Free   |   Available 24/7   |   Takes ~5 minutes',
     'Tip: do this right after the DMV — you\'ll have your new license number fresh in hand.'],
    rgb(1,0.98,0.88), GOLD, rgb(0.40,0.28,0))

  page.drawLine({ start:{x:mx,y:30}, end:{x:W-mx,y:30}, thickness:0.4, color:MGRAY })
  page.drawText(
    `Generated by NameShift for ${fullName(cert.new_first_name,cert.new_middle_name,cert.new_last_name)}  ·  ${new Date().toLocaleDateString()}  ·  Reference document only`,
    { x:mx, y:16, size:7, font, color:GRAY })

  return doc.save()
}

export const FORM_GENERATORS = {
  'ss5':        { label: 'SS-5 Reference Sheet',            fn: generateSS5 },
  'ss5-filled': { label: 'SS-5 — Pre-filled Official Form', fn: generateSS5Filled },
  'dl44':       { label: 'DL 44 — California DMV',          fn: generateDL44 },
  'voter':      { label: 'Voter Registration Update',       fn: generateVoterReg },
}
