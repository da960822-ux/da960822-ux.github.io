import React from 'react'
import { stations } from './data/atlas.mjs'
import './system-atlas.css'

const connections = [
  ['schedule discover', 'M146 188 H185 L203 169 H209'],
  ['discover observe', 'M319 169 H359 L376 150 H383'],
  ['observe verify', 'M493 150 H531 L550 131 H557'],
  ['verify save', 'M667 131 H707 L724 112 H731'],
  ['monitor handoff', 'M489 291 H563', 'handoff'],
  ['handoff recover', 'M663 291 H737', 'handoff'],
  ['backup save', 'M92 376 V350 H31 V233 L48 215 H699 L710 204 V155 L736 129', 'record'],
  ['observe evidence', 'M398 168 L360 207 V249 L265 344 V377', 'record'],
  ['save evidence', 'M835 132 V177 L821 192 H361 V244 L265 340 V377', 'record'],
  ['evidence report', 'M315 405 H389', 'record'],
  ['evidence replay', 'M265 378 V357 H754 L787 378', 'record'],
]

function Slab({ x = 0, y = 0, size, rise, depth = .43, tone = '' }) {
  const far = size * depth
  return <g transform={`translate(${x} ${y})`} className={tone}>
    <path className="atlas-face-left" d={`M${-size} 0 0 ${far}v${rise}l${-size} ${-far}Z`} />
    <path className="atlas-face-right" d={`M${size} 0 0 ${far}v${rise}l${size} ${-far}Z`} />
    <path className="atlas-face-top" d={`M${-size} 0 0 ${-far} ${size} 0 0 ${far}Z`} />
  </g>
}

function StationArt({ id }) {
  const serial = id === 'save' || id === 'evidence'
  return <svg className="atlas-art" viewBox="0 0 132 100" aria-hidden="true">
    <g transform="translate(66 72)" strokeLinejoin="round">
      <path d="M-55 5 0-19 61 7 5 33Z" fill="#353619" opacity=".15" />
      <Slab y={1} size={52} rise={5} tone="atlas-plinth" />
      <Slab y={-4} size={48} rise={5} />
      <path className="atlas-hatching" d="m-39 2 10 4m-4-7 10 4m-4-7 10 4m30 2 9-4m-4 7 9-4m-4 7 9-4" />
      {id === 'schedule' && <>
        <Slab y={-22} size={30} rise={18} />
        <path className="atlas-riser" d="M-21-25v-25L2-62l25 10v27L3-14Z" />
        <path className="atlas-face-left" d="M-21-50 3-40v26l-24-11Z" />
        <path className="atlas-face-top" d="M-21-50 2-62l25 10-24 12Z" />
        <ellipse className="atlas-glass" cx="13" cy="-35" rx="10" ry="12" transform="rotate(20 13 -35)" />
        <path className="atlas-ink" d="M13-42v7l5 2" />
        <path className="atlas-glint" d="m-16-43 9 4m-9 1 9 4m-9 1 9 4" />
      </>}
      {id === 'discover' && <>
        <Slab x={-10} y={-23} size={30} rise={17} />
        <path className="atlas-riser" d="M-38-22v-26l26-12 25 11v27l-26 11Z" />
        <path className="atlas-glass" d="m-34-45 21-10 20 8-20 10Z" />
        <path className="atlas-glint" d="m-34-37 18 8m-18-2 18 8m9-6 16-7m-16 12 16-7" />
        <Slab x={21} y={-15} size={17} rise={8} />
        <path className="atlas-ink" d="M22-18v-32m-7 7 7-11 8 4M26-58l7 3v8" />
        <circle className="atlas-lamp" cx="22" cy="-54" r="3" />
      </>}
      {id === 'observe' && [[11,-18], [23,-13], [31,-7], [-29,-8], [-12,-1]].map(([x,y], i) =>
        <g key={x} transform={`translate(${x} ${y})`}>
          <Slab y={-31} size={12} rise={29} />
          <path className="atlas-glass" d="m-9-29 8 4v14l-8-4z" />
          <path className="atlas-glint" d="m2-26 7-3m-7 9 7-3m-7 9 7-3" />
          <circle className="atlas-lamp" cx="-5" cy={i % 2 ? -14 : -22} r="2" />
        </g>)}
      {id === 'verify' && <>
        <Slab y={-16} size={32} rise={12} />
        <path className="atlas-ink" d="M-29-21v-24M29-21v-24" />
        <Slab y={-56} size={34} rise={10} />
        <path className="atlas-glass" d="M-29-56 0-69l29 13-29 12Z" />
        <path className="atlas-ink" d="m-10-55 8 3 13-7" />
        <path className="atlas-glint" d="m9-39 16-7m-14 3 14-6" />
        <path className="atlas-lamp" d="M-24-21-10-15 2-20-11-26Z" />
      </>}
      {serial && [-13, -26, -39].map(y => <g key={y} transform={`translate(1 ${y})`}>
        <path className="atlas-face-right" d="M-26 0H26V11a26 10 0 0 1-52 0Z" />
        <path className="atlas-face-left" d="M-24 5q8 5 24 5v11q-16 0-24-6Z" />
        <ellipse className="atlas-face-top" rx="26" ry="10" />
        <ellipse className="atlas-hatching" rx="18" ry="6" />
        <path className="atlas-glint" d="m10 13 11-3" />
      </g>)}
      {id === 'monitor' && <>
        <Slab y={-15} size={30} rise={11} />
        <path className="atlas-riser" d="m-29-37 17-8 39 16v10l-17 8-39-16Z" />
        <path className="atlas-glass" d="m-24-37 12-5 33 13-11 5Z" />
        <path className="atlas-ink" d="M3-38v-16m-8 13a16 13 0 0 1 16-13m-21 14a22 18 0 0 1 22-18" />
        <circle className="atlas-lamp" cx="3" cy="-53" r="3" />
      </>}
      {id === 'handoff' && <>
        <Slab y={-17} size={29} rise={13} />
        <path className="atlas-riser" d="M-27-32 0-45l28 12v14L1-6l-28-12Z" />
        <path className="atlas-glass" d="m-23-32 23-10 23 10-22 10Z" />
        <path className="atlas-ink" d="m-9-32 7 3 10-6m-27 12 14 6m17 0 11-5" />
        <path className="atlas-ink" d="M-27-34v-10m55 11v-10" />
      </>}
      {id === 'recover' && <>
        <Slab y={-14} size={33} rise={10} />
        <path className="atlas-ink" d="M-20-21v-19l19-9m4 0 18 9v19" />
        <Slab x={-21} y={-34} size={11} rise={8} />
        <Slab x={21} y={-34} size={11} rise={8} />
        <Slab y={-52} size={13} rise={8} />
        <path className="atlas-lamp" d="m-5-52 5-2 5 2-5 2Zm-20 18 4-2 4 2-4 2Zm42 0 4-2 4 2-4 2Z" />
      </>}
      {id === 'backup' && <>
        <Slab y={-22} size={28} rise={17} />
        <Slab y={-34} size={28} rise={11} />
        <path className="atlas-glass" d="m-17-34 17-7 17 7-17 7Z" />
        <path className="atlas-ink" d="m-5-34 5 3 5-3m-5 2v-6" />
        <path className="atlas-glint" d="m8-14 12-5m-12 13 12-5" />
      </>}
      {(id === 'report' || id === 'replay') && <>
        <Slab y={-15} size={29} rise={10} />
        <path className="atlas-riser" d="M-20-36 4-47l22 9v18L2-9l-22-9Z" />
        <path className="atlas-glass" d="m-17-35 19 8v15l-19-8Z" />
        <path className="atlas-glint" d="m7-29 14-6m-14 12 14-6" />
        <path className="atlas-ink" d={id === 'report' ? 'm-13-30 11 5m-11 0 7 3m-7 1 11 5' : 'm-13-27 11 4-6 4Z'} />
      </>}
    </g>
  </svg>
}

export default function SystemAtlas({ lang, ready, onExplore, query, update }) {
  const active = query.station || 'handoff'
  const en = Number(lang === 'en')
  const [, , , title, role, description, anchor, scenario] = stations.find(([id]) => id === active)
  const direction = en ? ['Review flow', 'Human handoff', 'Records & retesting'] : ['정기 검수 흐름', '담당자 인계', '기록과 재검증']

  return <section className="system-atlas" aria-labelledby="atlas-title">
    <div className="atlas-bar">
      <h2 id="atlas-title">{en ? 'Review and handoff' : '자동 검수와 담당자 인계'}</h2>
      <ul className="atlas-legend">
        {direction.map((name, index) => <li key={name} data-line={index}>{name}</li>)}
      </ul>
    </div>
    <div className="atlas-layout">
      <div className="atlas-board">
        <svg viewBox="0 0 880 460" preserveAspectRatio="none" className="atlas-routes" aria-hidden="true">
          <defs>
            <pattern id="atlas-grid" width="48" height="24" patternUnits="userSpaceOnUse">
              <path d="M0 12 24 0l24 12-24 12Z" fill="none" stroke="#b5b79d" strokeOpacity=".39" strokeWidth=".6" />
            </pattern>
            <marker id="atlas-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0 0 6 3 0 6Z" fill="#67734d" />
            </marker>
          </defs>
          <path d="M20 158 771 29l88 52-15 43L94 249 20 206Z" fill="#dbdec8" fillOpacity=".74" stroke="#b8bd9f" />
          <path d="M20 158 771 29l88 52-15 43L94 249 20 206Z" fill="url(#atlas-grid)" />
          <path d="M20 206 94 249 844 124v5L94 255 20 212Z" fill="#c4c7ad" />
          <path d="M340 259 782 234l68 37v40l-440 25-70-38Z" fill="#ebdccc" fillOpacity=".9" stroke="#cfbca6" />
          <path d="M340 259 782 234l68 37v40l-440 25-70-38Z" fill="url(#atlas-grid)" opacity=".7" />
          <path d="M22 396 766 363l82 32-19 29-738 17-69-23Z" fill="#e4e6d5" stroke="#c7cbb5" />
          <path d="M22 396 766 363l82 32-19 29-738 17-69-23Z" fill="url(#atlas-grid)" />
          <g key={active}>
            {connections.map(([stationsOnRoute, d, type]) => <g key={stationsOnRoute} data-route={type || 'main'}>
              <path className="atlas-route" d={d} markerEnd="url(#atlas-arrow)" />
              {stationsOnRoute.split(' ').includes(active) &&
                <path className="atlas-pulse" d={d} pathLength="100" />}
            </g>)}
          </g>
        </svg>
        <div className="atlas-board-label atlas-board-label--main" aria-hidden="true">{en ? 'Scheduled review' : '정기 검수'}</div>
        <div className="atlas-board-label atlas-board-label--side" aria-hidden="true">{en ? 'Review and improve' : '사람의 판단과 개선'}</div>
        <div className="atlas-board-label atlas-board-label--records" aria-hidden="true">{en ? 'Evidence and records' : '근거와 운영 기록'}</div>
        <fieldset className="atlas-stations" disabled={!ready}>
          <legend>{en ? 'Choose a stage to see its role' : '단계를 선택해 담당 역할 보기'}</legend>
          {stations.map(([id, x, y, label], index) => <label key={id} className="atlas-station"
            data-selected={active === id} data-area={index < 5 ? 'main' : index < 8 ? 'side' : 'records'}
            style={{ '--atlas-x': `${x / 8.8}%`, '--atlas-y': `${y / 4.6}%` }}>
            <input type="radio" name="atlas-station" value={id} checked={id === active}
              onChange={() => update({ station: id }, 'system-atlas')} aria-controls="atlas-detail" />
            <StationArt id={id} />
            <span className="atlas-tag">{index < 5 && <small>{index + 1}</small>}{label[en]}</span>
          </label>)}
        </fieldset>
      </div>
      <aside id="atlas-detail" className="atlas-detail">
        <div role="status" aria-atomic="true">
          <div key={active} className="atlas-copy">
            <h3>{title[en]}</h3>
            <dl>
              <div><dt>{en ? 'Role' : '역할'}</dt><dd>{role[en]}</dd></div>
              <div><dt>{en ? 'What it does' : '처리 방식'}</dt><dd>{description[en]}</dd></div>
            </dl>
          </div>
        </div>
        <div className="atlas-actions">
          {['observe', 'save'].includes(active) && <a href="#parallel-run">{en ? 'Play five products' : '상품 5건 처리 순서 보기'} ↓</a>}
          {scenario && ready && onExplore && <button type="button" onClick={() => onExplore(...scenario)}>
            {({
              discover: ['일괄 보류 사례', 'Pause a batch'], verify: ['같은 옵션 확인', 'Check a matching variant'],
              monitor: ['표시 위치가 바뀐 사례', 'Inspect a moved field'], handoff: ['인계 기록 확인', 'Inspect the handoff'],
              recover: ['수정안 전후 비교', 'Compare fixes'], report: ['중복 보고 방지', 'Check for duplicates'],
              replay: ['위치 변경 재검증', 'Retest moved field'],
            })[active][en]}
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 2v11m-5-5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>}
          {(!ready || (!scenario && !['observe', 'save'].includes(active))) && <a href={'#' + anchor}>{en ? 'See the reasoning' : '설계 근거 보기'}
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 13 13 3m-7 0h7v7" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          </a>}
        </div>
      </aside>
    </div>
  </section>
}
