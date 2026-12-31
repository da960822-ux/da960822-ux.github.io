import React, { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, motionQuery } from './motion.js'
import { Arrow } from './shared.jsx'
import './archive.css'

function Name({ lang }) {
  return (
    <h1 id="ar-title" className="ar-name" lang={lang} tabIndex={-1}>
      {lang === 'en' ? (
        <>
          <span className="ar-en-line">Yeonseok</span>{' '}
          <span className="ar-en-line">Jeong</span>
        </>
      ) : (
        <>
          <span className="sr-only">정연석</span>
          <svg aria-hidden="true" viewBox="0 0 588 222" fill="currentColor" fillRule="evenodd">
            <path d="M8 6H129V38H151V3H196V122H151V75H122V44H97Q104 70 138 87L116 120Q82 109 69 88Q54 114 21 130L0 92Q38 72 40 44H8Z M107 124C170 124 199 137 199 171C199 206 166 222 107 222S16 207 16 173C16 139 49 124 107 124ZM108 159C82 159 69 163 69 172S82 184 108 184S148 181 148 171S134 159 108 159Z" />
            <path d="M267 1Q301 1 318 20H347V3H392V159H347V108H318Q299 128 267 128C225 128 203 103 203 65C203 27 225 1 267 1ZM267 40C243 40 243 87 267 87S291 40 267 40ZM329 57V71H347V57Z M219 135H265V174H394V217H219Z" />
            <path d="M439 3H486V16Q486 66 530 88L509 127Q475 114 463 89Q449 114 415 129L393 89Q439 65 439 16Z M510 34H540V5H587V126H540V74H510ZM413 134H587V218H538V174H413Z" />
          </svg>
        </>
      )}
    </h1>
  )
}

// Coordinates correspond to the original full-size console, with its top edge at y=482.
function Press() {
  return (
    <svg className="ar-press" aria-hidden="true" viewBox="0 482 1586 510">
      <defs>
        <pattern
          id="ink-dots"
          patternUnits="userSpaceOnUse"
          width="8"
          height="8"
          patternTransform="rotate(35)"
        >
          <circle cx="4" cy="4" r="2.8" fill="currentColor" />
        </pattern>
        <g id="ar-spool">
          <circle r="105" strokeWidth="6" fill="#ff9952" />
          <circle r="102" fill="url(#ink-dots)" stroke="none" />
          {[0, 120, 240].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M6-43L12-84Q47-84 69-50L36-24Q24-41 6-43Z" />
          ))}
          <circle r="28" fill="#ff9952" strokeWidth="7" />
          <circle r="12" />
        </g>
        <g id="ar-guide">
          <path d="M0 25L-27 120" strokeWidth="22" />
          <circle cx="-27" cy="120" r="15" fill="#ff9952" strokeWidth="6" />
        </g>
        <rect
          id="ar-window"
          width="112"
          height="112"
          rx="10"
          fill="none"
          stroke="#ff9350"
          strokeWidth="7"
        />
      </defs>
      <g stroke="currentColor" fill="currentColor" strokeWidth="5" strokeLinejoin="round">
        <rect x="54" y="492" width="1478" height="472" rx="55" fill="#ff9653" strokeWidth="11" />
        <rect x="59" y="498" width="1470" height="468" rx="50" fill="url(#ink-dots)" />
        <rect x="104" y="520" width="434" height="264" rx="24" />
        <path d="M189 748L308 722L402 748" stroke="#ff9952" strokeWidth="9" fill="none" />
        <circle cx="308" cy="722" r="19" fill="#ff9952" />
        <circle cx="308" cy="722" r="6" />
        <g transform="translate(214 624)"><use className="ar-spool" href="#ar-spool" /><use href="#ar-guide" /></g>
        <g transform="translate(432 624)"><use className="ar-spool" href="#ar-spool" /><use href="#ar-guide" /></g>
        <rect x="548" y="500" width="408" height="284" rx="26" strokeWidth="9" fill="#ff8f46" />
        <rect x="575" y="520" width="350" height="241" rx="56" strokeWidth="12" />
        <use href="#ar-window" x="615" y="587" />
        <use href="#ar-window" x="786" y="587" />
        <path
          d="M629 616H711M629 640H710M629 664H687M801 616H883M801 640H883M801 664H855M741 645H772L757 630M772 645L757 660"
          stroke="#ff9650"
          strokeWidth="12"
          fill="none"
        />
        <rect x="981" y="559" width="175" height="178" rx="25" />
        <rect x="992" y="570" width="152" height="120" rx="24" stroke="#ff9952" />
        <path d="M1010 711h27m19 0h27m19 0h27" stroke="#ff9952" strokeWidth="14" />
        <path d="M1016 639L1121 596L1088 684L1062 657L1098 616L1049 651Z" fill="#ff9952" />
        <rect x="1178" y="536" width="310" height="251" rx="22" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${1188 + i * 96} ${612 - i * 25})`} stroke="#ff9952">
            <rect x="12" y="-21" width="64" height="35" rx="7" strokeWidth="8" />
            <rect
              width="89"
              height={132 + i * 25}
              rx="12"
              fill={i === 1 ? 'currentColor' : '#ff9952'}
              strokeWidth="6"
            />
          </g>
        ))}
        <path d="M1206 706L1222 662L1255 644L1248 683ZM1224 688L1248 657" fill="none" strokeWidth="8" />
        <path
          d="M1399 642H1453V685H1399ZM1426 685L1412 704M1426 685L1440 704M1415 676V667M1427 676V659M1439 676V652"
          fill="none"
          strokeWidth="7"
        />
        <path
          d="M1311 677L1296 663L1311 649M1338 677L1353 663L1338 649M1331 644L1318 683"
          stroke="#ff9952"
          strokeWidth="8"
          fill="none"
        />
        <rect x="100" y="796" width="1385" height="90" rx="15" fill="#ff9952" />
        {[200, 510, 835, 1196].map((x) => (
          <g key={x} transform={`translate(${x} 807)`}>
            <rect width="92" height="64" rx="8" />
            <rect x="12" y="5" width="68" height="39" rx="7" fill="#ff9952" />
            <path d="M115 22H205M115 39H235" strokeWidth="8" />
          </g>
        ))}
        <rect x="610" y="895" width="440" height="43" rx="10" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={624 + i * 83} y="897" width="75" height="34" rx="8" fill="#ff9952" />
        ))}
        <path d="M150 917H542M1124 917H1400" strokeDasharray="10 14" strokeWidth="15" />
        {[82, 560, 941, 1505].map((x) => (
          <circle key={x} cx={x} cy="520" r="8" />
        ))}
        <path
          d="M56 579Q23 579 28 615V794Q28 818 56 818M1530 579Q1562 579 1557 615V794Q1557 818 1530 818"
          fill="none"
          strokeWidth="22"
        />
      </g>
    </svg>
  )
}

const covers = [
  {
    id: 'workshop',
    promise: { ko: '명확한 건 자동으로, 모호한 건 사람에게', en: 'Clear cases automated, exceptions handed to people' },
    ko: '업무 자동화',
    en: 'Workflow Automation',
    color: '#ff581e',
    box: [639, 407, 681, 389],
    path: 'M639 756L692 456Q698 405 733 408L1110 434Q1132 436 1144 420Q1152 411 1165 413L1272 422Q1305 424 1303 469Q1325 476 1317 510L1282 792Q1278 797 1262 795Z',
    patch: 'M724 429L1121 455L1147 448L1294 460L1299 473L1310 484L1277 797L645 756L706 549Z',
    swatch: [700, 545, 66, 108],
  },
  {
    id: 'airnote',
    promise: { ko: '청중을 보며 손짓으로 발표', en: 'Present with a gesture' },
    ko: 'AirNote',
    en: 'AirNote',
    color: '#302922',
    box: [758, 309, 631, 101],
    path: 'M758 409L770 334Q772 311 801 309L1101 328Q1119 328 1128 346Q1133 356 1149 355L1314 365Q1319 350 1336 357Q1347 360 1342 368L1364 370Q1390 371 1386 408L1351 650L1319 641L1320 501Q1324 475 1303 469Q1304 424 1272 422L1165 413Q1153 411 1144 420Q1133 436 1109 434Z',
    patch: 'M800 329L966 336L965 379L798 374Z',
    swatch: [975, 338, 58, 38],
  },
  {
    id: 'batmeori',
    promise: { ko: '사투리 한마디가 단계별 작업 영상으로', en: 'Dialect to video guides' },
    ko: '밭머리',
    en: 'Batmeori',
    color: '#e8c857',
    box: [812, 211, 618, 104],
    path: 'M812 310L830 232Q835 210 858 211L1010 221Q1029 222 1038 236Q1041 242 1067 242L1399 248Q1432 249 1428 282L1406 455L1387 427L1386 398Q1389 373 1364 370L1342 368Q1347 360 1336 357Q1319 350 1314 365L1149 355Q1133 356 1128 346Q1119 328 1101 328Z',
    patch: 'M850 231L1006 237L1001 294L843 293Z',
    swatch: [837, 294, 55, 14],
  },
  {
    id: 'facefit',
    promise: { ko: '면접 답변과 자세 복기', en: 'Interview replay' },
    ko: 'FaceFit',
    en: 'FaceFit',
    color: '#103939',
    box: [885, 120, 597, 96],
    path: 'M885 213L902 144Q905 119 935 121L1319 142Q1334 142 1346 129Q1355 121 1374 124L1457 128Q1484 129 1478 164L1449 363L1428 324L1429 278Q1430 249 1399 248L1067 242Q1041 242 1038 236Q1029 222 1010 221Z',
    swatch: [1144, 143, 57, 24],
  },
]

function Plates({ art }) {
  return (
    <svg className="ar-case" aria-hidden="true" viewBox="528 116 1016 860">
      <defs>
        <image id="ar-stock" href={art} width="1586" height="992" />
        <clipPath id="ar-shell">
          <path
            d="M531 747Q532 731 589 692Q588 640 608 608L674 533L685 495L694 449Q700 413 733 408Q740 374 766 359L772 331Q778 309 799 309L812 310L830 231Q837 208 861 211L885 212L902 144Q905 116 937 121L1320 141Q1332 143 1347 129Q1356 121 1374 124L1457 128Q1497 128 1492 187L1473 355Q1521 350 1522 398V489Q1540 491 1539 511L1537 652Q1536 678 1512 701L1331 927Q1300 955 1275 948Q1260 981 1192 966L1179 944L656 914Q618 932 576 914L567 895Q529 890 531 858ZM620 663L675 574L661 631ZM764 378L748 407L759 409Z"
            fillRule="evenodd"
            clipRule="evenodd"
          />
        </clipPath>
        {covers.map(({ id, swatch: [x, y, w, h] }) => (
          <pattern
            key={id}
            id={`paper-${id}`}
            width={w}
            height={h}
            patternUnits="userSpaceOnUse"
            viewBox={[x, y, w, h].join(' ')}
          >
            <use href="#ar-stock" />
          </pattern>
        ))}
      </defs>
      <use href="#ar-stock" clipPath="url(#ar-shell)" />
      {covers.map(({ id, path, color }) => (
        <g key={id}>
          <path d={path} fill={color} />
          <path d={path} fill={`url(#paper-${id})`} />
          <path d={path} fill="#170f06" opacity=".48" />
        </g>
      ))}
    </svg>
  )
}

function Folder({ cover, url, lang, onClick, preview, selected }) {
  const {
    id,
    box: [x, y, w, h],
    path,
    patch,
    color,
  } = cover
  return (
    <a
      id={url ? `cover-${id}` : undefined}
      className={`ar-cover ar-${id}`}
      href={url}
      onClick={onClick}
      data-selected={selected || undefined}
      onFocus={preview && (() => preview(id))}
      onPointerMove={preview && (event => {
        if (event.pointerType === 'mouse') preview(id, event)
      })}
      style={{
        '--x': (x - 528) / 10.16 + '%',
        '--y': (y - 116) / 8.6 + '%',
        '--w': w / 10.16 + '%',
        '--h': h / 8.6 + '%',
        '--stock': color,
      }}
    >
      {url && <svg className="ar-rest" aria-hidden="true" viewBox={cover.box.join(' ')}>
        <path className="ar-hit" d={path} fill="transparent" />
      </svg>}
      <div className="ar-face" aria-hidden="true">
        <svg viewBox={cover.box.join(' ')}>
          <defs>
            <clipPath id={`cut-${id}`}>
              <path d={path} />
            </clipPath>
          </defs>
          <g clipPath={`url(#cut-${id})`}>
            <path d={path} fill={color} />
            {id === 'facefit' ? <g transform="rotate(3 1195 187)">
              <rect x="875" y="90" width="640" height="300" fill="url(#paper-facefit)" opacity=".1" />
              <path transform="translate(1034 0) scale(.265 1)" stroke="#b8e8b0" strokeWidth="3.5" strokeLinecap="round"
                d="M1195 182v10m7-14v18m7-24v30m7-26v22m7-18v14m7-11v8m7-13v18m7-25v32m7-39v46m7-38v30m7-24v18m7-15v12m7-15v18m7-17v16m7-12v8m7-9v10m7-11v12m7-19v26m7-33v40m7-32v24m7-21v18m7-14v10m7-11v12m7-18v24m7-26v28m7-21v14m7-11v8m7-11v14m7-17v20m7-16v12m7-10v8" />
              <circle cx="1433" cy="187" r="11" fill="#ff7950" />
            </g> : <>
              <use href="#ar-stock" />
              <path d={patch} fill={color} />
              <path d={patch} fill={`url(#paper-${id})`} />
            </>}
          </g>
          <path className="ar-hit" d={path} fill="transparent" />
          <path className="ar-ring" d={path} fill="none" />
        </svg>
        <span className="ar-ink">{cover[lang]}</span>
        <span className="ar-promise">{cover.promise[lang]}</span>
        {id === 'workshop' && (
          <div className="ar-print">
            <Press />
          </div>
        )}
      </div>
      {id === 'workshop' && (
        <svg className="ar-button" aria-hidden="true" viewBox="1067 830 95 74">
          <clipPath id="ar-key">
            <rect x="1068" y="833" width="89" height="66" rx="9" transform="rotate(4 1068 833)" />
          </clipPath>
          <use href="#ar-stock" clipPath="url(#ar-key)" />
          <rect className="ar-hit" fill="transparent" width="95" height="74" x="1067" y="830" rx="8" />
          <rect className="ar-ring" fill="none" width="95" height="74" x="1067" y="830" rx="8" />
        </svg>
      )}
      <span className="ar-label">{cover[lang]}<span> {cover.promise[lang]}</span></span>
    </a>
  )
}

let introduced = false

export default function Archive({ lang, href, openWorkshop, watch }) {
  const archive = useRef(null)
  const [selected, select] = useState(null)
  const active = selected || 'workshop'
  const pending = useRef()
  function cancel() {
    clearTimeout(pending.current)
    pending.current = null
  }
  function preview(id, event) {
    const crossing = pending.current != null
    cancel()
    if (id === selected) return
    // A diagonal trip to the actions crosses other tabs. Wait for a pause
    // before selecting a tab along that path. Direct clicks keep their own href.
    const towardActions = event && event.movementX < 0 && -event.movementX >= Math.abs(event.movementY) * .6
    if (selected && (towardActions || (crossing && event && event.movementX <= 0))) {
      const tab = event.currentTarget
      pending.current = setTimeout(() => {
        pending.current = null
        if (tab.matches(':hover')) select(id)
      }, 260)
    } else {
      select(id)
    }
  }
  const ko = lang === 'ko'
  const current = covers.find(cover => cover.id === active)
  const review = active === 'workshop'
  useEffect(() => {
    // A fragment can focus a server-rendered tab before React has mounted.
    const focused = archive.current.querySelector('.ar-cover:focus')
    if (focused) select(focused.id.slice('cover-'.length))
    const media = matchMedia('(min-width: 960px)')
    const reset = () => { cancel(); select(null) }
    media.addEventListener('change', reset)
    return () => { cancel(); media.removeEventListener('change', reset) }
  }, [])
  useGSAP(() => {
    const stack = archive.current.querySelector('.ar-stack')
    const media = gsap.matchMedia()
    media.add(motionQuery + ' and (min-width: 960px) and (hover: hover) and (pointer: fine)', () => {
      const layers = [
        ...[...stack.querySelectorAll('.ar-cover')].map((cover, index) => [cover, 6 - index * 1.4]),
        [stack.querySelector('.ar-floor'), -5],
      ].map(([node, depth]) => ({
        depth,
        x: gsap.quickTo(node, 'x', { duration: .34, ease: 'power3.out' }),
        y: gsap.quickTo(node, 'y', { duration: .34, ease: 'power3.out' }),
      }))
      const move = (event) => {
        if (event.pointerType !== 'mouse') return
        const { left, top, width, height } = stack.getBoundingClientRect()
        const clamp = gsap.utils.clamp(-1, 1)
        const x = clamp((event.clientX - left) / width * 2 - 1)
        const y = clamp((event.clientY - top) / height * 2 - 1)
        layers.forEach((layer) => { layer.x(x * layer.depth); layer.y(y * layer.depth * .55) })
      }
      const reset = () => layers.forEach(({ x, y }) => { x(0); y(0) })
      const abort = new AbortController()
      const options = { passive: true, signal: abort.signal }
      stack.addEventListener('pointermove', move, options)
      stack.addEventListener('pointerleave', reset, options)
      return () => abort.abort()
    }, archive)
    return () => media.revert()
  }, { scope: archive })
  useGSAP(() => {
    if (introduced || location.hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return
    introduced = true
    if (!matchMedia(motionQuery).matches || window.scrollY > 0) return
    const root = archive.current
    const stack = root.querySelector('.ar-stack')
    const width = stack.clientWidth
    const sheets = [...root.querySelectorAll('.ar-face')].reverse()
    const stamp = root.querySelectorAll('.ar-name path, .ar-name .ar-en-line')
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
    // Register the name and file the covers back to front.
    timeline
      .from(stamp, {
        transformOrigin: '50% 100%', yPercent: 58, scaleY: 0.42, rotation: -9,
        duration: 0.58, stagger: 0.085, clearProps: 'transform,transformOrigin',
      }, 0)
      .from(root.querySelector('.ar-name'), {
        clipPath: 'inset(0 0 100% 0)', duration: .62, clearProps: 'clipPath',
      }, 0)
      .from(root.querySelectorAll('.ar-intro-reveal'), {
        clipPath: 'inset(0 0 100% 0)', y: 12, duration: .56, stagger: .09, clearProps: 'clipPath,transform',
      }, .12)
      .from(sheets, {
        x: i => (3 - i) * width * .012, y: i => -width * (.085 + .022 * i),
        rotation: i => 4 - i * 2.6, transformOrigin: '55% 95%',
        duration: .65, stagger: .12, ease: 'power3.inOut', clearProps: 'transform,transformOrigin',
      }, .04)
      .from(root.querySelector('.ar-print'), { clipPath: 'inset(0 100% 0 0)', duration: .52, clearProps: 'clipPath' }, .65)
      .from(root.querySelector('.ar-button'), { scale: .74, transformOrigin: 'center', duration: .31, clearProps: 'transform,transformOrigin' }, 1)
    const abort = new AbortController()
    const stop = () => { timeline.progress(1); abort.abort() }
    timeline.eventCallback('onComplete', () => abort.abort())
    for (const name of ['pointerdown', 'keydown', 'resize', 'scroll', 'pagehide', 'beforeprint']) {
      window.addEventListener(name, stop, { signal: abort.signal, passive: true })
    }
    matchMedia(reduce).addEventListener('change', stop, { signal: abort.signal })
    return () => abort.abort()
  }, { scope: archive })
  const art = href('art/archive.webp')
  const ready = useRef(null)
  const consoleUrl = href('art/console.webp')
  useEffect(() => {
    let active = true
    ready.current = null
    const preload = () => {
      if (matchMedia(reduce).matches || navigator.connection?.saveData) return
      const image = new Image()
      image.fetchPriority = 'low'
      image.src = consoleUrl
      image.decode().then(() => {
        if (active) ready.current = image
      }).catch(() => { /* The workshop can still open with a simple fade. */ })
    }
    if (document.readyState === 'complete') preload()
    else window.addEventListener('load', preload, { once: true })
    return () => {
      active = false
      window.removeEventListener('load', preload)
    }
  }, [consoleUrl])
  function start(event) {
    if (
      event.defaultPrevented ||
      event.button ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.metaKey
    )
      return
    const link = document.getElementById('cover-workshop')
    const { left, top, width, bottom } = link.parentElement.getBoundingClientRect()
    const full = !!ready.current && matchMedia(large).matches && top >= -140 && bottom <= innerHeight + 180
    const shift = link.querySelector('.ar-face').getBoundingClientRect().top - link.getBoundingClientRect().top
    openWorkshop(event, { left, top, width, full, lang, shift })
  }
  return (
    <section ref={archive} id="archive" className="wrap" aria-labelledby="ar-title"
      onPointerLeave={() => {
        if (!archive.current.querySelector('.ar-cover:focus, :focus-visible')) preview(null)
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) preview(null)
      }}>
      <div className="ar-bio">
        <Name lang={lang} />
        <a className="ar-employer" href="#career">
          {lang === 'ko' ? '신트릭스 · AI 서비스 & 자동화 개발자' : 'AI Services & Automation Developer at Syntrix'} <Arrow />
        </a>
        <p className="ar-craft">
          {ko ? 'AI가 틀릴 수 있는 순간까지 설계합니다.' : 'I design for the moments when AI gets it wrong.'}
        </p>
        <div className="ar-stories ar-intro-reveal">
          <div className="ar-story" data-story="workshop" data-active={active === 'workshop'}>
            <h2>{ko ? <>검수에 쓰던 시간을<br />개발에 돌려줬습니다.</> : <>Less time reviewing.<br />More time building.</>}</h2>
            <p>{ko ? '기준이 명확한 검수는 자동화했습니다. AI의 판단이 원문과 다르면 정정을 멈추고, 담당자에게 근거와 이유를 넘깁니다.' : 'I turned review criteria into code and routed uncertain cases to a person with the evidence and reason.'}</p>
          </div>
          <div className="ar-story" data-story="batmeori" data-active={active === 'batmeori'}>
            {lang === 'ko' ? <>
              <h2>농장주는 사투리로,<br />근로자는 영상으로.</h2>
              <p>“양파 스무 망 캐갖고…” 한 문장에서 AI가 수확부터 운반까지 네 작업을 구분하고, 근로자가 따라 할 영상을 순서대로 보여 주도록 설계했습니다.</p>
            </> : <>
              <h2>One instruction.<br />Four videos to follow.</h2>
              <p>I split a farmer’s spoken instructions into tasks and matched each to a reviewed video. Workers can follow every step from harvest to delivery.</p>
            </>}
          </div>
          <div className="ar-story" data-story="airnote" data-active={active === 'airnote'}>
            {lang === 'ko' ? <>
              <h2>노트북 앞에서,<br />청중 앞으로.</h2>
              <p>발표자는 청중과 눈을 맞춘 채 자료를 넘깁니다. PM으로 발표 흐름을 설계하고, 무심코 든 손과 장을 넘기는 손짓을 구별하는 엔진을 만들었습니다.</p>
            </> : <>
              <h2>Face the audience.<br />Leave the laptop.</h2>
              <p>Presenters can turn a page without breaking eye contact. As PM, I built the gesture engine to tell a deliberate command from a passing wave.</p>
            </>}
          </div>
          <div className="ar-story" data-story="facefit" data-active={active === 'facefit'}>
            {lang === 'ko' ? <>
              <h2>면접 답변과 자세를<br />함께 돌아봅니다.</h2>
              <p>어떤 말을 할 때 몸이 흔들렸을까요? 녹화한 답변에 팀의 자세 분석을 연결했습니다. 전송이 끊겨도 다시 녹화할 필요가 없습니다.</p>
            </> : <>
              <h2>Replay your interview.<br />Check your posture.</h2>
              <p>I paired interview answers with the team’s posture feedback and kept recordings safe through upload failures.</p>
            </>}
          </div>
        </div>
        <div className="ar-actions ar-intro-reveal">
          <a className="ar-cta" data-magnetic="" data-return={review ? undefined : 'cover-' + active} id="intro-workshop"
            href={review ? href('projects/review/', { from: 'intro' }) : href('projects/' + active + '/', { from: 'archive' })}
            onClick={review ? start : undefined}><span>
            {review ? (ko ? '검수 자동화 보기' : 'View project') : ko ? current.ko + ' 보기' : 'See ' + current.en}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.4"
              fill="none"
            >
              <path d="M3 3L21 21M21 7V21H7" />
            </svg>
          </span></a>
          <a className="ar-show" data-magnetic="" aria-haspopup={review ? undefined : 'dialog'}
            onClick={review ? undefined : event => watch(event, active, undefined, true)}
            href={review ? href('projects/review/', { from: 'intro' }, 'trial-review') : '#featured-' + active}><span>
            <svg aria-hidden="true" viewBox="0 0 30 30" fill="none">
              <circle cx="15" cy="15" r="14" stroke="currentColor" strokeWidth="1.7" />
              <path d="M12 9.5 21 15l-9 5.5z" fill="currentColor" />
            </svg>
            {review ? (ko ? '검수 체험' : 'Try a review') : (ko ? '시연 영상' : 'Watch demo')}
          </span></a>
        </div>
      </div>
      <div className="ar-stack" onPointerLeave={cancel}>
        <div className="ar-floor" />
        <Plates art={art} />
        {covers.map((cover) => (
          <Folder
            key={cover.id}
            preview={preview}
            selected={selected === cover.id}
            lang={lang}
            cover={cover}
            url={href(cover.id === 'workshop' ? 'projects/review/' : `projects/${cover.id}/`, {
              from: 'archive',
            })}
            onClick={cover.id === 'workshop' ? start : undefined}
          />
        ))}
      </div>
    </section>
  )
}

const reduce = '(prefers-reduced-motion: reduce)'
const large = '(min-width:960px) and (min-height:680px) and (pointer:fine)'
// The review page replays the folder transition on a fresh navigation.
export function ArchiveTransition({ href, from, onDone }) {
  const layer = useRef(null)

  useGSAP(
    () => {
      if (!from) return
      if (!matchMedia(motionQuery).matches) {
        onDone()
        return
      }
      const stage = document.getElementById('system-atlas')
      const target = stage?.getBoundingClientRect()
      const done = onDone
      if (!target?.width || target.top < 0) {
        done()
        return
      }
      const full = from.full && matchMedia(large).matches && target.top < innerHeight
      const timeline = gsap.timeline({ onComplete: done, defaults: { ease: 'power2.out' } })
      if (!full) {
        timeline.from(stage, { opacity: 0.55, duration: 0.24 })
      } else {
        const press = layer.current.querySelector('.ar-print')
        const frame = layer.current.querySelector('.ar-workshop .ar-face')
        const stock = layer.current.querySelectorAll('.ar-workshop .ar-ink, .ar-workshop .ar-promise, .ar-workshop .ar-face > svg')
        const rest = layer.current.querySelectorAll('.ar-case,.ar-button,.ar-cover:not(.ar-workshop)')
        const { left, top, width } = frame.getBoundingClientRect()
        const ratio = width / 681
        const lamp = layer.current.querySelector('.ar-lamp')
        // Reveal the system drawing from the printed folder illustration.
        const wipe = { duration: 0.21, ease: 'power1.inOut' }
        timeline
          .set(layer.current, { visibility: 'visible' })
          .set(stage, { clipPath: 'inset(0% 100% 0% 0%)' })
          .to(layer.current.querySelector('.ar-button'), { y: 2, duration: 0.1 }, 0)
          .fromTo(frame, { y: from.shift || 0 }, { y: -48, duration: 0.16 }, 0.1)
          .fromTo(press, { rotation: 4, skewX: -5 }, { rotation: 0, skewX: 0, duration: 0.16 }, 0.1)
          .to(rest, { opacity: 0, duration: 0.16 }, 0.1)
          .to(stock, { opacity: 0, duration: 0.12 }, 0.22)
          .to(
            press,
            {
              x: target.left - left - 51 * ratio,
              y: target.top - top - 130 * ratio + 48,
              scale: target.width / (594 * ratio),
              duration: 0.25,
              ease: 'power2.inOut',
            },
            0.26,
          )
          .to(stage, { clipPath: 'inset(0% 0% 0% 0%)', ...wipe }, 0.51)
          .fromTo(press, { clipPath: 'inset(0% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 100%)', ...wipe }, 0.51)
          .set(
            lamp,
            {
              left: target.left + target.width * 0.341,
              top: target.top + target.height * 0.618,
              width: target.width * 0.009,
              height: target.height * 0.028,
              opacity: 0.75,
            },
            0.66,
          )
          .to(lamp, { opacity: 0, duration: 0.1 }, 0.66)
      }
      const abort = new AbortController()
      const stop = () => {
        timeline.progress(1)
      }
      const options = { signal: abort.signal }
      for (const name of ['pagehide', 'popstate', 'pointerdown', 'resize', 'wheel', 'touchmove', 'beforeprint']) {
        window.addEventListener(name, stop, options)
      }
      window.addEventListener('keydown', stop, options)
      matchMedia(reduce).addEventListener('change', stop, options)
      return () => abort.abort()
    },
    { dependencies: [from], revertOnUpdate: true, scope: layer },
  )

  if (!from) return null
  return (
    <div className="ar-flight" ref={layer} aria-hidden="true" inert>
      {from.full && (
        <div className="ar-stack" style={{ left: from.left, top: from.top, width: from.width }}>
          <Plates art={href('art/archive.webp')} />
          {covers.map((cover) => (
            <Folder key={cover.id} lang={from.lang} cover={cover} />
          ))}
        </div>
      )}
      <div className="ar-lamp" />
    </div>
  )
}
