import React from 'react'
import { Arrow, External, number, projectName } from './shared.jsx'
import data from './data/portfolio.json' with { type: 'json' }
import deepStudies from './data/deep-studies.json'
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
    ['미전송 답변 보관', 'Answer outbox'],
    ['답변 근거 탐색 화면', 'Answer review interface'],
  ],
  batmeori: [
    ['9단계 시험 기록', 'End-to-end test'],
    ['구조화 시험 코드', 'Structure tests'],
    ['팀 프로젝트 소개', 'Project overview'],
    ['합성 음성 12/14 기록', 'Speech results · 12/14'],
  ],
}

const caseProjects = ['review', 'recommendations', 'creator-insights']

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

function ProcessDiagram({ steps, lang }) {
  return <figure className="deep-diagram">
    <ol aria-label={lang === 'ko' ? '처리 흐름' : 'Workflow'}>
      {steps.map(([label, action], i) => <li key={label}>
        {i > 0 && <svg viewBox="0 0 32 12" width="32" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M1 6H30M24 1L30 6L24 11" />
        </svg>}
        <span>{label}</span>
        <strong>{action}</strong>
      </li>)}
    </ol>
  </figure>
}

function DeepTable({ table, lang }) {
  return <div className="deep-table-wrap">
    <table className="deep-table">
      <caption>{table.title[lang]}</caption>
      <tbody>{table.rows.map(([label, description]) => <tr key={label.en}>
        <th scope="row">{label[lang]}</th><td>{description[lang]}</td>
      </tr>)}</tbody>
    </table>
  </div>
}

function DeepStudy({ project: p, lang, href, query, update, ready }) {
  const film = films[p.id]
  const isCase = caseProjects.includes(p.id)
  const ko = lang === 'ko'
  const demo = (part) => <div className="demo-space"><CaseDemo id={p.id} {...{ lang, query, update, ready, part }} /></div>
  const lab = isCase && <DecisionLab id={p.id} {...{ lang, query, update, ready }} />
  const scopeTable = (index) => {
    const { title, rows } = p.executionScope[index]
    return <DeepTable lang={lang} table={{ title, rows: rows.map(row => [row.title, row.description]) }} />
  }
  return <div className="deep-study">
    {deepStudies[p.id].map((section, index) => <React.Fragment key={section.id}>
      <section className="deep-section folio-split" id={section.id} tabIndex={-1}>
        <div>
          <span className="deep-index">{number(index + 1)} / 05</span>
          <h2>{section.title[lang]}</h2>
          {section.evidence && <span className="deep-evidence">{section.evidence[lang]}</span>}
        </div>
        <div className="deep-content">
          {section.text[lang].split('\n').map(line => <p key={line}>{line}</p>)}
          {section.diagram && <ProcessDiagram steps={section.diagram[lang]} lang={lang} />}
          {section.flow && <ol className="deep-flow" aria-label={ko ? '처리 단계' : 'Process steps'}>{section.flow.map(item => <li key={item} data-boundary={['approve', 'Approval'].includes(item) ? 'approval' : undefined}>{item}</li>)}</ol>}
          {section.table && <DeepTable table={section.table} lang={lang} />}
          {section.schema && <p className="deep-schema"><b>JSON</b> <code>{section.schema}</code></p>}
          {section.id === 'selector-repair' && <a className="ink-link" href={href('workshop/', { module: 'skills', skill: 'approval' }, 'work-skills')}>{ko ? '작업실에서 LangGraph 승인 보기' : 'Explore LangGraph approval in the workshop'} <Arrow /></a>}
          {section.id === 'review-records' && scopeTable(0)}
          {section.id === 'execution-scope' && <>
            {scopeTable(1)}
            <a className="ink-link" href={href('projects/dto/', {}, 'dto-flow')}>{ko ? '보고서를 출력하는 4노드 LangGraph 사례' : 'A four-node LangGraph that produces a report'} <Arrow /></a>
          </>}
          {section.id === 'dto-evidence' && <a className="ink-link" href={href('projects/review/', {}, 'selector-repair')}>{ko ? '승인 후 패치를 출력하는 독립 LangGraph' : 'The separate LangGraph that produces an approved patch'} <Arrow /></a>}
        </div>
      </section>
      {section.id === 'review-quality' && demo('review')}
      {section.id === 'review-records' && demo('monitoring')}
      {isCase && p.id !== 'review' && index === 2 && demo()}
      {index === (p.id === 'review' ? 1 : 3) && lab}
      {!isCase && index === (film ? 0 : 2) && <Media id={p.id} {...{ lang, href, ready }} />}
      {film && index === 3 && <FilmStudy project={p} lang={lang}>
        {p.id === 'batmeori' && <div className="demo-space"><Farm lang={lang} ready={ready} /></div>}
      </FilmStudy>}
      {!film && !isCase && index === 3 && <Study id={p.id} {...{ lang, ready }} />}
    </React.Fragment>)}
  </div>
}

export default function Project(props) {
  const { project: p, lang, href, query, update, ready } = props
  const ko = lang === 'ko'
  const pos = data.projects.findIndex((x) => p.id === x.id)
  const next = data.projects[(pos + 1) % data.projects.length]
  const isCase = caseProjects.includes(p.id)
  const hasProof = p.evidenceLinks.length > 0
  const film = films[p.id]
  const primary = p.id === 'goat' ? 1 : p.id === 'airnote' ? 2 : 0
  const [jumpTarget, jumpKo, jumpEn] = isCase
    ? ['#lab', '판정 코드 실험', 'Test the logic']
    : p.id === 'batmeori'
      ? ['#farm-history', '지시 변경 시뮬레이션', 'Revision simulation']
      : film
        ? ['#replay', p.id === 'airnote' ? '획 연결 비교' : '재시도 기록', p.id === 'airnote' ? 'Compare strokes' : 'Replay retries']
        : ['#study-title', p.group === 'data' ? '분석 근거' : '설계 근거', p.group === 'data' ? 'Analysis' : 'Design notes']
  return (
    <article className="project wrap" data-subject={p.id} data-field={p.group} data-tier={p.tier}>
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
          <p className="folio-question">{p.headline[lang]}</p>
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
          {hasProof && <>
            <dt>{ko ? '근거' : 'Source'}</dt>
            <dd><External lang={lang} url={p.evidenceLinks[primary]}>{sources[p.id][primary][ko ? 0 : 1]}</External></dd>
          </>}
        </dl>
      </header>
      <DeepStudy project={p} {...{ lang, href, query, update, ready }} />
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
