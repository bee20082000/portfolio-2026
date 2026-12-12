import { Children, cloneElement, isValidElement, useRef, useState, useCallback } from 'react';
import ImageLightbox from './ImageLightbox';
import './WorkModalLayout.css';

export default function WorkModalLayout({ data, customPills, children }) {
  const containerRef = useRef(null);
  const gridRef = useRef(null);
  const [lightboxImages, setLightboxImages] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const handleGridClick = useCallback((e) => {
    const clickedImg = e.target.closest('img');
    if (!clickedImg || !gridRef.current) return;
    const allImgs = Array.from(gridRef.current.querySelectorAll('img')).filter(
      (imgEl) => imgEl.getAttribute('src')
    );
    const idx = allImgs.indexOf(clickedImg);
    if (idx === -1) return;
    setLightboxImages(
      allImgs.map((imgEl) => ({
        src: imgEl.getAttribute('src'),
        alt: imgEl.getAttribute('alt') || imgEl.getAttribute('title') || data.title,
      }))
    );
    setLightboxIndex(idx);
  }, [data.title]);

  const pills = customPills || [
    {
      label: data.category || data.role || 'Project',
      bg: '#A0FF81',
      color: '#000000',
    }
  ];

  const pillStyle = (bg, color) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: bg,
    color,
    padding: '8px 12px',
    borderRadius: '99px',
    fontSize: '1rem',
    fontWeight: '400',
    lineHeight: '1.1em',
    letterSpacing: '0em',
    zIndex: 1,
  });

  const pillStyle2 = () => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f39bffff',
    color: '#000000',
    padding: '8px 12px',
    borderRadius: '99px',
    fontSize: '1rem',
    fontWeight: '400',
    lineHeight: '1.1em',
    letterSpacing: '0em',
    zIndex: 1,
  });

  const bodyTextStyle = {
    fontSize: '1rem',
    color: 'var(--text2, #55555C)',
    margin: 0,
    fontWeight: '400',
    lineHeight: '1.2em',
    letterSpacing: '0em',
    textAlign: 'justify',
    hyphens: 'auto',
  };

  const contextText = data.challenge;
  const approachText = data.strategy1;

  // Process children to inject the dynamic border radius span variable and animation class
  const enhancedChildren = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;

    const gridColumn = child.props.style?.gridColumn || '';
    const match = gridColumn.match(/span\s+(\d+)/);
    const span = match ? parseInt(match[1], 10) : 12;

    const newStyle = {
      ...child.props.style,
      '--item-span': span,
    };

    const existingClassName = child.props.className || '';
    const newClassName = `${existingClassName} modal-bento-item work-modal-bento-item`.trim();

    return cloneElement(child, {
      style: newStyle,
      className: newClassName,
    });
  });

  return (
    <div
      ref={containerRef}
      className="work-modal-root"
      style={{
        '--project-accent': data.accent || '#FFD269',
        margin: '0 auto',
        color: 'var(--text, #111111)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        minHeight: '100vh',
        boxSizing: 'border-box',
        padding: '0 24px 40px 24px',
      }}
    >
      {/* --- HEADER SECTION — 12-col grid --- */}
      <div
        className="modal-animate-el work-modal-header"
        style={{
          width: '100%',
          maxWidth: '87.5rem',
          marginBottom: '50px',
        }}
      >
        {/* Title */}
        <h1
          className="work-modal-title"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            flexWrap: 'nowrap',
            width: '100%',
            textAlign: 'left',
            fontFamily: "'Maroni Condensed'",
            fontSize: 'clamp(6.25rem, 10vw, 8.75rem)',
            fontWeight: '400',
            lineHeight: '0.9',
            letterSpacing: '0em',
            color: 'var(--text, #111111)',
            textTransform: 'uppercase',
            margin: 0,
            maxWidth: '100%',
            zIndex: 1,
          }}
        >
          {data.title}
        </h1>

        {/* Year and Category Pills */}
        <div className="work-modal-pills" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {data.timeline && (
            <div style={pillStyle2()}>
              {data.timeline}
            </div>
          )}
          {pills.map((pill) => (
            <div key={pill.label} style={pillStyle(pill.bg, pill.color)}>
              {data.category || pill.label}
            </div>
          ))}
        </div>


        {/* Challenge/Context */}
        <div className="work-modal-challenge">
          {typeof contextText === 'string' ? (
            <p style={bodyTextStyle}>{contextText}</p>
          ) : (
            <div style={bodyTextStyle}>{contextText}</div>
          )}
        </div>


        {/* Approach */}
        <div className="work-modal-approach" style={{ marginTop: '10px' }}>
          {typeof approachText === 'string' ? (
            <p style={bodyTextStyle}>{approachText}</p>
          ) : (
            <div style={bodyTextStyle}>{approachText}</div>
          )}
        </div>

        {/* Retro Comic Stacked Credits (shown only in Retro/TV Mode, hidden in Minimal View) */}
        <div className="work-modal-comic-credits">
          <div className="comic-credit-item">
            <span className="comic-credit-label">Type</span>
            <span className="comic-credit-value">{(data.category || 'Creative Project').toUpperCase()}</span>
          </div>
          <div className="comic-credit-item">
            <span className="comic-credit-label">Role</span>
            <span className="comic-credit-value">{(data.role || 'Art Director, Designer').toUpperCase()}</span>
          </div>
          {data.timeline && (
            <div className="comic-credit-item">
              <span className="comic-credit-label">Completed</span>
              <span className="comic-credit-value">{data.timeline}</span>
            </div>
          )}
        </div>
      </div>

      {/* --- GRID CONTAINER --- */}
      <div className="work-modal-grid" ref={gridRef} onClick={handleGridClick}>
        {enhancedChildren}

        {/* Spacer to absorb parent padding with generous easing room at the bottom */}
        <div style={{ gridColumn: 'span 12', height: '10px' }}></div>
      </div>

      {/* Smooth Lightbox for modal images */}
      <ImageLightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
}
