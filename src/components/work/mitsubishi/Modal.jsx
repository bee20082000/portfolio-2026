import WorkModalLayout from '../shared/WorkModalLayout';

const data = {
  title: 'Mitsubishi',
  category: 'Key Visual, Automotive',
  client: 'Mitsubishi Motors Vietnam',
  timeline: '2026',
  challenge: 'Delivering a sleek, high-impact visual campaign for Mitsubishi that highlights engineering precision, rugged capability, and modern driving lifestyle.',
  strategy1: 'Designed dramatic lighting compositions, dynamic typographic hierarchy, and bold automotive key visuals tailored for both digital launches and high-visibility placements.',
  accent: '#CC0000',
};

const placeholderCell = (span, ratio = '16 / 9') => ({
  gridColumn: `span ${span}`,
  borderRadius: '8px',
  overflow: 'hidden',
  aspectRatio: ratio,
  background: 'linear-gradient(135deg, #FEE2E2 0%, #FCA5A5 100%)',
  border: '1px dashed rgba(17, 17, 17, 0.18)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  color: '#7F1D1D',
  fontSize: '0.95rem',
  textAlign: 'center',
});

export default function MitsubishiModal() {
  return (
    <WorkModalLayout data={data}>
      {/* Drop WebP / MP4 assets into /public/asset/images/mitsubishi/ and replace these slots */}
      <div style={placeholderCell(12, '21 / 9')}>
        Mitsubishi — Hero Key Visual (place asset in /public/asset/images/mitsubishi/)
      </div>
      <div style={placeholderCell(6, '4 / 3')}>
        Mitsubishi — Campaign Visual 01
      </div>
      <div style={placeholderCell(6, '4 / 3')}>
        Mitsubishi — Campaign Visual 02
      </div>
    </WorkModalLayout>
  );
}
