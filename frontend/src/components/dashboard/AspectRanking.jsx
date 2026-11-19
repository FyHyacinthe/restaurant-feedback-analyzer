import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Card, CardTitle } from '../ui/Card';
import { COLORS } from '../../lib/chart';

export default function AspectRanking({ title, description, Icon, iconClass, color, rows }) {
  const summary = `${title} : ${rows.map((r) => `${r.label} ${r.value}`).join(', ')}`;
  return (
    <Card>
      <div className="flex items-center gap-2">
        <Icon size={18} className={iconClass} aria-hidden="true" />
        <CardTitle>{title}</CardTitle>
      </div>
      <p className="mt-1 text-sm text-muted">{description}</p>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Aucun aspect à afficher pour le moment.</p>
      ) : (
        <div role="img" aria-label={summary} className="mt-4">
          <ResponsiveContainer width="100%" height={rows.length * 38 + 8}>
            <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 28, bottom: 0, left: 0 }}>
              <XAxis type="number" hide domain={[0, 'dataMax']} />
              <YAxis
                type="category"
                dataKey="label"
                width={136}
                tickLine={false}
                axisLine={false}
                tick={{ fill: COLORS.ink, fontSize: 14 }}
              />
              <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} barSize={18} isAnimationActive={false}>
                <LabelList
                  dataKey="value"
                  position="right"
                  style={{ fill: COLORS.ink, fontSize: 13, fontWeight: 600 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
