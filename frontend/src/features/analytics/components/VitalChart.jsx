import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card.jsx';

const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

// Reads the actual CSS variable so the chart line matches the design
// system's primary color in both light and dark mode, rather than a
// hardcoded hex that would look wrong in dark mode.
const getPrimaryColor = () => {
  if (typeof window === 'undefined') return '#0d9488';
  const hsl = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
  return hsl ? `hsl(${hsl})` : '#0d9488';
};

const VitalChart = ({ title, data, unit, isBloodPressure = false }) => {
  const primary = getPrimaryColor();
  const chartData = data.map((d) => ({ ...d, dateLabel: fmtDate(d.date) }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground py-10 text-center">No readings logged yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="dateLabel" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" unit={unit ? ` ${unit}` : ''} />
              <Tooltip
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 13 }}
              />
              {isBloodPressure ? (
                <>
                  <Line type="monotone" dataKey="systolic" stroke={primary} strokeWidth={2} dot={{ r: 3 }} name="Systolic" />
                  <Line type="monotone" dataKey="diastolic" stroke="hsl(var(--warning))" strokeWidth={2} dot={{ r: 3 }} name="Diastolic" />
                </>
              ) : (
                <Line type="monotone" dataKey="value" stroke={primary} strokeWidth={2} dot={{ r: 3 }} name={title} />
              )}
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default VitalChart;
