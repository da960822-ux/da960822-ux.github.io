// Seconds on the same GSAP playhead as the moving hardware.
export const impact = .28
export const boot = .54
export const combineImpacts = [.42, .62, .82]
export const combineBoot = 1.28
export const burstDuration = combine => combine ? 2.35 : 1.5
export const transmission = .38

// Artwork coordinates in the visible 1586 × 510 crop, starting at source row 482.
const W = 1586, H = 510
const gold = '#ff9424', mint = '#33ffac', ice = '#22cdff'
const white = '#fffde9'
const dockColors = [gold, mint, ice]
const junction = [969, 301]
const trunk = [junction, [903, 235], [903, 189], [877, 163], [752, 163]]
const branch = x => [[x, 245], [x, 280], [x - 21, 301]]
const merge = combineImpacts[2]
const branchTime = .18
const tau = 2 * Math.PI
const rand = (a, b) => a + Math.random() * (b - a)
const clamp = x => Math.max(0, Math.min(1, x))
const mix = (a, b, t) => a + (b - a) * t

// Cache the falloff once per color. Per-particle shadowBlur is expensive at high DPR.
function makeGlow(color) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 128
  const brush = sprite.getContext('2d')
  const light = brush.createRadialGradient(64, 64, 0, 64, 64, 64)
  light.addColorStop(0, color)
  light.addColorStop(.15, color + 'b8')
  light.addColorStop(.45, color + '42')
  light.addColorStop(1, color + '00')
  brush.fillStyle = light
  brush.fillRect(0, 0, 128, 128)
  return sprite
}

export function createWorkshopVfx(canvas, panel, burstTime) {
  const ctx = canvas.getContext('2d')
  const sprites = new Map([gold, mint, ice, white].map(color => [color, makeGlow(color)]))
  const sparks = [], shards = [], packets = []
  let frame = 0, ambientTime = 0, last = 0
  let clear = [-50, -32, W + 100, H + 54]
  const full = clear
  const idle = {
    retry: [125, 70, 400, 170], structure: [580, 50, 345, 225],
    telegram: [950, 50, 240, 210], skills: [1150, 150, 365, 140],
  }
  const dockIds = ['approval', 'replay', 'live-eval']
  const docks = []
  let muted, hold, recheck, dock, toast, circuit, branches, combine
  const motes = Array.from({ length: 16 }, () => ({
    phase: Math.random(), x: rand(-1, 1), speed: rand(.4, .85), size: rand(.9, 2.3),
  }))

  function measure() {
    if (!panel.offsetWidth) return
    const scale = W / panel.offsetWidth
    const card = panel.querySelector('.ws-tg-toast')
    if (card) toast = [(card.offsetLeft + card.offsetWidth * .22) * scale,
      (card.offsetTop + card.offsetHeight) * scale]
    const selected = panel.querySelector('.ws-socket[aria-pressed="true"]')
    if (selected) dock = (selected.offsetLeft + selected.offsetWidth / 2) * scale
    if (!combine) return
    for (const [i, id] of dockIds.entries()) {
      const socket = panel.querySelector(`.ws-socket[data-slot="${id}"]`)
      docks[i] = (socket.offsetLeft + socket.offsetWidth / 2) * scale
    }
  }

  function resize() {
    if (!panel.offsetWidth) return
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    const sx = canvas.width / (W * 1.06), sy = canvas.height / (H * 1.1)
    ctx.setTransform(sx, 0, 0, sy, W * .03 * sx, H * .06 * sy)
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineJoin = ctx.lineCap = 'round'
    measure()
  }

  function glow(x, y, color, radius, alpha, ry = radius) {
    ctx.globalAlpha = clamp(alpha)
    ctx.drawImage(sprites.get(color), x - radius, y - ry, radius * 2, ry * 2)
  }

  function flare(x, y, color, size, alpha) {
    glow(x, y, color, size, alpha * .9)
    glow(x, y, color, size * 1.85, alpha, size * .075)
    glow(x, y, white, size * .47, alpha, size * .18)
    glow(x, y, white, size * .045, alpha * .8, size * .67)
  }

  function stroke(color, width, alpha) {
    ctx.globalAlpha = clamp(alpha)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }

  function neon(color, width, alpha) {
    stroke(color, width * 7, alpha * .09)
    stroke(color, width * 3, alpha * .32)
    stroke(color, width * 1.7, alpha * .85)
    stroke(white, width * .72, alpha)
  }

  function ring(x, y, color, progress, reach, dashed = false) {
    if (progress < 0 || progress >= 1) return
    const radius = 12 + reach * (1 - (1 - progress) ** 2)
    const alpha = (1 - progress) ** 1.3
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, tau)
    if (dashed) ctx.setLineDash([14, 9, 3, 9])
    neon(color, 2.8, alpha)
    ctx.setLineDash([])
    ctx.beginPath()
    ctx.arc(x, y, radius - 7, progress * 5, progress * 5 + 1.9)
    stroke(color, 2, alpha)
  }

  function spray(x, y, count, color, start, spread, speed, direction = -Math.PI / 2) {
    for (let i = 0; i < count; i++) {
      const angle = direction + rand(-1.86, 1.86)
      const v = speed * rand(.35, 1.1)
      sparks.push({
        x, y, color, start: start + rand(0, spread), size: rand(1.25, 3.3),
        vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
        life: rand(.38, .91), drag: rand(1.55, 3.3),
      })
    }
  }

  function drawSparks(t) {
    for (const p of sparks) {
      const age = t - p.start
      if (age < 0 || age >= p.life) continue
      // Closed-form linear drag and gravity keep the same trajectory after dropped frames.
      const decay = Math.exp(-p.drag * age)
      const distance = (1 - decay) / p.drag
      const fall = 830 / p.drag
      const x = p.x + p.vx * distance
      const y = p.y + (p.vy - fall) * distance + fall * age
      const tail = Math.min(.047, age)
      const alpha = 1 - (age / p.life) ** 2
      ctx.beginPath()
      ctx.moveTo(x - p.vx * decay * tail, y - ((p.vy - fall) * decay + fall) * tail)
      ctx.lineTo(x, y)
      stroke(p.color, p.size * 2, alpha * .68)
      stroke(white, p.size * .8, alpha)
      glow(x, y, p.color, p.size * 5.8, alpha * .85)
    }
  }

  function rewind(t) {
    const energy = clamp(1 - t / 1.12)
    for (const x of [214, 433]) {
      flare(x, 204, gold, 82, energy * (.85 + .15 * Math.sin(t * 77)))
      ring(x, 204, gold, t / .55, 100)
    }
    for (let strand = 0; strand < 3; strand++) {
      ctx.beginPath()
      for (let i = 0; i <= 80; i++) {
        const u = i / 80
        const whip = Math.sin(u * 15 + t * 52 + strand * .55) + .34 * Math.sin(u * 35 - t * 37)
        ctx.lineTo(214 + 219 * u, 204 + Math.sin(u * Math.PI) * whip * 42 * energy ** 2)
      }
      neon(gold, strand ? 1.2 : 3.6, strand ? energy * .52 : energy)
    }
    const text = '↺ REWIND -9.5x'
    const y = 55 - 21 * (1 - energy)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = clamp(energy * 3)
    ctx.textAlign = 'center'
    ctx.font = 'bold 24px monospace'
    ctx.strokeStyle = '#412213'
    ctx.lineWidth = 6
    ctx.strokeText(text, 323, y)
    ctx.fillStyle = '#fff4b6'
    ctx.fillText(text, 323, y)
    ctx.globalCompositeOperation = 'lighter'
  }

  function scan(t) {
    const color = hold ? gold : mint
    const y = 66 + 199 * clamp(t / .74)
    const power = clamp((.87 - t) * 7)
    if (power) {
      const fan = ctx.createLinearGradient(752, 27, 752, y)
      fan.addColorStop(0, color + 'a6')
      fan.addColorStop(.38, color + '16')
      fan.addColorStop(.92, color + '57')
      fan.addColorStop(1, color + 'ef')
      ctx.globalAlpha = power
      ctx.fillStyle = fan
      ctx.beginPath()
      ctx.moveTo(752, 27)
      ctx.lineTo(587, y)
      ctx.lineTo(920, y)
      ctx.fill()
      ctx.beginPath()
      for (let x = 587; x <= 920; x += 9) {
        ctx.moveTo(752, 27)
        ctx.lineTo(x, y)
      }
      stroke(color, 1.4, power * .18)
      ctx.beginPath()
      for (let row = y - 6; row > 66; row -= 6) {
        ctx.moveTo(590, row)
        ctx.lineTo(916, row)
      }
      stroke(color, 1, power * .24)
      ctx.beginPath()
      ctx.moveTo(587, y)
      ctx.lineTo(920, y)
      neon(color, 4, power)
      flare(752, 27, color, 54, power)
      flare(752, y, color, 122, power)
    }
    ring(752, 163, color, (t - .18) / 1.2, 272, hold)
    for (const p of shards) {
      const age = t - p.start
      if (age < 0 || age > .79) continue
      const lock = clamp((age - .32) / .34)
      const offset = (1 - Math.exp(-age * 8)) * (hold ? 1 : 1 - lock ** 3)
      const x = p.x + p.dx * offset + (hold ? 0 : lock * 24)
      const sy = p.y + p.dy * offset + (hold ? age * age * 130 : lock * 11)
      const alpha = clamp((.79 - age) * 5) * (hold && Math.sin(age * 61 + p.x) < 0 ? .21 : 1)
      const tint = hold || lock > 0 ? gold : mint
      if (hold || lock > 0) {
        ctx.beginPath()
        ctx.moveTo(x, sy)
        ctx.lineTo(hold ? x - p.dx * .12 : p.x, hold ? sy - p.dy * .12 : p.y)
        if (hold) ctx.setLineDash([4, 4])
        stroke(gold, 1.6, alpha * .6)
        if (hold) ctx.setLineDash([])
      }
      glow(x, sy, tint, 19, alpha * .73)
      ctx.globalAlpha = alpha
      ctx.fillStyle = tint
      ctx.fillRect(x, sy, p.width, 5)
      ctx.fillStyle = white
      ctx.fillRect(x, sy, 3, 3)
    }
  }

  function radio(t) {
    const x = 1069, y = 152
    for (let i = 0; i < 3; i++) ring(x, y, ice, (t - i * .16) / 1.15, 214)
    flare(x, y, ice, 90, clamp(1 - t * 1.6))
    if (muted) {
      const power = clamp((1.14 - t) * 2)
      ctx.beginPath()
      ctx.arc(x, y, 86, -1.32, .18)
      neon(gold, 5, power)
      ctx.beginPath()
      ctx.arc(x, y, 96, -1.32, .18)
      ctx.setLineDash([9, 5])
      stroke(gold, 3, power)
      ctx.setLineDash([])
    }
    for (const p of packets) {
      const duration = muted ? .18 : transmission
      const u = (t - p.start) / duration
      if (u < 0 || u > 1.42) continue
      const endX = muted ? x + Math.cos(p.angle) * 86 : toast[0] + p.spread
      const endY = muted ? y + Math.sin(p.angle) * 86 : toast[1]
      if (u >= 1) {
        flare(endX, endY, muted ? gold : mint, 44, (1.42 - u) * 2.3)
        continue
      }
      // Sample the same quadratic Bézier for the trail and the incandescent head.
      const cx = muted ? x + 23 : x + p.bend
      const cy = muted ? y - 18 : y + p.lift
      let px, py
      ctx.beginPath()
      for (let i = 10; i >= 0; i--) {
        const a = Math.max(0, u - i * .044)
        px = mix(mix(x, cx, a), mix(cx, endX, a), a)
        py = mix(mix(y, cy, a), mix(cy, endY, a), a)
        ctx.lineTo(px, py)
      }
      neon(ice, 2.1, .8)
      glow(px, py, ice, 21, 1)
      glow(px, py, white, 8, 1)
    }
  }

  function trace(points, progress, tail = 0) {
    const head = Math.floor(clamp(progress) * (points.length - 1))
    const first = Math.floor(clamp(tail) * (points.length - 1))
    ctx.beginPath()
    for (let i = first; i <= head; i++) ctx.lineTo(...points[i])
    return points[head]
  }

  function ignite(t) {
    const age = t - (combine ? combineBoot : boot)
    if (age < 0) return
    ring(752, 163, mint, age / .86, 206)
    if (combine) ring(752, 163, gold, (t - 1.38) / .97, 307)
    const flash = clamp(1 - age / (combine ? .2 : .14))
    glow(752, 163, mint, 287, flash, 177)
    glow(752, 163, white, 220, flash, 127)
    flare(752, 163, mint, combine ? 194 : 144, clamp(1 - age * 3.7))
  }

  function mount(t) {
    if (t < impact) return
    ring(dock, 259, gold, (t - impact) / .82, 187)
    flare(dock, 259, gold, 125, clamp(1 - (t - impact) * 3))
    const progress = (t - impact) / (boot - impact)
    const power = clamp((1.17 - t) * 2)
    if (power) {
      trace(circuit, progress)
      neon(mint, 4, power * .78)
      const head = trace(circuit, progress, progress - .34)
      neon(gold, 6, power)
      flare(...head, mint, 84, power)
    }
    ignite(t)
  }

  function assemble(t) {
    const power = clamp((2.25 - t) / (2.25 - combineBoot))
    for (const [i, path] of branches.entries()) {
      const age = t - combineImpacts[i]
      if (age < 0) continue
      const x = path[0][0], color = dockColors[i]
      ring(x, 259, color, age / .65, 142 + 18 * i)
      flare(x, 259, color, 110 + 12 * i, clamp(1 - age / .28))
      const progress = age / branchTime
      const head = trace(path, progress)
      neon(color, 3.8, power * .54)
      if (progress < 1.35) {
        trace(path, progress, progress - .35)
        neon(gold, 5, clamp((1.35 - progress) * 3))
        flare(...head, color, 64, clamp((1.35 - progress) * 3))
      }
    }
    if (t < merge) return
    const progress = (t - merge) / (combineBoot - merge)
    flare(...junction, mint, 146, power * (.35 + .65 * clamp(1 - progress * 2)))
    const head = trace(circuit, progress)
    stroke(mint, 56, power * .12)
    stroke(mint, 28, power * .33)
    stroke(mint, 15, power * .78)
    neon(gold, 8, power)
    if (t < combineBoot) {
      trace(circuit, progress, progress - .28)
      neon(white, 9, 1)
      flare(...head, mint, 111, 1)
    }
    ignite(t)
  }

  function traceCircuit(points) {
    // Equidistant samples give the bolt a constant speed through the chamfered turns.
    const path = []
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], [nx, ny] = points[i]
      const steps = Math.ceil(Math.hypot(nx - x, ny - y) / 3)
      for (let j = 0; j < steps; j++) path.push([mix(x, nx, j / steps), mix(y, ny, j / steps)])
    }
    path.push(points[points.length - 1])
    return path
  }

  function trigger(active, choice, dispatched, combineSkills = false) {
    sparks.length = shards.length = packets.length = 0
    muted = !dispatched
    recheck = active === 'retry' && choice === 'recheck'
    combine = active === 'skills' && combineSkills
    hold = choice === 'unreadable'
    measure()
    if (active === 'retry') {
      for (const x of [214, 433]) {
        spray(x, 204, 32, gold, 0, .12, 802)
        spray(x, 204, 22, gold, .12, .4, 540)
      }
    } else if (active === 'structure') {
      for (let i = 0; i < 60; i++) {
        const x = rand(593, 915), y = rand(71, 256)
        shards.push({ x, y, start: (y - 66) / 199 * .74, width: rand(5, 18),
          dx: Math.sign(x - 752) * rand(90, 252), dy: rand(-129, 152) })
      }
    } else if (active === 'telegram') {
      for (let i = 0; i < 14; i++) {
        const angle = rand(-1.22, .04), spread = rand(-22, 48)
        const start = i * (muted ? .022 : .032)
        packets.push({ start, angle, spread, bend: rand(32, 186), lift: rand(-129, 102) })
        if (muted) {
          spray(1069 + Math.cos(angle) * 86, 152 + Math.sin(angle) * 86,
            5, gold, start + .18, .025, 397, angle + Math.PI)
        } else {
          spray(toast[0] + spread, toast[1], 4, i % 2 ? mint : ice, start + transmission, .025, 354, 1.48)
        }
      }
    } else {
      if (combine) {
        branches = docks.map((x, i) => {
          const hit = combineImpacts[i]
          spray(x, 259, 28, dockColors[i], hit, .065, 720)
          spray(x, 259, 12, i ? gold : white, hit, .085, 585)
          return traceCircuit([...branch(x), junction])
        })
        spray(...junction, 22, mint, merge, .12, 437)
        circuit = traceCircuit(trunk)
      } else {
        spray(dock, 259, 46, gold, impact, .086, 750)
        circuit = traceCircuit([...branch(dock), ...trunk])
      }
      const start = combine ? merge : impact
      const end = combine ? combineBoot : boot
      const step = combine ? 2 : 5
      for (let i = 0; i < circuit.length; i += step) {
        const at = mix(start, end, i / (circuit.length - 1))
        spray(...circuit[i], combine ? 2 : 1, (i / step) % 2 ? mint : gold, at, 0, combine ? 326 : 185)
      }
    }
  }

  function ambient(active) {
    if (active === 'skills' && dock == null) return
    const color = active === 'retry' ? gold : active === 'telegram' ? ice : mint
    for (const [i, p] of motes.entries()) {
      const u = (ambientTime * p.speed + p.phase) % 1
      const a = Math.sin(u * Math.PI) * .72
      let x, y
      if (active === 'retry') {
        x = (i % 2 ? 214 : 433) + p.x * 46 + 12 * Math.sin(6 * u + i)
        y = 210 - u * 117
      } else if (active === 'telegram') {
        x = 1069 + (54 + u * 36) * Math.cos(i * 2.4 + u)
        y = 152 + (42 + u * 36) * Math.sin(i * 2.4 + u)
      } else if (active === 'structure') {
        x = 752 + p.x * 144
        y = 77 + 177 * u
      } else {
        x = dock + p.x * 50
        y = 264 - u * 82
      }
      glow(x, y, color, 6 * p.size, a * .52)
      ctx.globalAlpha = a
      ctx.fillStyle = white
      ctx.fillRect(x, y, p.size, p.size * 1.45)
    }
  }

  function draw(now) {
    if (last) ambientTime += Math.min(.05, (now - last) / 1000)
    last = now
    ctx.clearRect(...clear)
    const active = panel.dataset.module
    const t = burstTime()
    clear = idle[active]
    ambient(active)
    if (t != null && t < burstDuration(combine)) {
      clear = full
      // Center of the illuminated lens at (882, 836) in console.webp.
      flare(882, 354, gold, 104, clamp(1 - t / .39))
      if (recheck) rewind(t)
      else if (active === 'structure') scan(t)
      else if (active === 'telegram') radio(t)
      else if (active === 'skills') {
        if (combine) assemble(t)
        else mount(t)
      }
      drawSparks(t)
    }
    frame = requestAnimationFrame(draw)
  }

  function visible(show) {
    cancelAnimationFrame(frame)
    last = 0
    frame = show ? requestAnimationFrame(draw) : 0
  }

  const observer = new ResizeObserver(resize)
  observer.observe(panel)
  resize()
  return {
    trigger, visible, measure,
    destroy() {
      visible(false)
      observer.disconnect()
      ctx.clearRect(...full)
    },
  }
}
