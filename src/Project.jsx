import React from 'react'
import { Arrow, External, number, projectName } from './shared.jsx'
import data from './data/portfolio.json' with { type: 'json' }
import Media from './Media.jsx'
import films from './data/films.json'
import CaseDemo, { Farm } from './Cases.jsx'
import FilmStudy from './FilmStudy.jsx'
import Study from './Study.jsx'
import DecisionLab from './DecisionLab.jsx'
import './project.css'

const sources = {
  'ai-office': [['결과 파일 누락 · 409와 재조회', 'Missing output · 409 and readback'], ['선행 작업의 결과 확인', 'Upstream dependencies']],
  goat: [
    ['원스토어에서 보기', 'View on ONE store'],
    ['OpenAPI 명세', 'OpenAPI specification'],
    ['요청 스키마 검증', 'Request schema tests'],
    ['장소 목록 61곳', '61-place catalog'],
  ],
  airnote: [
    ['제스처 판별 코드', 'Gesture recognition code'],
    ['획을 잇는 조건', 'Stroke recovery logic'],
    ['두 가지 시험 입력', 'Stroke test cases'],
  ],
  facefit: [
    ['녹화 화면 연동 코드', 'Recording hook'],
    ['응답 대기와 재시도', 'Polling and retries'],
  ],
  batmeori: [
    ['9단계 시험 기록', 'End-to-end test'],
    ['구조화 시험 코드', 'Structure tests'],
    ['팀 프로젝트 소개', 'Project overview'],
    ['합성 음성 12/14 기록', 'Speech results · 12/14'],
  ],
}

const brandVisualDescriptions = {
  review: {
    ko: '상품 데이터의 형식과 빈칸을 확인해 통과와 보류로 나누는 흐름',
    en: 'Product data passes through schema and blank-field checks, then follows the pass or hold path.',
  },
  recommendations: {
    ko: '추천 예시에서 모델 M1은 집에서 쓸 때 4회 중 4회, 출퇴근용으로는 4회 중 1회 등장합니다.',
    en: 'In the sample, model M1 appears in four of four home recommendations and one of four commute recommendations.',
  },
  'creator-insights': {
    ko: '제품의 질감에 대한 반응과 크리에이터의 사용법 소개에 대한 반응을 구분한 예시',
    en: 'The sample classifies feedback about product texture separately from feedback about a creator’s tutorial.',
  },
}

const creatorRepo = 'https://github.com/gjaischool43/BEAUTIQ'
const creatorService = 'https://beautiq-1-sgzp.onrender.com/'

function Back({ lang, href, query, project: { id } }) {
  const { from, group, module, scenario, skill, origin, via } = query
  const destinations = {
    archive: ['cover-' + id, '색인함으로 돌아가기', 'Back to the archive'],
    questions: ['question-airnote', '질문으로 돌아가기', 'Back to the question'],
    career: ['career-' + id, '연혁으로 돌아가기', 'Back to career'],
    featured: ['featured-' + id, '시연 영상으로 돌아가기', 'Back to demos'],
    engineering: ['engine-' + id, '구현 사례로 돌아가기', 'Back to engineering'],
    showcase: ['showcase-' + id, '대표 사례로 돌아가기', 'Back to featured cases'],
    awards: ['awards-' + id, '수상 내역으로 돌아가기', 'Back to awards'],
    skills: ['skills-' + id, '기술과 활용 사례로 돌아가기', 'Back to skills'],
    workshop: ['related-' + (origin || id), '자동화 작업실로 돌아가기', 'Back to the workshop'],
    projects: ['work-' + id, '프로젝트 목록으로', 'Back to projects'],
  }
  const [target, ko, en] = destinations[from] || destinations.projects
  const url =
    from === 'workshop'
      ? href('workshop/', { module, scenario, skill, from: via }, target)
      : href('', from === 'engineering' ? { engine: id } : { group }, target)
  return (
    <a className="back ink-link" href={url}>
      <span aria-hidden="true">←</span>
      {lang === 'ko' ? ko : en}
    </a>
  )
}

export default function Project(props) {
  const { project: p, lang, root, href, query, update, ready } = props
  const ko = lang === 'ko'
  const pos = data.projects.findIndex((x) => p.id === x.id)
  const next = data.projects[(pos + 1) % data.projects.length]
  const brandVisual = brandVisualDescriptions[p.id]
  const isCase = !!brandVisual
  const isCreator = p.id === 'creator-insights'
  const renderLabel = ko ? '배포 서비스 (Render)' : 'Live Service (Render)'
  const hasProof = !isCase && p.evidenceLinks.length > 0
  const film = films[p.id]
  const primary = p.id === 'goat' ? 1 : p.id === 'airnote' ? 2 : 0
  const [jumpTarget, jumpKo, jumpEn] = isCase
    ? ['#lab', '판정 코드 실험', 'Test the logic']
    : p.id === 'batmeori'
      ? ['#farm-history', '지시 변경 시뮬레이션', 'Revision simulation']
      : film
        ? ['#replay', '인터랙티브 판정·재시도', 'Interactive replay']
        : ['#study-title', p.group === 'data' ? '분석 근거' : '설계 근거', p.group === 'data' ? 'Analysis' : 'Design notes']
  return (
    <article className="project wrap" data-subject={p.id} data-field={p.group}>
      <div className="folio-top">
        <Back {...props} />
        <a className="ink-link proof-jump" href={jumpTarget}>
          {ko ? jumpKo : jumpEn} <Arrow />
        </a>
        <span className="date">
          {number(pos + 1)} / {data.projects.length}
        </span>
      </div>
      <header className="folio-title">
        <div>
          <p>
            {data.groups[p.group][lang]} <span className="date">{p.period}</span>
          </p>
          <h1 tabIndex={-1}>{p.title[lang]}</h1>
        </div>
        <dl className="folio-role">
          <dt>{ko ? '내 역할' : 'My role'}</dt>
          <dd>{p.role[lang]}</dd>
          <dt>{ko ? '결과' : 'Outcome'}</dt>
          <dd>{p.status[lang]}</dd>
          {p.id === 'facefit' && <>
            <dt>{ko ? '서비스' : 'Service'}</dt>
            <dd><External lang={lang} url="https://facefit-yeonseok.verdantfoxglove64.chatgpt.site/">{ko ? '배포 서비스 보기' : 'Open live service'}</External></dd>
          </>}
          {p.id === 'goat' && <>
            <dt>{ko ? '서비스' : 'Store'}</dt>
            <dd><External lang={lang} url={p.evidenceLinks[0]}>{sources.goat[0][ko ? 0 : 1]}</External></dd>
          </>}
          {isCreator && <>
            <dt>{ko ? '코드' : 'Code'}</dt>
            <dd><External lang={lang} url={creatorRepo}>GitHub</External></dd>
            <dt>{ko ? '서비스' : 'Service'}</dt>
            <dd><External lang={lang} url={creatorService}>{renderLabel}</External></dd>
          </>}
          {hasProof && <>
            <dt>{ko ? '근거' : 'Source'}</dt>
            <dd><External lang={lang} url={p.evidenceLinks[primary]}>{sources[p.id][primary][ko ? 0 : 1]}</External></dd>
          </>}
        </dl>
      </header>
      <p className="folio-question">{p.headline[lang]}</p>
      {p.tier === 'core' && <p className="folio-method-bar">
        <span>{ko ? '핵심 검증·스택' : 'Key proof & stack'}</span>
        {p.method[lang]}
      </p>}
      {isCase ? (
        <figure className="brand-visual">
          <img src={`${root}art/brand/${p.id === 'creator-insights' ? '' : 'syntrix-'}${p.id}.svg`} width={800} height={500}
            alt={brandVisual[lang]} decoding="async" />
          <figcaption>
            {isCreator
              ? (ko ? '뷰티 리뷰·크리에이터 협업 지표 설계' : 'Beauty Review & Creator Fit Taxonomy Overview')
              : (ko ? 'Syntrix Corp. 실무 프로젝트 개념도' : 'Syntrix Corp. project illustration')}
          </figcaption>
        </figure>
      ) : (
        <Media id={p.id} lang={lang} href={href} ready={ready} />
      )}
      {film ? (
        <FilmStudy project={p} lang={lang}>
          {p.id === 'batmeori' && <div className="demo-space"><Farm lang={lang} ready={ready} /></div>}
        </FilmStudy>
      ) : (
        <>
          <section className="folio-split folio-intro">
            <h2>{isCase ? p.question[lang] : p.group === 'data' ? (ko ? '분석 방법' : 'Analysis') : p.group === 'service' ? (ko ? '서비스 설계' : 'Service design') : (ko ? '설계와 구현' : 'Approach')}</h2>
            <div>
              <p>{p.summary[lang]}</p>
              {!isCase && <p>{p.decision[lang]}</p>}
            </div>
          </section>
          {isCase ? (
            <>
              <div className="demo-space">
                <CaseDemo {...{ id: p.id, lang, query, update, ready }} />
              </div>
              <section className="folio-split">
                <h2>{ko ? '이렇게 설계한 이유' : 'Design decision'}</h2>
                <p>{p.decision[lang]}</p>
              </section>
              <DecisionLab {...{ id: p.id, lang, ready, query, update }} />
            </>
          ) : (
            <Study id={p.id} lang={lang} ready={ready} />
          )}
          <section className="folio-split outcome">
            <h2>{ko ? '기여와 결과' : 'My contribution and results'}</h2>
            <div>
              <p>{p.finding[lang]}</p>
              <p>{p.limit[lang]}</p>
            </div>
          </section>
        </>
      )}
      {hasProof && (
        <section className="folio-split proof">
          <h2 id="proof" tabIndex={-1}>{ko ? '코드·검증 자료' : 'Code & evidence'}</h2>
          <div>
            {p.evidenceLinks.map((url, j) => (
              <External lang={lang} key={url} url={url}>
                {sources[p.id][j][ko ? 0 : 1]}
              </External>
            ))}
          </div>
        </section>
      )}
      <nav className="project-nav" aria-label={ko ? '프로젝트 탐색' : 'Project navigation'}>
        <Back {...props} />
        <a className="next-project" href={href('projects/' + next.id + '/')}>
          <span>{ko ? '다음 프로젝트' : 'Next project'}</span>
          <strong>
            {projectName(next.id, lang)} <Arrow />
          </strong>
        </a>
      </nav>
    </article>
  )
}
