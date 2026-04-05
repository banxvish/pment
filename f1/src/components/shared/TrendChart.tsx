import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

interface TrendChartProps {
  data: number[];
}

const TrendChart = ({ data }: TrendChartProps) => {
  const chartData = data.map((value, i) => ({ week: `Week ${i + 1}`, score: value }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(217, 91%, 53%)" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(217, 91%, 53%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="week" tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }} axisLine={false} tickLine={false} domain={[30, 80]} />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(220, 33%, 11%)",
            border: "1px solid hsl(217, 19%, 17%)",
            borderRadius: 4,
            color: "hsl(210, 20%, 98%)",
            fontSize: 12,
          }}
        />
        <Area type="monotone" dataKey="score" stroke="hsl(217, 91%, 53%)" fill="url(#trendGradient)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default TrendChart;
