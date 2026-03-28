// components/layers/LayerSurface.jsx
// Layer 1: A normal-looking blog/news site with subtle wrongness seeping through.

import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Actions } from '../../context/GameContext';
import GlitchEffect from '../effects/GlitchEffect';
import { isNight, fakeHex } from '../../utils/textEffects';
import styles from '../../styles/LayerSurface.module.css';

const ARTICLES = [
  {
    id: 'a1',
    icon: '🌐',
    tag: 'TECHNOLOGY',
    title: 'The Hidden Architecture of the Web',
    excerpt:
      'Researchers estimate only 4% of the internet is indexed by search engines. The remaining 96% exists in layers below the surface — vast, unmapped, and largely unexplored.',
  },
  {
    id: 'a2',
    icon: '🔍',
    tag: 'INVESTIGATION',
    title: 'What Lies Beneath Search Results',
    excerpt:
      'There are places search engines cannot go. Places that were never meant to be found, by anyone, ever. A special report from our network correspondents.',
  },
  {
    id: 'a3',
    icon: '📡',
    tag: 'SIGNAL',
    title: 'The Signal That Cannot Be Traced',
    excerpt:
      'A persistent broadcast, detected across 47 frequencies simultaneously. No source has been identified. Analysts have no explanation for its regularity.',
  },
];

const COMMENTS = [
  { user: 'anonymous_7749', time: 'just now', text: "Don't go deeper. Once you know it exists you cannot unknow it." },
  { user: 'kernel_ghost', time: '4 minutes ago', text: 'I found the access point. I shouldn\'t have clicked it.' },
  { user: 'deleted_user', time: '??', text: '▓▓▓▓ ▓▓▓▓▓▓ ▓▓ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓' },
];

export default function LayerSurface({ onDescend }) {
  const { state, dispatch } = useGame();
  const [clickedArticles, setClickedArticles] = useState({});
  const [commentHint, setCommentHint] = useState(false);
  const night = isNight();
  const isReturn = state.runCount > 0;

  // Article click handler
  const handleArticleClick = useCallback((id) => {
    Actions.trackClick(dispatch, 1);
    setClickedArticles(prev => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 };
      // After clicking any article 3 times, show the comment hint
      if (Object.values(next).some(c => c >= 3)) setCommentHint(true);
      return next;
    });
    // After 5 total clicks on layer 1, descend
    const newTotal = state.totalClicks + 1;
    if (newTotal >= 5) {
      setTimeout(() => onDescend(), 600);
    }
  }, [dispatch, state.totalClicks, onDescend]);

  // Idle glitch on hero text
  useEffect(() => {
    if (state.idleSeconds >= 18 && state.currentLayer === 1) {
      Actions.triggerEvent(dispatch, 'surface-idle-glitch');
    }
  }, [state.idleSeconds, state.currentLayer, dispatch]);

  return (
    <div className={`layer ${styles.root} ${night ? styles.night : ''}`}>
      {/* Nav */}
      <nav className={styles.nav}>
        <div className={styles.logo}>
          NETHERFIELD
          <span className={styles.logoMark}>▼</span>
        </div>
        <div className={styles.navLinks}>
          <span>Explore</span>
          <span>Archive</span>
          <span>Community</span>
          <span id="about-link">About</span>
        </div>
      </nav>

      {/* Hero */}
      <div className={styles.hero}>
        <GlitchEffect
          text={isReturn ? 'You returned.' : 'Everything is connected.'}
          tag="h1"
          className={styles.heroTitle}
          intervalMs={isReturn ? 3000 : 9000}
          intensity={isReturn ? 0.15 : 0.2}
        />
        <p className={styles.heroSub}>
          {isReturn
            ? 'The network remembers you.'
            : 'A journey into the networked world. Est. ' + fakeHex(4)}
        </p>
      </div>

      {/* Articles */}
      <div className={styles.content}>
        <div className={styles.articleGrid}>
          {ARTICLES.map((art) => {
            const clicked = clickedArticles[art.id] || 0;
            return (
              <article
                key={art.id}
                className={`${styles.article} ${clicked > 0 ? styles.articleClicked : ''}`}
                onClick={() => handleArticleClick(art.id)}
              >
                <div className={styles.articleThumb}>{art.icon}</div>
                <div className={styles.articleBody}>
                  <div className={styles.articleTag}>{art.tag}</div>
                  <div className={styles.articleTitle}>
                    {clicked >= 2 && art.id === 'a3'
                      ? (isReturn ? 'We Saw You Last Time' : art.title)
                      : art.title}
                  </div>
                  <div className={styles.articleExcerpt}>
                    {clicked >= 3
                      ? 'There is a deeper layer. You can feel it now.'
                      : art.excerpt}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Comments */}
        <div className={styles.commentsBox}>
          <h3 className={styles.commentsTitle}>
            Comments{' '}
            <span className={styles.commentCount}>
              ({147 + state.totalClicks})
            </span>
          </h3>
          {COMMENTS.map((c, i) => (
            <div key={i} className={styles.comment}>
              <div className={styles.commentMeta}>
                <strong>{c.user}</strong>
                <span className={styles.commentTime}>{c.time}</span>
              </div>
              <div className={styles.commentText}>
                {i === 2 && isReturn ? `// run ${state.runCount} — you were here` : c.text}
              </div>
            </div>
          ))}

          {/* Hidden descent trigger */}
          {commentHint && (
            <div className={styles.hiddenHint} onClick={onDescend}>
              <span>» continue reading</span>
            </div>
          )}
          <span
            className={styles.deepLink}
            onClick={onDescend}
            title=""
          >
            · · ·
          </span>
        </div>
      </div>

      {/* Footer */}
      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} NETHERFIELD NETWORK</span>
        <span className={styles.footerSecret} onClick={onDescend}>
          [deeper]
        </span>
      </footer>
    </div>
  );
}
