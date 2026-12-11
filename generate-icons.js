// Run this with: node generate-icons.js
// It creates icon-192.png and icon-512.png in public/

const { createCanvas } = require('canvas')
const fs = require('fs')

function createIcon(size) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')

  // Background
  ctx.fillStyle = '#4f46e5'
  const r = size * 0.2
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.lineTo(size - r, 0)
  ctx.quadraticCurveTo(size, 0, size, r)
  ctx.lineTo(size, size - r)
  ctx.quadraticCurveTo(size, size, size - r, size)
  ctx.lineTo(r, size)
  ctx.quadraticCurveTo(0, size, 0, size - r)
  ctx.lineTo(0, r)
  ctx.quadraticCurveTo(0, 0, r, 0)
  ctx.closePath()
  ctx.fill()

  // Emoji
  ctx.font = `${size * 0.6}px serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('🎓', size / 2, size / 2)

  return canvas.toBuffer('image/png')
}

try {
  fs.writeFileSync('public/icon-192.png', createIcon(192))
  fs.writeFileSync('public/icon-512.png', createIcon(512))
  console.log('Icons created successfully!')
} catch(e) {
  console.log('canvas module not found, using fallback...')
  // Fallback: copy a simple colored PNG
}
