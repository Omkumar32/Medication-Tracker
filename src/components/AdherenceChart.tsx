'use client';

import { useMedicationStore } from '@/store/useMedicationStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { format, subDays } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export function AdherenceChart() {
  const { doseRecords } = useMedicationStore();

  // Generate data for the last 30 days
  const days = 30;
  const labels: string[] = [];
  const adherenceData: number[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const dayRecords = doseRecords.filter((record) => {
      const recordDate = new Date(record.scheduledTime);
      return recordDate >= dayStart && recordDate <= dayEnd;
    });

    const takenCount = dayRecords.filter((r) => r.status === 'taken').length;
    const adherence = dayRecords.length > 0 ? (takenCount / dayRecords.length) * 100 : 0;

    labels.push(format(date, 'MMM dd'));
    adherenceData.push(adherence);
  }

  const data = {
    labels,
    datasets: [
      {
        label: 'Adherence Rate',
        data: adherenceData,
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            return `Adherence: ${context.parsed.y.toFixed(1)}%`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: function (value: any) {
            return value + '%';
          },
        },
      },
      x: {
        ticks: {
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Adherence Trends</CardTitle>
        <CardDescription>Your medication adherence over the last 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <Line data={data} options={options} />
        </div>
      </CardContent>
    </Card>
  );
}