import WorkModalLayout from '../shared/WorkModalLayout';

const data = {
  title: 'Nutifood',
  category: 'Branding, Campaign',
  client: 'Nutifood Vietnam',
  timeline: '2026',
  challenge: 'Elevating Nutifood’s campaign visuals to feel modern, trustworthy, and emotionally resonant for Vietnamese families across digital and OOH channels.',
  strategy1: 'Created a clean, warm visual architecture balancing nutritional clarity with vibrant lifestyle storytelling and cohesive packaging presentation.',
  accent: '#00A859',
};

const placeholderCell = (span, ratio = '16 / 9') => ({
  gridColumn: `span ${span}`,
  borderRadius: '8px',
  overflow: 'hidden',
  aspectRatio: ratio,
  background: 'linear-gradient(135deg, #DCFCE7 0%, #86EFAC 100%)',
  border: '1px dashed rgba(17, 17, 17, 0.18)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  color: '#14532D',
  fontSize: '0.95rem',
  textAlign: 'center',
});

export default function NutifoodModal() {
  return (
    <WorkModalLayout data={data}>
      {/* Drop WebP / MP4 assets into /public/asset/images/nutifood/ and replace these slots */}
      <div style={placeholderCell(12, '21 / 9')}>
        Nutifood — Hero Key Visual (place asset in /public/asset/images/nutifood/)
      </div>
      <div style={placeholderCell(6, '4 / 3')}>
        Nutifood — Campaign Visual 01
      </div>
      <div style={placeholderCell(6, '4 / 3')}>
        Nutifood — Campaign Visual 02
      </div>
    </WorkModalLayout>
  );
}
