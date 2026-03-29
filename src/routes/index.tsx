import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

export const Route = createFileRoute('/')({
  component: ChandrapurGame,
})

// ── World size ──────────────────────────────────────────────────────────────
const WORLD_W = 6400
const WORLD_H = 5200
const WALK_SPEED = 160
const SKATE_SPEED = 370

// ── Types ────────────────────────────────────────────────────────────────────
interface Rect { x: number; y: number; w: number; h: number }
interface Vec2 { x: number; y: number }
interface GameArea { id: string; name: string; bounds: Rect; type: 'forest' | 'residential' | 'market' | 'transport' | 'industrial' | 'park' | 'road' }
interface FoodPoint { id: string; name: string; pos: Vec2; foodName: string; description: string; emoji: string; color: string }
interface Tree { x: number; y: number; r: number; dark: boolean }

// ── Game Areas ───────────────────────────────────────────────────────────────
const AREAS: GameArea[] = [
  { id: 'tadoba', name: 'Tadoba-Andhari Tiger Reserve', bounds: { x: 0, y: 0, w: WORLD_W, h: 980 }, type: 'forest' },
  { id: 'forest_east', name: 'Forest Buffer Zone', bounds: { x: 4900, y: 980, w: 1500, h: 1800 }, type: 'forest' },
  { id: 'north_chand', name: 'North Chandrapur', bounds: { x: 0, y: 980, w: 1000, h: 1800 }, type: 'residential' },
  { id: 'civil_lines', name: 'Civil Lines', bounds: { x: 1000, y: 980, w: 2100, h: 950 }, type: 'residential' },
  { id: 'gondwana_sq', name: 'Gondwana Square', bounds: { x: 2600, y: 1450, w: 550, h: 480 }, type: 'market' },
  { id: 'railway_station', name: 'Chandrapur Railway Station', bounds: { x: 350, y: 1800, w: 1050, h: 800 }, type: 'transport' },
  { id: 'mahal', name: 'Chandrapur Mahal', bounds: { x: 2820, y: 1980, w: 1050, h: 950 }, type: 'market' },
  { id: 'gandhi_chowk', name: 'Gandhi Chowk', bounds: { x: 2200, y: 2200, w: 750, h: 680 }, type: 'market' },
  { id: 'bus_stand', name: 'Central Bus Stand', bounds: { x: 1580, y: 2700, w: 720, h: 600 }, type: 'transport' },
  { id: 'ballarpur_road', name: 'Ballarpur Road', bounds: { x: 0, y: 2870, w: WORLD_W - 800, h: 460 }, type: 'road' },
  { id: 'market_yard', name: 'Market Yard', bounds: { x: 2100, y: 3150, w: 950, h: 720 }, type: 'market' },
  { id: 'mul_road', name: 'Mul Road', bounds: { x: 3250, y: 2200, w: 1300, h: 1050 }, type: 'residential' },
  { id: 'irai_dam', name: 'Irai Dam & Reservoir', bounds: { x: 3700, y: 3600, w: 1400, h: 1050 }, type: 'park' },
  { id: 'coal_belt', name: 'Coal Belt Industrial Area', bounds: { x: 4100, y: 2600, w: 2300, h: 2000 }, type: 'industrial' },
  { id: 'south_chand', name: 'South Chandrapur', bounds: { x: 0, y: 3500, w: 3600, h: 1700 }, type: 'residential' },
]

// ── Food Points (real Chandrapur restaurants) ────────────────────────────────
const FOOD_POINTS: FoodPoint[] = [
  {
    id: 'vrindavan', name: 'Vrindavan Restaurant',
    pos: { x: 1820, y: 1380 },
    foodName: 'Pure Veg Maharashtrian Thali',
    description: 'Famous for authentic Maharashtrian thali with puran poli, varan bhaat and fresh seasonal sabzi. A beloved Civil Lines landmark.',
    emoji: '🍛', color: '#FF6B35',
  },
  {
    id: 'sai_durga', name: 'Hotel Sai Durga',
    pos: { x: 2520, y: 2320 },
    foodName: 'Spicy Chicken Masala & Dum Biryani',
    description: 'Popular near Gandhi Chowk for fiery chicken masala and aromatic dum biryani cooked in traditional handi.',
    emoji: '🍗', color: '#E63946',
  },
  {
    id: 'anand_saoji', name: 'Anand Saoji Restaurant',
    pos: { x: 2930, y: 2180 },
    foodName: 'Saoji Chicken Curry',
    description: 'Iconic Chandrapur specialty — Saoji cuisine with a secret blend of 12 spices. The fiery tarri makes it legendary.',
    emoji: '🌶️', color: '#D62828',
  },
  {
    id: 'vinayak_hotel', name: 'Vinayak Hotel',
    pos: { x: 680, y: 2050 },
    foodName: 'Misal Pav & Poha',
    description: 'Near the railway station — perfect for travelers. Best misal pav in town with spicy tarri and crisp farsan topping.',
    emoji: '🥘', color: '#F77F00',
  },
  {
    id: 'swad_restaurant', name: 'Swad Restaurant',
    pos: { x: 1720, y: 2790 },
    foodName: 'Vada Pav & Batata Bhaji',
    description: 'Street food haven near bus stand. Mumbai-style vada pav with green chutney and golden fried salted chillies on the side.',
    emoji: '🌮', color: '#FCBF49',
  },
  {
    id: 'joshi_misal', name: 'Joshi Misal Center',
    pos: { x: 2360, y: 3220 },
    foodName: 'Kolhapuri Misal Pav',
    description: 'The go-to destination for misal lovers. Spicy Kolhapuri-style misal, extra tarri, pav, fresh onion and a squeeze of lime.',
    emoji: '🥗', color: '#E9C46A',
  },
  {
    id: 'bombay_chowpatty', name: 'Bombay Chowpatty Chandrapur',
    pos: { x: 2670, y: 2620 },
    foodName: 'Pav Bhaji, Chaat & Sugarcane Juice',
    description: 'Mumbai-inspired street food corner. Loaded butter pav bhaji, ragda pattice, sev puri and ice-cold sugarcane juice.',
    emoji: '🍲', color: '#2A9D8F',
  },
  {
    id: 'royal_dhaba', name: 'Royal Highway Dhaba',
    pos: { x: 4480, y: 2920 },
    foodName: 'Dal Makhani & Tandoori Roti',
    description: 'Trucker-favorite highway dhaba on the coal belt road. Creamy dal makhani, paneer makhani and fresh tandoor bread.',
    emoji: '🫓', color: '#457B9D',
  },
  {
    id: 'tadoba_canteen', name: 'Tadoba Forest Canteen',
    pos: { x: 2800, y: 620 },
    foodName: 'Forest Fresh Dal-Rice Thali',
    description: 'Simple, wholesome canteen at the Tadoba gate. Dal rice, jeera aloo, seasonal greens, and local wild honey. Perfect post-safari meal.',
    emoji: '🌿', color: '#2D6A4F',
  },
  {
    id: 'heritage_bakery', name: 'Chandrapur Heritage Bakery',
    pos: { x: 1390, y: 1640 },
    foodName: 'Bun Maska & Irani Chai',
    description: 'Old-school Irani-style bakery open since 1952. Soft bun maska, flaky khari biscuits, and strong cutting chai in glass.',
    emoji: '☕', color: '#8B5E3C',
  },
  {
    id: 'rajdhani_icecream', name: 'Rajdhani Ice Cream',
    pos: { x: 2140, y: 1920 },
    foodName: 'Malai Kulfi & Kesar Pista',
    description: 'Refreshing cooldown spot for hot afternoons. Classic malai kulfi on stick, kesar pista scoops, raw mango ice cream in summer.',
    emoji: '🍦', color: '#A8DADC',
  },
  {
    id: 'irai_resort', name: 'Irai Lake Resort Restaurant',
    pos: { x: 4060, y: 3820 },
    foodName: 'Fresh River Fish Curry with Bhakri',
    description: 'Scenic lakeside dining by Irai reservoir. Fresh sol kadhi fish curry from the reservoir, crispy fish fry with jowar bhakri.',
    emoji: '🐟', color: '#0077B6',
  },
]

// ── Roads [x, y, w, h, isMajor] ─────────────────────────────────────────────
const ROADS: Array<[number, number, number, number, boolean]> = [
  // Ballarpur Road (main E-W highway)
  [0, 2900, 5600, 92, true],
  // NH-930 (main N-S road)
  [2830, 0, 94, WORLD_H, true],
  // Civil Lines Road (N-S)
  [1590, 950, 68, 2300, false],
  // Railway approach road
  [890, 1500, 62, 1800, false],
  // Mahal Road (N-S)
  [2620, 1600, 58, 1900, false],
  // Mul Road branch
  [3230, 2150, 58, 1300, false],
  [3230, 3380, 1100, 55, false],
  // Gandhi Chowk connector
  [2180, 2210, 720, 58, false],
  // Market area roads
  [2050, 3150, 1050, 50, false],
  [1200, 3520, 62, 1700, false],
  // Irai Dam road
  [3780, 3200, 58, 1000, false],
  // Cross streets in Civil Lines
  [1000, 1200, 2100, 48, false],
  [1000, 1620, 1700, 48, false],
  [1000, 2020, 1700, 48, false],
  // Bus stand connector
  [1590, 2700, 520, 48, false],
  // Inner cross roads
  [2180, 1820, 860, 48, false],
  [2180, 2640, 58, 540, false],
  [3380, 2200, 1050, 50, false],
  [3780, 3130, 58, 720, false],
  [1000, 3520, 2100, 50, false],
  [490, 1800, 58, 1250, false],
  // Northern road to Tadoba
  [2830, 0, 70, 980, false],
  [1500, 950, 58, 400, false],
]

// ── Buildings ────────────────────────────────────────────────────────────────
const BUILDINGS: Array<{ x: number; y: number; w: number; h: number; color: string; label?: string }> = [
  // Civil Lines — bungalows and offices
  { x: 1100, y: 1040, w: 140, h: 110, color: '#FFE4B5', label: 'Collectorate' },
  { x: 1300, y: 1040, w: 110, h: 110, color: '#FFF0D0' },
  { x: 1460, y: 1040, w: 110, h: 110, color: '#F5E6CC' },
  { x: 1100, y: 1260, w: 160, h: 130, color: '#E8D5B7' },
  { x: 1310, y: 1260, w: 130, h: 130, color: '#FFEEDD' },
  { x: 1490, y: 1260, w: 110, h: 130, color: '#F0DCCC' },
  { x: 1100, y: 1710, w: 210, h: 155, color: '#FFD700', label: 'SP Office' },
  { x: 1360, y: 1710, w: 160, h: 130, color: '#FFF8DC' },
  // Hospital
  { x: 1900, y: 1060, w: 260, h: 185, color: '#90EE90', label: 'District Hospital' },
  // Schools
  { x: 1140, y: 1460, w: 210, h: 145, color: '#87CEFA', label: 'Vidyamandir School' },
  { x: 2700, y: 1690, w: 260, h: 165, color: '#98FB98', label: 'Gondwana College' },
  // Railway station
  { x: 380, y: 1650, w: 420, h: 270, color: '#8B7355', label: 'Chandrapur Rly Stn' },
  { x: 490, y: 1950, w: 220, h: 110, color: '#A0907A' },
  { x: 730, y: 1950, w: 180, h: 110, color: '#907860' },
  // Gandhi Chowk area
  { x: 2240, y: 2260, w: 210, h: 155, color: '#FFB347', label: 'Gandhi Chowk' },
  { x: 2500, y: 2260, w: 190, h: 145, color: '#FFA07A' },
  { x: 2240, y: 2460, w: 160, h: 135, color: '#FFD8A8' },
  { x: 2450, y: 2460, w: 180, h: 135, color: '#FFBF8A' },
  // Mahal area — dense old city
  { x: 2870, y: 2040, w: 160, h: 130, color: '#DEB887' },
  { x: 3080, y: 2040, w: 140, h: 130, color: '#D2B48C' },
  { x: 3270, y: 2040, w: 120, h: 130, color: '#C8AA80' },
  { x: 2870, y: 2230, w: 140, h: 115, color: '#C4A882' },
  { x: 3060, y: 2230, w: 150, h: 115, color: '#BE9B7B' },
  { x: 2870, y: 2390, w: 430, h: 125, color: '#CD853F', label: 'Chandrapur Fort' },
  { x: 2870, y: 2580, w: 160, h: 115, color: '#DEB887' },
  { x: 3080, y: 2580, w: 130, h: 115, color: '#D2B48C' },
  // Clock Tower / Gondwana area
  { x: 2920, y: 1720, w: 210, h: 155, color: '#FFDEAD', label: 'Clock Tower' },
  { x: 2680, y: 1490, w: 200, h: 180, color: '#FFA500', label: 'Gondwana Square' },
  // Market
  { x: 2150, y: 3180, w: 260, h: 155, color: '#FF8C69', label: 'Main Market' },
  { x: 2460, y: 3180, w: 210, h: 155, color: '#FFA07A' },
  { x: 2720, y: 3180, w: 210, h: 155, color: '#FF7F50' },
  { x: 2150, y: 3390, w: 210, h: 125, color: '#E9967A' },
  { x: 2410, y: 3390, w: 190, h: 125, color: '#F08080' },
  // Bus stand
  { x: 1630, y: 2755, w: 320, h: 210, color: '#87CEEB', label: 'Bus Stand' },
  // Mul Road
  { x: 3340, y: 2310, w: 210, h: 165, color: '#F0E68C' },
  { x: 3610, y: 2310, w: 210, h: 165, color: '#FFFACD' },
  { x: 3340, y: 2540, w: 200, h: 150, color: '#FFF8CD' },
  // Post office / misc
  { x: 490, y: 2080, w: 160, h: 125, color: '#DDA0DD', label: 'Post Office' },
  { x: 700, y: 2080, w: 185, h: 135, color: '#D8BFD8' },
  // Industrial
  { x: 4260, y: 2690, w: 430, h: 310, color: '#808080', label: 'Coal Depot' },
  { x: 4760, y: 2690, w: 370, h: 310, color: '#696969' },
  { x: 4260, y: 3070, w: 320, h: 260, color: '#778899' },
  { x: 4650, y: 3070, w: 350, h: 260, color: '#7A8A99' },
  // Irai resort
  { x: 3950, y: 3750, w: 280, h: 190, color: '#48CAE4', label: 'Irai Resort' },
  // Residential south
  { x: 500, y: 3600, w: 150, h: 120, color: '#FFDAB9' },
  { x: 700, y: 3600, w: 140, h: 120, color: '#FFE4C4' },
  { x: 900, y: 3600, w: 140, h: 120, color: '#FFEFD5' },
  { x: 1300, y: 3600, w: 150, h: 120, color: '#FFF0E0' },
  { x: 500, y: 3780, w: 130, h: 115, color: '#FFDAB9' },
  { x: 700, y: 3780, w: 130, h: 115, color: '#FFE4C4' },
  { x: 900, y: 3780, w: 130, h: 115, color: '#FFEFD5' },
]

// ── Parks ────────────────────────────────────────────────────────────────────
const PARKS: Rect[] = [
  { x: 2320, y: 1490, w: 320, h: 210 }, // Gondwana Square garden
  { x: 3620, y: 3680, w: 1000, h: 780 }, // Irai Dam park
  { x: 680, y: 3820, w: 640, h: 650 },  // South Chandrapur park
  { x: 1820, y: 1060, w: 170, h: 105 }, // Small garden
  { x: 2100, y: 1490, w: 220, h: 160 }, // Park
  { x: 3250, y: 1000, w: 500, h: 400 }, // North park
]

// ── Water bodies ──────────────────────────────────────────────────────────────
const WATER: Rect[] = [
  { x: 3650, y: 3720, w: 1350, h: 900 },  // Irai reservoir
  { x: 0, y: 4700, w: 2200, h: 500 },      // Wardha River (south)
  { x: 5000, y: 4000, w: 800, h: 600 },    // Small water body east
]

// ── Generate stable forest trees ─────────────────────────────────────────────
function seededRand(seed: number) {
  let s = seed
  return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646 }
}
function generateTrees(): Tree[] {
  const r = seededRand(42)
  const trees: Tree[] = []
  // Tadoba main forest
  for (let i = 0; i < 220; i++) {
    trees.push({ x: r() * WORLD_W, y: r() * 960, r: 18 + r() * 32, dark: r() > 0.4 })
  }
  // East forest buffer
  for (let i = 0; i < 90; i++) {
    trees.push({ x: 4900 + r() * 1500, y: r() * 2400, r: 14 + r() * 26, dark: r() > 0.5 })
  }
  // Scattered trees in park zones
  for (let i = 0; i < 40; i++) {
    trees.push({ x: 3620 + r() * 1000, y: 3680 + r() * 780, r: 12 + r() * 20, dark: false })
  }
  for (let i = 0; i < 20; i++) {
    trees.push({ x: 680 + r() * 640, y: 3820 + r() * 650, r: 10 + r() * 18, dark: false })
  }
  return trees
}
const TREES = generateTrees()

// ── Wildlife birds (stable positions) ────────────────────────────────────────
const BIRDS = Array.from({ length: 8 }, (_, i) => ({ lane: i, offset: i * 1.1 }))

// ── Draw player character (Nikhil) ────────────────────────────────────────────
function drawPlayer(
  ctx: CanvasRenderingContext2D,
  x: number, y: number,
  facing: string,
  frame: number,
  skating: boolean,
  now: number,
) {
  ctx.save()
  ctx.translate(x, y)

  const legSwing = [0, 5, 0, -5][frame % 4] ?? 0

  if (skating) ctx.rotate(facing === 'left' ? 0.15 : -0.1)

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)'
  ctx.beginPath()
  ctx.ellipse(0, 18, 11, 5, 0, 0, Math.PI * 2)
  ctx.fill()

  // ── Legs ──
  ctx.fillStyle = '#1a237e'
  if (facing === 'left' || facing === 'right') {
    ctx.fillRect(-5, 7, 8, 10 + legSwing)
    ctx.fillRect(2, 7, 8, 10 - legSwing)
  } else {
    ctx.fillRect(-8, 7, 6, 10 + legSwing)
    ctx.fillRect(3, 7, 6, 10 - legSwing)
  }

  // ── Feet / Skates ──
  if (skating) {
    ctx.fillStyle = '#FF6B35'
    ctx.fillRect(-10, 17, 11, 4)
    ctx.fillRect(1, 17, 11, 4)
    ctx.fillStyle = '#222'
    for (const ox of [-7, -1, 5]) { ctx.beginPath(); ctx.arc(ox, 22, 2.5, 0, Math.PI * 2); ctx.fill() }
    for (const ox of [-7, -1, 5]) { ctx.beginPath(); ctx.arc(ox + 11, 22, 2.5, 0, Math.PI * 2); ctx.fill() }
  } else {
    ctx.fillStyle = '#4a2e0a'
    ctx.fillRect(-9, 17, 9, 4)
    ctx.fillRect(1, 17, 9, 4)
  }

  // ── Body / shirt ──
  ctx.fillStyle = skating ? '#E91E63' : '#43A047'
  ctx.fillRect(-9, -5, 18, 14)

  // ── Arms ──
  const armSwing = skating ? Math.sin(now / 200) * 7 : legSwing * 1.5
  ctx.fillStyle = '#FFCCBC'
  ctx.fillRect(-14, -4 + armSwing, 6, 8)
  ctx.fillRect(9, -4 - armSwing, 6, 8)

  // ── Neck ──
  ctx.fillStyle = '#FFCCBC'
  ctx.fillRect(-3, -9, 7, 6)

  // ── Head ──
  ctx.fillStyle = '#FFCCBC'
  ctx.beginPath(); ctx.arc(0, -17, 12, 0, Math.PI * 2); ctx.fill()

  // ── Hair ──
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath(); ctx.arc(0, -24, 10, Math.PI, 0); ctx.fill()
  ctx.fillRect(-10, -24, 20, 8)

  // ── Eyes ──
  ctx.fillStyle = '#222'
  if (facing === 'right') {
    ctx.beginPath(); ctx.arc(6, -18, 2.2, 0, Math.PI * 2); ctx.fill()
  } else if (facing === 'left') {
    ctx.beginPath(); ctx.arc(-6, -18, 2.2, 0, Math.PI * 2); ctx.fill()
  } else {
    ctx.beginPath(); ctx.arc(-4, -18, 2.2, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(4, -18, 2.2, 0, Math.PI * 2); ctx.fill()
  }

  // ── Smile ──
  ctx.strokeStyle = '#5D3010'
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.arc(0, -14, 4, 0.2, Math.PI - 0.2); ctx.stroke()

  ctx.restore()
}

// ── Draw mini-map ─────────────────────────────────────────────────────────────
function drawMinimap(
  ctx: CanvasRenderingContext2D,
  cw: number, ch: number,
  playerX: number, playerY: number,
  camX: number, camY: number,
) {
  const MW = 165; const MH = 135
  const MX = cw - MW - 14; const MY = ch - MH - 68
  const sx = MW / WORLD_W; const sy = MH / WORLD_H

  ctx.fillStyle = 'rgba(0,0,0,0.72)'
  ctx.fillRect(MX - 2, MY - 2, MW + 4, MH + 4)
  ctx.fillStyle = '#F5E6C8'
  ctx.fillRect(MX, MY, MW, MH)

  // Forest
  for (const a of AREAS) {
    if (a.type === 'forest') {
      ctx.fillStyle = '#2d6a2d'
      ctx.fillRect(MX + a.bounds.x * sx, MY + a.bounds.y * sy, a.bounds.w * sx, a.bounds.h * sy)
    }
  }
  // Parks
  for (const p of PARKS) {
    ctx.fillStyle = '#7ec87e'
    ctx.fillRect(MX + p.x * sx, MY + p.y * sy, p.w * sx, p.h * sy)
  }
  // Water
  for (const w of WATER) {
    ctx.fillStyle = '#5BA4D4'
    ctx.fillRect(MX + w.x * sx, MY + w.y * sy, w.w * sx, w.h * sy)
  }
  // Major roads
  for (const [rx, ry, rw, rh, major] of ROADS) {
    if (major) {
      ctx.fillStyle = '#999'
      ctx.fillRect(MX + rx * sx, MY + ry * sy, rw * sx, rh * sy)
    }
  }
  // Food points
  for (const fp of FOOD_POINTS) {
    ctx.fillStyle = fp.color
    ctx.beginPath()
    ctx.arc(MX + fp.pos.x * sx, MY + fp.pos.y * sy, 2.5, 0, Math.PI * 2)
    ctx.fill()
  }
  // Camera viewport
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'
  ctx.lineWidth = 1
  ctx.strokeRect(MX + camX * sx, MY + camY * sy, cw * sx, ch * sy)
  // Player dot
  ctx.fillStyle = '#FF2020'
  ctx.beginPath()
  ctx.arc(MX + playerX * sx, MY + playerY * sy, 4.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'white'; ctx.lineWidth = 1; ctx.stroke()

  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.font = 'bold 9px sans-serif'
  ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'
  ctx.fillText('🗺 Chandrapur', MX + 4, MY + MH - 2)
}

// ── Main game component ───────────────────────────────────────────────────────
function ChandrapurGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Game state held in ref to avoid re-renders on every frame
  const gs = useRef({
    playerX: 2875.0,
    playerY: 2500.0,
    camX: 0.0,
    camY: 0.0,
    facing: 'down' as 'up' | 'down' | 'left' | 'right',
    animFrame: 0,
    animTimer: 0,
    skateModeOn: false,
    keys: new Set<string>(),
    joystick: { active: false, startX: 0, startY: 0, dx: 0, dy: 0, touchId: -1, visBaseX: 0, visBaseY: 0, visStickX: 0, visStickY: 0 },
    showMinimap: true,
    forestOverlay: 0,
    lastAreaId: '',
    areaShowTimer: 0,
  })

  const [uiArea, setUiArea] = useState('')
  const [showArea, setShowArea] = useState(false)
  const [skateMode, setSkateMode] = useState(false)
  const [showMinimap, setShowMinimap] = useState(true)
  const [foodPopup, setFoodPopup] = useState<FoodPoint | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const g = gs.current

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)

    const onKeyDown = (e: KeyboardEvent) => {
      g.keys.add(e.key.toLowerCase())
      if (e.key === ' ') { g.skateModeOn = !g.skateModeOn; setSkateMode(g.skateModeOn) }
      if (e.key === 'm' || e.key === 'M') { g.showMinimap = !g.showMinimap; setShowMinimap(g.showMinimap) }
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault()
    }
    const onKeyUp = (e: KeyboardEvent) => g.keys.delete(e.key.toLowerCase())
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    // Touch joystick
    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault()
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i]
        if (t.clientX < canvas.width / 2 && t.clientY > canvas.height * 0.5 && !g.joystick.active) {
          g.joystick = { active: true, startX: t.clientX, startY: t.clientY, dx: 0, dy: 0, touchId: t.identifier, visBaseX: t.clientX, visBaseY: t.clientY, visStickX: t.clientX, visStickY: t.clientY }
        }
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i]
        if (t.identifier === g.joystick.touchId) {
          const dx = t.clientX - g.joystick.startX
          const dy = t.clientY - g.joystick.startY
          const len = Math.sqrt(dx * dx + dy * dy)
          const max = 65
          const clamped = Math.min(len, max)
          const angle = Math.atan2(dy, dx)
          g.joystick.dx = (Math.cos(angle) * clamped) / max
          g.joystick.dy = (Math.sin(angle) * clamped) / max
          g.joystick.visStickX = g.joystick.startX + Math.cos(angle) * clamped
          g.joystick.visStickY = g.joystick.startY + Math.sin(angle) * clamped
        }
      }
    }
    const onTouchEnd = (e: TouchEvent) => {
      e.preventDefault()
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i]
        if (t.identifier === g.joystick.touchId) {
          g.joystick.active = false
          g.joystick.dx = 0; g.joystick.dy = 0
        }
      }
    }
    canvas.addEventListener('touchstart', onTouchStart, { passive: false })
    canvas.addEventListener('touchmove', onTouchMove, { passive: false })
    canvas.addEventListener('touchend', onTouchEnd, { passive: false })
    canvas.addEventListener('touchcancel', onTouchEnd, { passive: false })

    // Click food points
    const onClick = (e: MouseEvent) => {
      const wx = e.clientX + g.camX
      const wy = e.clientY + g.camY
      for (const fp of FOOD_POINTS) {
        const d = Math.hypot(fp.pos.x - wx, fp.pos.y - wy)
        if (d < 26) { setFoodPopup(fp); return }
      }
      setFoodPopup(null)
    }
    canvas.addEventListener('click', onClick)

    // ── GAME LOOP ──
    let lastTime = performance.now()
    let rafId: number

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const cw = canvas.width; const ch = canvas.height

      // Input
      let mx = 0, my = 0
      if (g.keys.has('arrowleft') || g.keys.has('a')) mx -= 1
      if (g.keys.has('arrowright') || g.keys.has('d')) mx += 1
      if (g.keys.has('arrowup') || g.keys.has('w')) my -= 1
      if (g.keys.has('arrowdown') || g.keys.has('s')) my += 1
      if (g.joystick.active) { mx = g.joystick.dx; my = g.joystick.dy }
      const mlen = Math.sqrt(mx * mx + my * my)
      if (mlen > 0) { mx /= mlen; my /= mlen }

      const spd = g.skateModeOn ? SKATE_SPEED : WALK_SPEED
      g.playerX = Math.max(16, Math.min(WORLD_W - 16, g.playerX + mx * spd * dt))
      g.playerY = Math.max(16, Math.min(WORLD_H - 16, g.playerY + my * spd * dt))

      // Facing
      if (mlen > 0) {
        if (Math.abs(mx) > Math.abs(my)) g.facing = mx > 0 ? 'right' : 'left'
        else g.facing = my > 0 ? 'down' : 'up'
      }

      // Animation
      if (mlen > 0) {
        g.animTimer += dt
        const asp = g.skateModeOn ? 0.1 : 0.18
        if (g.animTimer > asp) { g.animTimer = 0; g.animFrame = (g.animFrame + 1) % 4 }
      } else { g.animFrame = 0; g.animTimer = 0 }

      // Camera
      g.camX = Math.max(0, Math.min(WORLD_W - cw, g.playerX - cw / 2))
      g.camY = Math.max(0, Math.min(WORLD_H - ch, g.playerY - ch / 2))

      // Area detection
      const px = g.playerX; const py = g.playerY
      let areaId = 'chandrapur'; let areaName = 'Chandrapur City'
      for (const a of AREAS) {
        const b = a.bounds
        if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) { areaId = a.id; areaName = a.name }
      }
      if (areaId !== g.lastAreaId) {
        g.lastAreaId = areaId
        g.areaShowTimer = 3.5
        setUiArea(areaName); setShowArea(true)
      }
      if (g.areaShowTimer > 0) {
        g.areaShowTimer -= dt
        if (g.areaShowTimer <= 0) setShowArea(false)
      }

      // Forest overlay
      const inForest = AREAS.find(a => a.id === areaId)?.type === 'forest'
      g.forestOverlay = inForest ? Math.min(g.forestOverlay + dt * 1.8, 0.32) : Math.max(g.forestOverlay - dt * 1.8, 0)

      // ─── DRAW ───────────────────────────────────────────────────────────────
      ctx.clearRect(0, 0, cw, ch)
      const wx = (x: number) => x - g.camX
      const wy = (y: number) => y - g.camY

      // Ground base
      ctx.fillStyle = '#F0DDB0'
      ctx.fillRect(0, 0, cw, ch)

      // Forest base
      for (const a of AREAS) {
        if (a.type !== 'forest') continue
        const b = a.bounds
        ctx.fillStyle = '#3e6b3e'
        ctx.fillRect(wx(b.x), wy(b.y), b.w, b.h)
      }

      // Parks
      for (const p of PARKS) {
        ctx.fillStyle = '#7dc87d'
        ctx.fillRect(wx(p.x), wy(p.y), p.w, p.h)
      }

      // Water
      for (const w of WATER) {
        const grd = ctx.createLinearGradient(wx(w.x), wy(w.y), wx(w.x), wy(w.y + w.h))
        grd.addColorStop(0, '#5BA4D4'); grd.addColorStop(1, '#3D8EC4')
        ctx.fillStyle = grd
        ctx.fillRect(wx(w.x), wy(w.y), w.w, w.h)
        ctx.fillStyle = 'rgba(255,255,255,0.12)'
        for (let i = 0; i < w.h; i += 22) ctx.fillRect(wx(w.x), wy(w.y + i + (now / 800) % 22), w.w, 3)
      }

      // Roads
      for (const [rx, ry, rw, rh, major] of ROADS) {
        ctx.fillStyle = major ? '#A0A0A0' : '#C4C4C4'
        ctx.fillRect(wx(rx), wy(ry), rw, rh)
        if (major) {
          ctx.fillStyle = '#F5D000'
          if (rw > rh) { for (let x = rx; x < rx + rw; x += 80) ctx.fillRect(wx(x), wy(ry + rh / 2) - 2, 42, 4) }
          else { for (let y = ry; y < ry + rh; y += 80) ctx.fillRect(wx(rx + rw / 2) - 2, wy(y), 4, 42) }
        }
      }

      // Buildings
      for (const b of BUILDINGS) {
        const bx = wx(b.x); const by = wy(b.y)
        if (bx > cw + 20 || bx + b.w < -20 || by > ch + 20 || by + b.h < -20) continue
        ctx.fillStyle = 'rgba(0,0,0,0.14)'
        ctx.fillRect(bx + 4, by + 4, b.w, b.h)
        ctx.fillStyle = b.color
        ctx.fillRect(bx, by, b.w, b.h)
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1
        ctx.strokeRect(bx, by, b.w, b.h)
        if (b.label) {
          ctx.fillStyle = 'rgba(0,0,0,0.72)'
          ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText(b.label, bx + b.w / 2, by + b.h / 2)
        }
      }

      // Trees
      for (const tree of TREES) {
        const tx = wx(tree.x); const ty = wy(tree.y)
        if (tx < -60 || tx > cw + 60 || ty < -60 || ty > ch + 60) continue
        ctx.fillStyle = '#4a2e0a'
        ctx.fillRect(tx - 4, ty, 8, 14)
        ctx.fillStyle = tree.dark ? '#1a5218' : '#2d8a2d'
        ctx.beginPath(); ctx.arc(tx, ty, tree.r, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.08)'
        ctx.beginPath(); ctx.arc(tx - tree.r * 0.3, ty - tree.r * 0.3, tree.r * 0.38, 0, Math.PI * 2); ctx.fill()
      }

      // Industrial chimneys + smoke
      const chimneyPositions = [[4380, 2650], [4600, 2650], [4840, 2640], [5060, 2650]] as const
      for (const [cx2, cy] of chimneyPositions) {
        const scx = wx(cx2); const scy = wy(cy)
        if (scx < -20 || scx > cw + 20) continue
        ctx.fillStyle = '#4a4a4a'; ctx.fillRect(scx, scy, 22, 65)
        for (let s = 0; s < 4; s++) {
          const alpha = 0.38 - s * 0.08
          ctx.fillStyle = `rgba(190,190,190,${alpha})`
          ctx.beginPath()
          ctx.arc(scx + 11 + Math.sin(now / 900 + s * 0.8) * 10, scy - 20 - s * 28, 13 + s * 7, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Food points (pins)
      for (const fp of FOOD_POINTS) {
        const fx = wx(fp.pos.x); const fy = wy(fp.pos.y)
        if (fx < -40 || fx > cw + 40 || fy < -40 || fy > ch + 40) continue
        const pulse = 1 + 0.18 * Math.sin(now / 520 + fp.pos.x * 0.01)
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.22)'
        ctx.beginPath(); ctx.ellipse(fx, fy + 19, 11, 5, 0, 0, Math.PI * 2); ctx.fill()
        // Pin circle
        ctx.fillStyle = fp.color
        ctx.beginPath(); ctx.arc(fx, fy, 17 * pulse, 0, Math.PI * 2); ctx.fill()
        ctx.strokeStyle = 'white'; ctx.lineWidth = 2.5; ctx.stroke()
        // Emoji
        ctx.font = `${13 * pulse}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        ctx.fillText(fp.emoji, fx, fy)
        // Name label
        ctx.fillStyle = 'rgba(10,10,10,0.72)'
        const labelW = 120
        ctx.fillRect(fx - labelW / 2, fy + 21, labelW, 17)
        ctx.fillStyle = 'white'; ctx.font = '8.5px sans-serif'
        ctx.fillText(fp.name, fx, fy + 29)
      }

      // ── Wildlife birds in forest ──
      if (g.forestOverlay > 0.05) {
        const t = now / 1000
        for (const b of BIRDS) {
          const bx = ((Math.sin(t * 0.55 + b.offset) + 1) * 0.5) * cw
          const by2 = 40 + b.lane * 55 + Math.sin(t * 1.2 + b.offset) * 18
          const alpha = g.forestOverlay * 1.5
          ctx.strokeStyle = `rgba(30,15,0,${Math.min(alpha, 0.7)})`
          ctx.lineWidth = 1.8
          ctx.beginPath()
          ctx.moveTo(bx - 9, by2)
          ctx.quadraticCurveTo(bx - 4, by2 - 6, bx, by2)
          ctx.quadraticCurveTo(bx + 4, by2 - 6, bx + 9, by2)
          ctx.stroke()
        }
        // Tiger silhouette (rare, slow)
        const tTime = now / 4000
        const tigerX = ((Math.sin(tTime) + 1) * 0.5) * cw
        const tigerY = ch * 0.8
        ctx.fillStyle = `rgba(180,100,0,${g.forestOverlay * 0.6})`
        ctx.fillRect(tigerX - 18, tigerY - 8, 36, 14)
        ctx.beginPath(); ctx.arc(tigerX + 18, tigerY - 4, 8, 0, Math.PI * 2); ctx.fill()
        // Stripes
        ctx.fillStyle = `rgba(80,40,0,${g.forestOverlay * 0.5})`
        for (let s = 0; s < 4; s++) ctx.fillRect(tigerX - 12 + s * 8, tigerY - 8, 3, 14)
      }

      // ── Player ──
      drawPlayer(ctx, wx(g.playerX), wy(g.playerY), g.facing, g.animFrame, g.skateModeOn, now)

      // ── Forest green tint overlay ──
      if (g.forestOverlay > 0) {
        ctx.fillStyle = `rgba(0, 80, 0, ${g.forestOverlay})`
        ctx.fillRect(0, 0, cw, ch)
        const vg = ctx.createRadialGradient(cw / 2, ch / 2, cw * 0.1, cw / 2, ch / 2, Math.max(cw, ch) * 0.7)
        vg.addColorStop(0, 'rgba(0,0,0,0)')
        vg.addColorStop(1, `rgba(0,30,0,${g.forestOverlay * 0.7})`)
        ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch)
      }

      // ── Mini-map ──
      if (g.showMinimap) drawMinimap(ctx, cw, ch, g.playerX, g.playerY, g.camX, g.camY)

      // ── Touch joystick ──
      if (g.joystick.active) {
        const j = g.joystick
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(j.visBaseX, j.visBaseY, 62, 0, Math.PI * 2); ctx.fill()
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.stroke()
        ctx.fillStyle = 'rgba(255,255,255,0.58)'; ctx.beginPath(); ctx.arc(j.visStickX, j.visStickY, 30, 0, Math.PI * 2); ctx.fill()
      }

      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      canvas.removeEventListener('touchstart', onTouchStart)
      canvas.removeEventListener('touchmove', onTouchMove)
      canvas.removeEventListener('touchend', onTouchEnd)
      canvas.removeEventListener('touchcancel', onTouchEnd)
      canvas.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative', background: '#1a1a1a', userSelect: 'none' }}>
      <canvas ref={canvasRef} style={{ display: 'block', touchAction: 'none' }} />

      {/* Title badge */}
      <div style={{ position: 'absolute', top: 14, left: 14, background: 'rgba(0,0,0,0.7)', color: 'white', padding: '7px 15px', borderRadius: 12, fontSize: 14, fontWeight: 'bold', border: '1px solid rgba(255,165,0,0.5)', pointerEvents: 'none' }}>
        🏙️ Chandrapur Explorer <span style={{ color: '#FFD700' }}>· Nikhil</span>
      </div>

      {/* Area name display */}
      <div style={{
        position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)',
        background: 'rgba(0,0,0,0.72)', color: 'white', padding: '8px 22px',
        borderRadius: 22, fontSize: 15, fontWeight: 'bold', pointerEvents: 'none',
        border: '1px solid rgba(255,255,255,0.25)', boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
        opacity: showArea ? 1 : 0,
        transform: `translateX(-50%) translateY(${showArea ? 0 : -12}px)`,
      }}>
        📍 {uiArea}
      </div>

      {/* Top-right HUD */}
      <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
        <div style={{
          background: skateMode ? 'rgba(0,120,255,0.88)' : 'rgba(0,0,0,0.68)',
          color: 'white', padding: '6px 14px', borderRadius: 14, fontSize: 12, fontWeight: 'bold',
          border: '1px solid rgba(255,255,255,0.3)', pointerEvents: 'none',
        }}>
          {skateMode ? '⛸️ SKATE MODE' : '🚶 WALKING'}
        </div>
        <button
          onClick={() => { const g = gs.current; g.showMinimap = !g.showMinimap; setShowMinimap(g.showMinimap) }}
          style={{ background: 'rgba(0,0,0,0.68)', color: 'white', padding: '6px 14px', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 14, cursor: 'pointer', fontSize: 12, fontWeight: 'bold' }}
        >
          {showMinimap ? '🗺️ Hide Map' : '🗺️ Show Map'}
        </button>
      </div>

      {/* Skates toggle button */}
      <div style={{ position: 'absolute', bottom: 20, right: 16 }}>
        <button
          onClick={() => { const g = gs.current; g.skateModeOn = !g.skateModeOn; setSkateMode(g.skateModeOn) }}
          style={{
            background: skateMode ? '#0078FF' : 'rgba(0,0,0,0.78)',
            color: 'white', padding: '11px 20px', border: '2px solid rgba(255,255,255,0.5)',
            borderRadius: 22, cursor: 'pointer', fontSize: 14, fontWeight: 'bold',
            boxShadow: skateMode ? '0 0 16px rgba(0,120,255,0.7)' : '0 2px 8px rgba(0,0,0,0.5)',
            transition: 'all 0.2s',
          }}
        >
          ⛸️ {skateMode ? 'Skates ON' : 'Put on Skates'}
        </button>
      </div>

      {/* Controls hint */}
      <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.55)', color: 'rgba(255,255,255,0.75)', padding: '4px 14px', borderRadius: 10, fontSize: 11, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
        WASD / Arrow Keys · Space = Skates · M = Mini-map · Tap 🍽️ pins to discover food!
      </div>

      {/* Food popup */}
      {foodPopup && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.55)', zIndex: 50,
        }} onClick={() => setFoodPopup(null)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'linear-gradient(160deg, #1a1a2e 0%, #16213e 100%)',
            color: 'white', borderRadius: 20, padding: '28px 28px 22px',
            maxWidth: 340, width: '90%', textAlign: 'center',
            border: '2px solid rgba(255,165,0,0.55)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.7)',
          }}>
            <div style={{ fontSize: 52, marginBottom: 6 }}>{foodPopup.emoji}</div>
            <h3 style={{ margin: '0 0 4px', color: '#FFD700', fontSize: 18, lineHeight: 1.3 }}>{foodPopup.name}</h3>
            <div style={{ color: '#FF8C00', fontWeight: 'bold', marginBottom: 12, fontSize: 14 }}>🍽️ {foodPopup.foodName}</div>
            <p style={{ margin: '0 0 18px', fontSize: 13, lineHeight: 1.6, color: '#ccc' }}>{foodPopup.description}</p>
            <button
              onClick={() => setFoodPopup(null)}
              style={{ background: foodPopup.color, color: 'white', border: 'none', borderRadius: 12, padding: '9px 28px', cursor: 'pointer', fontWeight: 'bold', fontSize: 14 }}
            >
              Yum! Close ✕
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
