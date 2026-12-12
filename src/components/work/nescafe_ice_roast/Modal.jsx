import WorkModalLayout from '../shared/WorkModalLayout';

const data = {
  title: 'Nescafé Ice Roast',
  category: 'Key Visual, Packaging',
  client: 'Nescafé Vietnam (Nestlé)',
  timeline: '2026',
  challenge: 'Launching Nescafé Ice Roast with a crisp, refreshing visual identity that immediately communicates cold-soluble convenience and bold roasted aroma to young urban coffee drinkers.',
  strategy1: 'Built an icy, high-energy visual language pairing crystalline ice textures, deep coffee tones, and dynamic splash compositions across hero key visuals and social rollouts.',
  accent: '#0EA5E9',
};

const placeholderCell = (span, ratio = '16 / 9') => ({
  gridColumn: `span ${span}`,
  borderRadius: '8px',
  overflow: 'hidden',
  aspectRatio: ratio,
  background: 'linear-gradient(135deg, #E0F2FE 0%, #7DD3FC 100%)',
  border: '1px dashed rgba(17, 17, 17, 0.18)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  color: '#0C4A6E',
  fontSize: '0.95rem',
  textAlign: 'center',
});

export default function NescafeIceRoastModal() {
  return (
    <WorkModalLayout data={data}>
      {/* Drop WebP / MP4 assets into /public/asset/images/nescafe-ice-roast/ and replace these slots */}
      <div style={placeholderCell(12, '21 / 9')}>
        Nescafé Ice Roast — Hero Key Visual (place asset in /public/asset/images/nescafe-ice-roast/)
      </div>
      <div style={placeholderCell(6, '4 / 3')}>
        Nescafé Ice Roast — Packaging &amp; KV Detail 01
      </div>
      <div style={placeholderCell(6, '4 / 3')}>
        Nescafé Ice Roast — Social &amp; Motion Detail 02
      </div>
    </WorkModalLayout>
  );
}
