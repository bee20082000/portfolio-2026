import { useRef, useState, useCallback, useEffect } from 'react';
import { PROJECT_CHANNELS } from './tvChannels';
import styles from './RetroTVExperience.module.css';

/**
 * Draggable taped sticky note listing all TV channels.
 * Pure typing game mode: clicking a row playfully hints to dial that code on the remote!
 */
export default function ChannelGuideNote({
  isOpen,
  onClose,
  currentCode,
  watchedCodes,
  onHintDial,
}) {
  const noteRef = useRef(null);
  const dragStateRef = useRef(null);
  const [pos, setPos] = useState({ x: 36, y: 84 });
  const [isDragging, setIsDragging] = useState(false);
  const [hintCode, setHintCode] = useState(null);
  const hintTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, []);

  const handlePointerDown = useCallback((e) => {
    // Allow dragging from the tape or note header (ignore close button clicks)
    if (e.target.closest('button')) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
    };
    setIsDragging(true);
  }, [pos.x, pos.y]);

  const handlePointerMove = useCallback((e) => {
    if (!dragStateRef.current) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;

    const noteW = noteRef.current?.offsetWidth || 280;
    const noteH = noteRef.current?.offsetHeight || 420;
    const maxX = Math.max(12, window.innerWidth - noteW - 12);
    const maxY = Math.max(12, window.innerHeight - noteH - 12);

    setPos({
      x: Math.min(maxX, Math.max(12, dragStateRef.current.originX + dx)),
      y: Math.min(maxY, Math.max(12, dragStateRef.current.originY + dy)),
    });
  }, []);

  const handlePointerUp = useCallback((e) => {
    if (!dragStateRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}
    dragStateRef.current = null;
    setIsDragging(false);
  }, []);

  const triggerRowHint = (code) => {
    setHintCode(code);
    if (onHintDial) onHintDial(code);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => setHintCode(null), 1600);
  };

  if (!isOpen) return null;

  const watchedProjectCount = PROJECT_CHANNELS.filter((c) => watchedCodes.has(c.code)).length;

  return (
    <aside
      ref={noteRef}
      className={`${styles['sticky-note']} ${isDragging ? styles['sticky-note-dragging'] : ''}`}
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${isDragging ? '0deg' : '-1.4deg'})`,
      }}
      aria-label="TV Channel Guide Sticky Note"
    >
      {/* Translucent masking tape at top */}
      <div
        className={styles['note-tape']}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        title="Drag note"
      />

      {/* Draggable Header */}
      <div
        className={styles['note-header']}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div>
          <div className={styles['note-title']}>TV GUIDE</div>
          <div className={styles['note-sub']}>
            DRAG ME · {watchedProjectCount}/{PROJECT_CHANNELS.length} TUNED
          </div>
        </div>
        <button
          type="button"
          className={styles['note-close']}
          onClick={onClose}
          aria-label="Hide TV Guide"
        >
          ✕
        </button>
      </div>

      {/* Hint banner when user clicks a row instead of typing */}
      <div className={styles['note-hint']}>
        {hintCode
          ? `Dial "${hintCode}" on the remote or keyboard!`
          : 'Punch 2 digits on remote or keyboard (0–9)'}
      </div>

      {/* Channel List */}
      <div className={styles['note-list']}>
        <div
          className={`${styles['note-row']} ${currentCode === '00' ? styles['note-row-active'] : ''}`}
          onClick={() => triggerRowHint('00')}
        >
          <span className={styles['note-code']}>00</span>
          <span className={styles['note-name']}>HOME BUMPER</span>
          <span className={styles['note-check']}>{currentCode === '00' ? '●' : ''}</span>
        </div>

        {PROJECT_CHANNELS.map((ch) => {
          const isCurrent = currentCode === ch.code;
          const isWatched = watchedCodes.has(ch.code);
          return (
            <div
              key={ch.code}
              className={`${styles['note-row']} ${isCurrent ? styles['note-row-active'] : ''} ${isWatched ? styles['note-row-watched'] : ''}`}
              onClick={() => triggerRowHint(ch.code)}
            >
              <span className={styles['note-code']}>{ch.code}</span>
              <span className={styles['note-name']}>{ch.work.name}</span>
              <span className={styles['note-check']}>
                {isCurrent ? '▶' : isWatched ? '✓' : ''}
              </span>
            </div>
          );
        })}

        <div className={styles['note-divider']} />

        <div
          className={`${styles['note-row']} ${currentCode === '98' ? styles['note-row-active'] : ''}`}
          onClick={() => triggerRowHint('98')}
        >
          <span className={styles['note-code']}>98</span>
          <span className={styles['note-name']}>ABOUT ME</span>
          <span className={styles['note-check']}>{watchedCodes.has('98') ? '✓' : ''}</span>
        </div>

        <div
          className={`${styles['note-row']} ${currentCode === '99' ? styles['note-row-active'] : ''}`}
          onClick={() => triggerRowHint('99')}
        >
          <span className={styles['note-code']}>99</span>
          <span className={styles['note-name']}>CONTACT HOTLINE</span>
          <span className={styles['note-check']}>{watchedCodes.has('99') ? '✓' : ''}</span>
        </div>

        <div className={styles['note-secret']}>??? Try secret channels (42, 88)</div>
      </div>
    </aside>
  );
}
