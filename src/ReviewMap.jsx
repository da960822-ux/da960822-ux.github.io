import React from 'react'
import { Arrow, number } from './shared.jsx'
import './review-map.css'

const stages = [
  ['batch', '배치 확인', 'Intake', '수집부터 잘못됐다면', 'When collection fails',
    '상세 정보가 통째로 비어 있거나 접속 실패가 몰린 배치는 격리합니다. 개별 상품의 판정도 멈춥니다.',
    'I set aside batches with missing detail or concentrated access failures before judging individual products.'],
  ['parallel', '병렬 조회', 'Parallel', '상품마다 근거를 따로', 'Independent evidence',
    '서로 다른 상품의 원문은 동시에 확인합니다. 같은 상품을 두 번 조회하지 않도록 작업을 나눴습니다.',
    'Different products can be checked at the same time. I keep two workers from looking up the same product at once.'],
  ['check', '판정 검증', 'Verify', '근거가 모호하다면', 'When evidence is unclear',
    '모델이 인용한 문장이 같은 상품과 옵션의 원문에 있는지 대조합니다. 확인할 수 없으면 기존 값을 남깁니다.',
    'I match the quoted evidence to the same product and variant. If the source cannot support the verdict, I keep the original value.'],
  ['write', '건별 저장', 'Write', '응답이 끊겼다면', 'A lost response',
    '검증을 마친 건만 한 줄로 모아 저장합니다. 응답이 끊기면 다시 쓰기 전에 값과 이번 요청의 변경 이력을 함께 확인합니다.',
    'One writer handles verified results. If the response is lost, I check both the value and the change record for this request before any retry.'],
]

// The same projection keeps all four devices on one plane.
function Slab({ y, w, h, top, left, right }) {
  return <g transform={`translate(0 ${y}) scale(${w / 80})`}>
    <path fill={left} d={`M-80 0 0 36v${h * 80 / w}l-80-36Z`} />
    <path fill={right} d={`M80 0 0 36v${h * 80 / w}l80-36Z`} />
    <path fill={top} d="M-80 0 0-36 80 0 0 36Z" />
  </g>
}

function Device({ id }) {
  return <svg aria-hidden="true" viewBox="0 0 240 184" fill="none">
    <g transform="translate(120 115)" strokeLinejoin="round">
      <path d="M-98 13 0-30 98 13 0 57Z" fill="#232813" opacity=".13" />
      <Slab y={5} w={92} h={9} top="#aaad95" left="#868b72" right="#5a604b" />
      <Slab y={0} w={92} h={6} top="#fffcf1" left="#e1dec9" right="#ccc9af" />
      <path className="map-lamp" d="M-27 25-7 34v5l-20-9z" />
      <g className="map-device">
        {id === 'batch' && <>
          <Slab y={-16} w={65} h={14} top="#a1ab73" left="#646e3b" right="#404c22" />
          {[-21,-27,-33].map(y => <Slab key={y} y={y} w={55} h={4} top="#f3f0df" left="#ccc9ae" right="#a6a88f" />)}
          <g transform="matrix(1 .45 -1 .45 0 -58)">
            <path fill="#e55522" d="M7 8h12v12H7zm0 19h12v12H7z" />
            <path stroke="#3d4920" strokeWidth="4" d="M24 10h22m-22 8h15m-15 11h21m-21 8h12" />
          </g>
          <path d="M-59-28v-29L0-84l59 27v27" stroke="#3a4725" strokeWidth="6" />
          <path d="M-58-57 0-31 58-57 0-83z" fill="#e95a24" opacity=".22" />
          <path d="M-58-57 0-31 58-57" stroke="#ff6428" strokeWidth="4" />
        </>}
        {id === 'parallel' && [-1,0,1].map((v,i) => <g key={v} transform={`translate(${v * 43} ${-Math.abs(v)*13})`}>
          <Slab y={-62} w={26} h={64} top="#a8cfb9" left="#34765d" right="#164e42" />
          <path d="M-19-61 0-69 19-61 0-53Z" fill="#e0edce" />
          {[-43,-32,-21,-10].map(y => <path key={y} d={`M-20 ${y}l14 6m12 0 14-6`} stroke="#163f32" strokeWidth="3.5" />)}
          <circle cx="-14" cy="-50" r="3.2" fill={i === 1 ? '#ff8942' : '#ecffa7'} />
        </g>)}
        {id === 'check' && <>
          <Slab y={-19} w={64} h={18} top="#e3ac53" left="#aa5525" right="#743416" />
          <Slab y={-40} w={54} h={20} top="#ffb06e" left="#df5017" right="#a63916" />
          <g transform="matrix(1 .45 0 1 -37 -89)">
            <rect width="73" height="56" rx="5" fill="#542d16" transform="translate(6 -5)" />
            <rect width="73" height="56" rx="5" fill="#fff4cd" stroke="#df5017" strokeWidth="5" />
            <path d="M18 26 31 39 56 13" stroke="#34512a" strokeWidth="8" />
          </g>
        </>}
        {id === 'write' && <>
          {[-24,-46,-68].map(y => <g key={y} transform={`translate(0 ${y})`}>
            <path d="M-52 0H52V18A52 21 0 0 1-52 18Z" fill="#424e26" />
            <path d="M-43 11Q-28 22 0 21v16q-29 0-43-10z" fill="#687142" />
            <ellipse rx="52" ry="21" fill="#b7bf84" />
            <path d="M25 24l13-4" stroke="#f2efa9" strokeWidth="4" />
          </g>)}
          <ellipse cy="-68" rx="39" ry="14" stroke="#687142" strokeWidth="2" />
          <path d="m-17-68 17-7 17 7-17 7z" fill="#465124" />
        </>}
      </g>
    </g>
  </svg>
}

export default function ReviewMap({ lang, query, update, ready }) {
  const en = lang === 'en' ? 1 : 0
  const selected = query.stage || 'parallel'
  const stage = stages.find(s => s[0] === selected)
  return <section className="review-map" aria-labelledby="review-map" data-stage={selected}>
    <div className="map-heading">
      <h2 id="review-map" tabIndex={-1}>{en ? 'Parallel checks, one writer' : '조회는 동시에, 저장은 한 건씩'}</h2>
      {ready && <span>{en ? 'Select a stage to inspect the rule' : '단계를 선택하면 처리 기준이 보입니다'}</span>}
    </div>
    <fieldset className="map-track" disabled={!ready}>
      <legend className="sr-only">{en ? 'Review stages' : '검수 단계'}</legend>
      {stages.map(([id, ko, english], i) =>
        <label key={id} className="map-stop">
          <input type="radio" name="stage" value={id} checked={selected === id}
            onChange={() => update({ stage: id })} aria-controls="map-rule" />
          {i > 0 && <svg className="map-wire" viewBox="0 0 100 48" aria-hidden="true" fill="none" strokeWidth="2">
            <path d={i === 3 ? 'M0 24H100' : 'M0 24H100M0 24H17L33 9H67L83 24H100M17 24L33 39H67L83 24'} />
            <path d="M46 19 53 24 46 29" strokeWidth="3" />
          </svg>}
          <Device id={id} />
          <span><small>{number(i + 1)}</small>{en ? english : ko}</span>
        </label>)}
    </fieldset>
    <div className="map-key">
      <div id="map-rule" role="status" aria-atomic="true">
        <strong>{stage[3 + en]}</strong>
        <p>{stage[5 + en]}</p>
      </div>
      <a className="ink-link" href="#lab">{en ? 'Try a simulated case' : '가상 데이터로 판정 실험'} <Arrow /></a>
    </div>
  </section>
}
