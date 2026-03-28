// App.jsx
// Root component. Manages layer progression, transitions, and endings.
// Uses conditional rendering (SPA) — no React Router needed.

import React, { useState, useCallback, useEffect } from 'react';
import { useGame, Actions } from '../context/GameContext';

import LayerSurface   from './layers/LayerSurface';
import LayerDeep      from './layers/LayerDeep';
import LayerDark      from './layers/LayerDark';
import LayerMariana   from './layers/LayerMariana';
import LayerMediator  from './layers/LayerMediator';
import LayerFog       from './layers/LayerFog';
import LayerPrimarch  from './layers/LayerPrimarch';
import LayerTransition from './ui/LayerTransition';
import Endings        from './ui/Endings';

import '../styles/global.css';

const TRANSITION_MS = 1500;

export default function App() {
  const { state, dispatch } = useGame();
  const [transitioning, setTransitioning] = useState(false);
  const [pendingLayer, setPendingLayer] = useState(null);
  const [ending, setEnding] = useState(null); // 'escape' | 'assimilation' | 'observer'

  // Descend to next layer with a black-screen transition
  const descend = useCallback((targetLayer) => {
    if (transitioning) return;
    setTransitioning(true);
    setPendingLayer(targetLayer);
    setTimeout(() => {
      dispatch({ type: 'SET_LAYER', layer: targetLayer });
      setTransitioning(false);
      setPendingLayer(null);
      // Scroll to top after transition
      window.scrollTo({ top: 0 });
    }, TRANSITION_MS);
  }, [transitioning, dispatch]);

  // Called from LayerPrimarch when player picks an ending
  const handleEnding = useCallback((type) => {
    setTransitioning(true);
    setPendingLayer(null);
    setTimeout(() => {
      setEnding(type);
      setTransitioning(false);
    }, TRANSITION_MS);
  }, []);

  // Called from Endings when player clicks "restart"
  const handleRestart = useCallback(() => {
    setTransitioning(true);
    setEnding(null);
    setTimeout(() => {
      dispatch({ type: 'SET_LAYER', layer: 1 });
      setTransitioning(false);
      window.scrollTo({ top: 0 });
    }, TRANSITION_MS);
  }, [dispatch]);

  // Layer indicator (subtle, barely visible)
  const showIndicator = !ending && !transitioning;

  // Render the active layer
  const renderLayer = () => {
    if (ending) {
      return <Endings type={ending} onRestart={handleRestart} />;
    }
    switch (state.currentLayer) {
      case 1: return <LayerSurface  onDescend={() => descend(2)} />;
      case 2: return <LayerDeep     onDescend={() => descend(3)} />;
      case 3: return <LayerDark     onDescend={() => descend(4)} />;
      case 4: return <LayerMariana  onDescend={() => descend(5)} />;
      case 5: return <LayerMediator onDescend={() => descend(6)} />;
      case 6: return <LayerFog      onDescend={() => descend(7)} />;
      case 7: return <LayerPrimarch onEnding={handleEnding}      />;
      default: return <LayerSurface onDescend={() => descend(2)} />;
    }
  };

  return (
    <>
      {/* Subtle layer indicator — nearly invisible */}
      {showIndicator && (
        <div className="layer-indicator">
          [LAYER {state.currentLayer}/7]
        </div>
      )}

      {/* Transition overlay */}
      {transitioning && (
        <LayerTransition targetLayer={pendingLayer ?? state.currentLayer} />
      )}

      {/* Active content */}
      {renderLayer()}
    </>
  );
}
