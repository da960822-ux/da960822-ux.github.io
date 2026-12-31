// A swipe animates at the original illustration speed. The command intervals
// come from handPointer.js, not the playback timestamps in the team video.
export const initialGesture = { phase: 'idle', page: 1, attempt: 0 }

export function gestureReducer(state, action) {
  switch (action.type) {
    case 'brief':
      return { ...state, phase: 'brief' }
    case 'swipe':
    case 'hold': {
      if (state.phase === 'recognizing') return state
      const back = action.type === 'hold'
      if (back && state.page === 1) return { ...state, phase: 'first' }
      if (!back && action.now - state.lastSwipe < 1000) return { ...state, phase: 'blocked' }
      return { ...state, back, phase: 'recognizing', attempt: state.attempt + 1 }
    }
    case 'recognize':
      if (state.phase !== 'recognizing' || state.attempt !== action.attempt) return state
      if (state.back) return { ...state, phase: 'previous', page: state.page - 1, lastBack: action.now }
      return { ...state, phase: 'advanced', page: state.page + 1, lastSwipe: action.now, lastBack: undefined }
    case 'lower':
      return { ...state, phase: 'cancelled' }
    case 'reset':
      return { ...initialGesture, attempt: state.attempt }
    default:
      return state
  }
}
