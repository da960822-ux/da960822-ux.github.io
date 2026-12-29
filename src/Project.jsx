import React from 'react'
import { Arrow, External, number, projectName } from './shared.jsx'
import data from './data/portfolio.json' with { type: 'json' }
import Media from './Media.jsx'
import films from './data/films.json'
import CaseDemo, { Farm } from './Cases.jsx'
import FilmStudy from './FilmStudy.jsx'
import Study from './Study.jsx'
import DecisionLab from './DecisionLab.jsx'
import { selections } from './routes.mjs'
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
    ko: '운영 검수는 배치 품질을 확인하고 근거 조회와 판정을 병렬로 처리한 뒤 한 건씩 저장해 값과 이력을 다시 읽습니다. 별도 구조 감시에서 확보한 근거는 담당자가 독립 LangGraph CLI에 인계합니다. StateGraph는 오프라인 A/B 시험을 거쳐 interrupt에서 사람의 승인을 기다립니다. 승인 대기 상태는 SQLite 체크포인트에 저장하고 승인되면 패치 파일을 만듭니다.',
    en: 'Operational review checks batch quality, gathers evidence and evaluates verdicts in parallel, then saves one record at a time and reads back the value and history. A reviewer manually hands off evidence from separate monitoring to an independent LangGraph CLI. Its StateGraph runs offline A/B tests, pauses at an interrupt with a SQLite checkpoint, and produces a patch file on human approval.',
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
      : href('', from === 'engineering' ? selections({ page: 'home' }, { engine: id }) : { group }, target)
  return (
    <a className="back ink-link" href={url}>
      <span aria-hidden="true">←</span>
      {lang === 'ko' ? ko : en}
    </a>
  )
}

function ReviewFlow({ lang }) {
  const ko = lang === 'ko'
  return <div className="review-flow">
    <div>
      <h3>{ko ? '운영 검수' : 'Operational review'}</h3>
      <ol>
        {(ko
          ? ['배치 품질 검사', '근거 확보 · 병렬', '규칙·모델 판정안 · 병렬', '백업 확인 후 한 건씩 저장', '값·이력 재조회']
          : ['Check batch quality', 'Gather evidence in parallel', 'Evaluate rule and model verdicts in parallel', 'Verify backup and save one record at a time', 'Read back value and history']
        ).map(step => <li key={step}>{step}</li>)}
      </ol>
      <p>{ko ? '회차 마감 뒤 일일 보고를 확인합니다.' : 'Run closeout feeds the daily report.'}</p>
    </div>
    <div>
      <h3>{ko ? 'LangGraph 추출 규칙 복구 (독립 CLI)' : 'LangGraph selector recovery (Independent CLI)'}</h3>
      <ol>
        {(ko
          ? ['별도 구조 감시에서 확보한 근거', '담당자 수동 인계', 'StateGraph 오프라인 A/B 시험 (최대 3회)', 'interrupt에서 사람 승인 대기 (SQLite 체크포인트)', '승인 후 .patch 파일 생성']
          : ['Captured evidence from separate monitoring', 'Manual handoff by a reviewer', 'StateGraph offline A/B test (up to 3 attempts)', 'Pause at an interrupt for human approval (SQLite checkpoint)', 'Produce a .patch file on approval']
        ).map(step => <li key={step}>{step}</li>)}
      </ol>
    </div>
  </div>
}

function ExecutionScope({ tables, lang, href }) {
  const ko = lang === 'ko'
  return <section className="folio-split execution-scope" id="execution-scope" tabIndex={-1}>
    <h2>{ko ? '저장과 적용 범위' : 'Storage and execution scope'}</h2>
    <div>
      <div className="recovery-summary">
        <h3>{ko ? 'LangGraph 승인형 복구' : 'LangGraph recovery with human approval'}</h3>
        <p>{ko
          ? '담당자는 운영 검수와 배포에서 분리된 독립 CLI에서 StateGraph를 실행합니다.'
          : 'A reviewer runs the StateGraph in an independent CLI, separate from operational review and deployment.'}</p>
        <ol>
          {(ko
            ? ['근거 검증', '수정안 제안 (최대 3회)', '오프라인 A/B 시험', 'interrupt 승인 대기 (SQLite 체크포인트)', '.patch 파일 생성']
            : ['Validate evidence', 'Propose a change (up to 3 attempts)', 'Run offline A/B tests', 'Wait for approval at an interrupt (SQLite checkpoint)', 'Generate a .patch file']
          ).map(step => <li key={step}>{step}</li>)}
        </ol>
      </div>
      {tables.map(({ title, column, rows }) => (
        <details key={title.en}>
          <summary>{title[lang]}</summary>
          <table aria-label={title[lang]}>
            <thead><tr><th scope="col">{column[lang]}</th><th scope="col">{ko ? '역할과 확인 범위' : 'Responsibility and scope'}</th></tr></thead>
            <tbody>{rows.map(row => <tr key={row.title.en}>
              <th scope="row">{row.title[lang]}</th><td>{row.description[lang]}</td>
            </tr>)}</tbody>
          </table>
        </details>
      ))}
      <a className="ink-link" href={href('workshop/', { module: 'skills', skill: 'approval' }, 'work-skills')}>
        {ko ? '작업실에서 LangGraph 승인 보기' : 'Explore LangGraph approval in the workshop'} <Arrow />
      </a>
    </div>
  </section>
}

export default function Project(props) {
  const { project: p, lang, root, href, query, update, ready } = props
  const ko = lang === 'ko'
  const pos = data.projects.findIndex((x) => p.id === x.id)
  const next = data.projects[(pos + 1) % data.projects.length]
  const brandVisual = brandVisualDescriptions[p.id]
  const isCase = !!brandVisual
  const isReview = p.id === 'review'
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
        <figure className={isReview ? 'brand-visual review-visual' : 'brand-visual'}>
          <img src={`${root}art/brand/${p.id === 'creator-insights' ? '' : 'syntrix-'}${p.id}.svg`} width={800} height={500}
            alt={brandVisual[lang]} decoding="async" fetchPriority={isReview ? 'high' : undefined} />
          {isReview && <ReviewFlow lang={lang} />}
          <figcaption>
            {isReview
              ? (ko ? '상품 데이터 검수 흐름을 공개용으로 다시 그렸습니다.' : 'Product data review workflow, redrawn for public use.')
              : isCreator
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
          {isReview && <ExecutionScope tables={p.executionScope} {...{ lang, href }} />}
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
