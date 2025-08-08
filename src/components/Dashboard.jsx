import {
  LayoutDashboard,
  Phone,
  FileText,
  PhoneCall,
  Users,
  Settings,
  BarChart,
  PhoneIncoming,
  PhoneForwarded,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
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
} from 'chart.js';
import { useState, useEffect } from 'react';

// Register necessary chart components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

// Dummy data for stats
const statsData = [
  { label: 'Total Extensions', value: 45, icon: <Users className="w-5 h-5 text-primary" /> },
  { label: 'Active Calls', value: 8, icon: <PhoneCall className="w-5 h-5 text-primary" /> },
  { label: 'Queued Calls', value: 3, icon: <PhoneForwarded className="w-5 h-5 text-primary" /> },
  { label: 'Missed Calls', value: 12, icon: <PhoneIncoming className="w-5 h-5 text-primary" /> },
];

// Dummy data for top extensions
const extensionsData = [
  { number: '101', name: 'John Doe', department: 'Sales', status: 'Active' },
  { number: '102', name: 'Jane Smith', department: 'Support', status: 'Inactive' },
  { number: '103', name: 'Alice Cooper', department: 'IT', status: 'Active' },
  { number: '104', name: 'Bob Dylan', department: 'HR', status: 'Active' },
  { number: '105', name: 'Charlie Brown', department: 'Admin', status: 'Inactive' },
];

// Chart data for Calls per Hour Today
const chartData = {
  labels: [
    '12 AM',
    '1 AM',
    '2 AM',
    '3 AM',
    '4 AM',
    '5 AM',
    '6 AM',
    '7 AM',
    '8 AM',
    '9 AM',
    '10 AM',
    '11 AM',
    '12 PM',
    '1 PM',
    '2 PM',
    '3 PM',
    '4 PM',
    '5 PM',
    '6 PM',
    '7 PM',
    '8 PM',
    '9 PM',
    '10 PM',
    '11 PM',
  ],
  datasets: [
    {
      label: 'Calls per Hour',
      data: [
        5,
        12,
        8,
        7,
        10,
        9, // 12 AM - 5 AM (low activity)
        15,
        22,
        35,
        45,
        38,
        42, // 6 AM - 11 AM (morning rush)
        48,
        52,
        46,
        41,
        39,
        44, // 12 PM - 5 PM (business hours)
        38,
        33,
        28,
        25,
        18,
        11, // 6 PM - 11 PM (evening decline)
      ],
      borderColor: 'rgba(75, 192, 192, 1)',
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
      borderWidth: 2,
      tension: 0.3,
      pointRadius: 4,
      pointBackgroundColor: 'rgba(75, 192, 192, 1)',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
    },
  ],
};

export default function Dashboard() {
  return (
    <>
      {/* Top Stats */}
      <h1 className="text-2xl font-semibold text-foreground mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {statsData.map((stat) => (
          <Card key={stat.label} className="overflow-hidden border-l-4 border-l-primary">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <h2 className="text-3xl font-bold mt-2">{stat.value}</h2>
                </div>
                <div className="bg-primary/10 p-3 rounded-lg">{stat.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-6 w-full">
        {/* Calls per Hour Chart */}
        <Card className="md:w-2/3 w-full">
          <CardHeader>
            <CardTitle>
              <BarChart className="inline-block mr-2 w-5 h-5 text-primary" />
              Calls per Hour Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-auto w-full">
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true, // <<< Key for full width/height!
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 2 } },
                    x: { grid: { display: false } },
                  },
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Top 5 Extensions Table */}
        <Card className="md:w-1/3 w-full h-fit">
          <CardHeader>
            <CardTitle>
              <Phone className="inline-block mr-2 w-5 h-5 text-primary" />
              Top 5 Extensions by Calls
            </CardTitle>
          </CardHeader>
          <CardContent className="px-1">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Extension</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {extensionsData.map((ext) => (
                  <TableRow key={ext.number}>
                    <TableCell>{ext.number}</TableCell>
                    <TableCell>{ext.name}</TableCell>
                    <TableCell>{ext.department}</TableCell>
                    <TableCell>
                      <Badge variant={ext.status === 'Active' ? 'default' : 'destructive'}>{ext.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
