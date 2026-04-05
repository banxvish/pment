import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from "recharts";

interface SkillRadarProps {
  studentData: Record<string, number>;
  benchmarkData?: Record<string, number>;
}

const labelMap: Record<string, string> = {
  aptitude: "Aptitude",
  dsa: "DSA",
  communication: "Communication",
  resume: "Resume ATS",
  interview: "Interview Confidence",
  domain: "Domain Knowledge",
};

const defaultBenchmark = { aptitude: 75, dsa: 70, communication: 72, resume: 70, interview: 75, domain: 68 };

const SkillRadar = ({ studentData, benchmarkData = defaultBenchmark }: SkillRadarProps) => {
  const data = Object.keys(labelMap).map((key) => ({
    subject: labelMap[key],
    student: studentData[key] || 0,
    benchmark: benchmarkData[key] || 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data} outerRadius="70%">
        <PolarGrid stroke="hsl(217, 19%, 17%)" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }} />
        <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
        <Radar name="You" dataKey="student" stroke="hsl(217, 91%, 53%)" fill="#2563EB" fillOpacity={0.3} />
        <Radar name="Benchmark" dataKey="benchmark" stroke="hsl(220, 9%, 46%)" fill="none" strokeDasharray="4 4" />
        <Legend wrapperStyle={{ fontSize: 12, color: "hsl(220, 9%, 46%)" }} />
      </RadarChart>
    </ResponsiveContainer>
  );
};

export default SkillRadar;
