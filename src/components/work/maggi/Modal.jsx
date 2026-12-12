import WorkModalLayout from '../shared/WorkModalLayout';

const data = {
  title: 'Maggi',
  category: 'Key Visual, Campaign',
  client: 'Maggi Vietnam (Nestlé)',
  timeline: '2026',
  challenge: 'Crafting a vibrant, appetizing campaign identity for Maggi that stands out across digital and retail touchpoints while celebrating everyday Vietnamese home cooking.',
  strategy1: 'Developed a bold, high-contrast key visual system combining rich food photography, iconic brand yellow-and-red cues, and modular social assets ready for multi-channel rollout.',
  accent: '#FFD100',
};

const placeholderCell = (span, label, ratio = '16 / 9') => ({
  gridColumn: `span ${span}`,
  borderRadius: '8px',
  overflow: 'hidden',
  aspectRatio: ratio,
  background: 'linear-gradient(135deg, #FFF7CC 0%, #FFE066 100%)',
  border: '1px dashed rgba(17, 17, 17, 0.18)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  color: '#111111',
  fontSize: '0.95rem',
  textAlign: 'center',
});

export default function MaggiModal() {
  return (
    <WorkModalLayout data={data}>
      {/* Drop WebP / MP4 assets into /public/asset/images/maggi/ and replace these slots */}
      <div style={placeholderCell(12, 'Hero Key Visual', '21 / 9')}>
        Maggi — Hero Key Visual (place asset in /public/asset/images/maggi/)
      </div>
      <div style={placeholderCell(6, 'Campaign Asset 01', '4 / 3')}>
        Maggi — Campaign Asset 01
      </div>
      <div style={placeholderCell(6, 'Campaign Asset 02', '4 / 3')}>
        Maggi — Campaign Asset 02
      </div>
    </WorkModalLayout>
  );
}
