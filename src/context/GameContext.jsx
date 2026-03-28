// context/GameContext.jsx
// Central state store for the Layers horror experience.
// Tracks layer progress, user behaviour, inputs, and events.

import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';

// ─── Initial State ───────────────────────────────────────────────────────────

const initialState = {
  currentLayer: 1,          // 1–7
  transitioning: false,
  endingType: null,          // 'escape' | 'assimilation' | 'observer'

  // Behaviour tracking
  totalClicks: 0,
  clicksByLayer: {},
  failedAttempts: 0,        // Layer 2 login attempts
  messagesSent: 0,          // Layer 3 chat messages
  idleSeconds: 0,

  // User inputs (stored from mediator / chat)
  userInputs: [],
  mediatorAnswers: [],

  // Events triggered (prevents double-triggering)
  eventsTriggered: [],

  // Run count (persisted in localStorage for loop effects)
  runCount: 0,
};

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {

    case 'SET_LAYER':
      return { ...state, currentLayer: action.layer, idleSeconds: 0 };

    case 'SET_TRANSITIONING':
      return { ...state, transitioning: action.value };

    case 'SET_ENDING':
      return { ...state, endingType: action.endingType };

    case 'TRACK_CLICK': {
      const layer = action.layer || state.currentLayer;
      return {
        ...state,
        totalClicks: state.totalClicks + 1,
        clicksByLayer: {
          ...state.clicksByLayer,
          [layer]: (state.clicksByLayer[layer] || 0) + 1,
        },
        idleSeconds: 0,
      };
    }

    case 'FAILED_ATTEMPT':
      return { ...state, failedAttempts: state.failedAttempts + 1 };

    case 'MESSAGE_SENT':
      return {
        ...state,
        messagesSent: state.messagesSent + 1,
        userInputs: [...state.userInputs, action.text],
        idleSeconds: 0,
      };

    case 'MEDIATOR_ANSWER':
      return {
        ...state,
        mediatorAnswers: [...state.mediatorAnswers, action.text],
        userInputs: [...state.userInputs, action.text],
        idleSeconds: 0,
      };

    case 'TRIGGER_EVENT': {
      if (state.eventsTriggered.includes(action.name)) return state;
      return { ...state, eventsTriggered: [...state.eventsTriggered, action.name] };
    }

    case 'TICK_IDLE':
      return { ...state, idleSeconds: state.idleSeconds + 1 };

    case 'RESET_IDLE':
      return { ...state, idleSeconds: 0 };

    case 'NEW_RUN':
      return {
        ...initialState,
        runCount: state.runCount + 1,
        currentLayer: 1,
      };

    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const storedRun = parseInt(localStorage.getItem('layers_run_count') || '0', 10);
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    runCount: storedRun,
  });

  // Persist run count
  useEffect(() => {
    localStorage.setItem('layers_run_count', String(state.runCount));
  }, [state.runCount]);

  // Global idle timer
  const idleRef = useRef(null);
  useEffect(() => {
    idleRef.current = setInterval(() => dispatch({ type: 'TICK_IDLE' }), 1000);
    return () => clearInterval(idleRef.current);
  }, []);

  // Reset idle on any user interaction
  useEffect(() => {
    const reset = () => dispatch({ type: 'RESET_IDLE' });
    window.addEventListener('mousemove', reset, { passive: true });
    window.addEventListener('keydown', reset, { passive: true });
    window.addEventListener('click', reset, { passive: true });
    return () => {
      window.removeEventListener('mousemove', reset);
      window.removeEventListener('keydown', reset);
      window.removeEventListener('click', reset);
    };
  }, []);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}

// ─── Action helpers ───────────────────────────────────────────────────────────

export const Actions = {
  trackClick:      (dispatch, layer)      => dispatch({ type: 'TRACK_CLICK', layer }),
  failedAttempt:   (dispatch)             => dispatch({ type: 'FAILED_ATTEMPT' }),
  messageSent:     (dispatch, text)       => dispatch({ type: 'MESSAGE_SENT', text }),
  mediatorAnswer:  (dispatch, text)       => dispatch({ type: 'MEDIATOR_ANSWER', text }),
  triggerEvent:    (dispatch, name)       => dispatch({ type: 'TRIGGER_EVENT', name }),
  setEnding:       (dispatch, endingType) => dispatch({ type: 'SET_ENDING', endingType }),
  newRun:          (dispatch)             => dispatch({ type: 'NEW_RUN' }),
};
