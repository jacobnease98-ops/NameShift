/**
 * SS-5 Coordinate Calibration Tool
 *
 * Reads server/assets/ss-5-official.pdf and draws a dot + label at every
 * coordinate defined in SS5_COORDS, then writes a calibrated PDF you can
 * open to verify / adjust the positions.
 *
 * Usage:
 *   cd server
 *   node scripts/calibrate-ss5.js
 *
 * Output: server/assets/ss-5-calibrated.pdf
 *
 * Steps:
 *   1. Open ss-5-calibrated.pdf in your PDF viewer
 *   2. Each coloured dot shows where NameShift will place that field's text
 *   3. If a dot is off, update the matching coordinate in pdfGenerator.js → SS5_COORDS
 *   4. Re-run this script until all dots sit inside the correct form field boxes
 */

import 'dotenv/config'
import { PDFDocument, rgb } from 'pdf-lib'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SRC  = join(__dirname, '../assets/ss-5-official.pdf')
const DEST = join(__dirname, '../assets/ss-5-calibrated.pdf')

if (!existsSync(SRC)) {
  console.error('\n❌  ss-5-official.pdf not found.')
  console.error('    Download the SS-5 in your browser from:')
  console.error('    https://www.ssa.gov/forms/ss-5.pdf')
  console.error('    Then save it to:  server/assets/ss-5-official.pdf\n')
  process.exit(1)
}

// These must match the SS5_COORDS object in pdfGenerator.js
const SS5_COORDS = {
  newFirst:        { x: 137, y: 672, label: 'Item 1: New First' },
  newMiddle:       { x: 290, y: 672, label: 'Item 1: New Middle' },
  newLast:         { x: 459, y: 672, label: 'Item 1: New Last' },

  oldFirst:        { x: 137, y: 635, label: 'Item 1: Old First' },
  oldMiddle:       { x: 290, y: 635, label: 'Item 1: Old Middle' },
  oldLast:         { x: 459, y: 635, label: 'Item 1: Old Last' },

  ssn:             { x: 285, y: 598, label: 'Item 2: SSN' },

  dob:             { x: 481, y: 560, label: 'Item 4: DOB' },

  todayDate:       { x: 80,  y: 163, label: 'Item 14: Date' },
  phoneAreaCode:   { x: 302, y: 163, label: 'Item 15: Area' },
  phoneNumber:     { x: 358, y: 163, label: 'Item 15: Number' },

  street:          { x: 100, y: 133, label: 'Item 16: Street' },
  city:            { x: 100, y: 110, label: 'Item 16: City' },
  state:           { x: 362, y: 110, label: 'Item 16: State' },
  zip:             { x: 463, y: 110, label: 'Item 16: ZIP' },
}

const RED = rgb(1, 0, 0)
const NAVY = rgb(0, 0.1, 0.5)

async function main() {
  const bytes = readFileSync(SRC)
  const doc   = await PDFDocument.load(bytes, { ignoreEncryption: true })
  const pages = doc.getPages()
  const page  = pages[pages.length - 1]  // form is on the last page

  const { width, height } = page.getSize()
  console.log(`\nForm page dimensions: ${width} × ${height} pts`)
  console.log(`Placing ${Object.keys(SS5_COORDS).length} calibration markers...\n`)

  for (const [key, { x, y, label }] of Object.entries(SS5_COORDS)) {
    // Red dot at the exact coordinate
    page.drawCircle({ x, y, size: 3, color: RED })
    // Small label above the dot
    page.drawText(label, { x: x + 4, y: y + 3, size: 5.5, color: NAVY })
    console.log(`  ✓ ${key.padEnd(18)} x=${String(x).padStart(3)}  y=${y}`)
  }

  const out = await doc.save()
  writeFileSync(DEST, out)
  console.log(`\n✅  Written to: server/assets/ss-5-calibrated.pdf`)
  console.log('    Open it and compare each dot to the corresponding form field.\n')
}

main().catch(e => { console.error(e); process.exit(1) })
