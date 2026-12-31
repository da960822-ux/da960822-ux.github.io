import React from 'react'
import { number } from './shared.jsx'
import films from './data/films.json'

// Seconds on the original recordings. Summaries follow the spoken Korean.
const cues = {
  batmeori: [
    [
      1.6,
      5.5,
      '사투리 지시를 AI가 근로자의 언어로 바꿔줍니다.',
      'AI translates instructions in a local dialect into the worker’s language.',
    ],
    [5.5, 8.04, '먼저 농장주 화면입니다.', 'Here is the farmer’s screen.'],
    [
      8.04,
      11.1,
      '저짝 양파 스무 망 캐갖고 잎하고 뿌리 다듬고',
      'Harvest twenty bags of onions over there. Trim the leaves and roots.',
    ],
    [
      11.1,
      13.08,
      '크기별로 골라서 창고로 날래부러.',
      'Sort them by size and take them to the warehouse.',
    ],
    [13.4, 16, '사투리로 된 지시를 AI가 정리합니다.', 'AI breaks down the spoken instruction.'],
    [16, 20, '농장주가 정리된 내용을 다시 확인합니다.', 'The farmer reviews the extracted steps.'],
    [
      20,
      24.5,
      '빠진 정보는 추가하거나 현장에서 전달할 수 있습니다.',
      'Add missing details now or explain them on site.',
    ],
    [24.5, 27.6, '전달하기 버튼을 눌러 지시를 전달합니다.', 'Tap Send to share the instructions.'],
    [
      27.6,
      32.7,
      '작업자는 모국어 안내와 가이드 영상을 받습니다.',
      'Workers receive a video guide and instructions in their language.',
    ],
    [32.8, 35, 'QR이나 링크로 팀을 꾸립니다.', 'Create a team with a QR code or link.'],
    [
      35,
      40.4,
      '농장주가 QR을 생성하고 근로자는 스캔해서 참여합니다.',
      'The farmer creates a code. Workers scan it to join.',
    ],
    [40.5, 42.9, '팀은 24시간 유지됩니다.', 'The team stays active for 24 hours.'],
    [
      43,
      48.9,
      '근로자는 오늘의 팀과 개인에게 배정된 일을 확인합니다.',
      'Workers view today’s team and their own assignments.',
    ],
    [
      49,
      53.7,
      '농장주는 근로자가 지시를 확인했는지 알 수 있습니다.',
      'The farmer can see who has checked the instructions.',
    ],
  ],
  airnote: [
    [
      1,
      5.7,
      'AirNote는 웹캠으로 발표자의 손동작을 인식해',
      'AirNote uses a webcam to track hand gestures',
    ],
    [5.7, 9, '발표 자료를 제어할 수 있도록 돕습니다.', 'so presenters can control their slides.'],
    [9, 12.4, '먼저 테스트 계정으로 로그인한 뒤', 'Sign in with a test account.'],
    [
      12.4,
      17,
      '홈 화면에서 최근에 올린 PDF 자료를 엽니다.',
      'Open a recently uploaded PDF on the home screen.',
    ],
    [
      17,
      23.5,
      '캘리브레이션으로 손 위치와 웹캠 환경에 맞게 인식 기준을 조정합니다.',
      'Calibrate gesture recognition for the hand position and webcam setup.',
    ],
    [
      23.7,
      27.8,
      '슬라이드 화면과 웹캠 인식 상태를 확인합니다.',
      'Check the slides and webcam tracking.',
    ],
    [27.8, 31.6, '발표 시작 버튼을 누르면 시간을 측정하고', 'Start the presentation to begin timing.'],
    [
      31.6,
      35.5,
      '포인터, 판서, 강조 기능의 사용 기록을 남깁니다.',
      'AirNote logs pointer use, annotations and highlights.',
    ],
    [
      35.6,
      40.5,
      '발표자의 말과 현재 슬라이드의 텍스트를 자동으로 연결합니다.',
      'Spoken words are matched with the text on the current slide.',
    ],
    [
      40.6,
      46.6,
      '검지를 들어 자료 위에 포인터를 표시하고 설명할 곳을 가리킵니다.',
      'Raise your index finger and point to a spot on the slide.',
    ],
    [
      46.7,
      51,
      '중요한 문장을 밑줄과 형광펜으로 강조합니다.',
      'Underline or highlight important sentences.',
    ],
    [51, 54.4, '손동작으로 다음 페이지로 이동합니다.', 'Swipe to advance the slide.'],
    [
      54.5,
      60,
      '잘못 표시한 판서는 포인터로 다시 가리켜 지울 수 있습니다.',
      'Point to a recent annotation to erase it.',
    ],
    [
      60,
      64.8,
      '방금 그린 판서를 3초 안에 가리키면 원형 게이지가 채워지고',
      'Point within three seconds and the circular gauge starts filling.',
    ],
    [
      64.8,
      68.3,
      '게이지가 모두 차면 해당 판서가 삭제됩니다.',
      'When the gauge fills, the annotation disappears.',
    ],
    [
      68.4,
      72.8,
      '전체 화면 모드로 전환하면 슬라이드가 크게 표시됩니다.',
      'Switch to a full-screen slide.',
    ],
    [
      72.9,
      82,
      '전체 화면에서도 포인터, 강조, 페이지 이동과 판서 삭제를 사용할 수 있습니다.',
      'Point, highlight, change pages and erase annotations in full-screen mode.',
    ],
    [
      82.2,
      88.6,
      '발표를 끝내면 요약 보고서에서 진행 시간과 사용 기록을 확인합니다.',
      'The session summary shows presentation time and tool usage.',
    ],
    [
      88.7,
      94.6,
      '마이페이지에서 최근 발표 날짜와 소요 시간을 확인하고',
      'The profile page lists recent sessions and durations.',
    ],
    [
      94.6,
      100,
      '저장한 PDF와 판서 내용을 다시 볼 수 있습니다.',
      'Reopen the saved PDF and its annotations.',
    ],
  ],
  facefit: [
    [2.5, 5.1, '면접도 나에게 맞게, 핏!', 'An interview tailored to you. Fit!'],
    [
      11.4,
      16.1,
      'FaceFit은 지원 자료와 직무에 맞춘 면접부터',
      'FaceFit tailors interview questions to your application and role,',
    ],
    [
      16.1,
      20.1,
      '분석과 성장 과제까지 연결하는 AI 면접 코칭 서비스입니다.',
      'then connects interview feedback to practice goals.',
    ],
    [
      27.6,
      32.3,
      '지원 자료를 등록하고 직무, 기업 유형, 면접관을 선택하면',
      'Upload your application and choose a role, company type and interviewer.',
    ],
    [32.3, 35.5, '사용자에게 맞는 면접이 시작됩니다.', 'The personalised interview is ready.'],
    [
      38.6,
      44.6,
      '면접 전 카메라와 마이크 등 면접 환경을 확인합니다.',
      'Check the camera and microphone before starting.',
    ],
    [
      47.2,
      51.6,
      '지원자의 경험을 반영한 질문과 답변에 따른 꼬리 질문으로',
      'Questions draw on your experience, with follow-ups based on your answers.',
    ],
    [51.6, 54.6, '실제 면접처럼 진행됩니다.', 'The session follows a real interview format.'],
    [
      54.7,
      60.3,
      '백엔드 개발자의 서버 개발 및 RDBMS 데이터 모델링 역량과 관련하여',
      'For a backend role involving server development and relational data modelling,',
    ],
    [
      60.4,
      66.8,
      '어떤 프로젝트에서 기술적 기반을 다지고 적용했는지 설명해 주시겠습니까?',
      'which projects helped you build and apply these skills?',
    ],
    [
      68.6,
      75.1,
      '답변 내용과 음성, 시선, 자세를 분석해 면접 피드백을 제공합니다.',
      'Feedback covers answer content, speech, gaze and posture.',
    ],
    // Keep the English narration for the next scene off the paused posture report.
    [76.1, 81, '커리어 성장 에이전트 파피는 면접 이력을 바탕으로', 'Papi uses your interview history', films.facefit.reportEnd],
    [
      81,
      85.1,
      '지금 가장 필요한 개선점과 다음 성장 과제를 제안합니다.',
      'to suggest what to improve and practice next.',
    ],
    [
      87.3,
      92,
      '면접이 끝나면 다음 성장 과제가 시작됩니다. FaceFit.',
      'FaceFit helps you decide what to practice after each interview.',
    ],
  ],
}

function stamp(s) {
  return '00:' + number(Math.floor(s / 60)) + ':' + (s % 60).toFixed(3).padStart(6, '0')
}

// Inline tracks also work after unzipping the site and opening it from disk.
export default function Captions({ id, lang }) {
  return ['ko', 'en'].map((code, i) => {
    const vtt =
      'WEBVTT\n\n' +
      cues[id].map(([start, end, ko, en, englishStart = start]) =>
        stamp(i ? englishStart : start) + ' --> ' + stamp(end) + '\n' + (i ? en : ko) + '\n\n'
      ).join('')
    return (
      <track
        key={code}
        kind="subtitles"
        srcLang={code}
        label={i ? 'English' : '한국어'}
        default={lang === 'en' && code === 'en'}
        src={'data:text/vtt;charset=utf-8,' + encodeURIComponent(vtt)}
      />
    )
  })
}
