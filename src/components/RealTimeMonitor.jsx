import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import DataTable from './DataTable';
import { Phone, PlayCircle, Pause } from 'lucide-react';
import moment from 'moment';

const initialQueueData = [
  {
    id: '1',
    callerNumber: '101',
    waitingTime: 120,
    assignedAgent: 'John Doe',
    status: 'Ringing',
  },
  {
    id: '2',
    callerNumber: '102',
    waitingTime: 80,
    assignedAgent: 'Jane Smith',
    status: 'Talking',
  },
  {
    id: '3',
    callerNumber: '103',
    waitingTime: 150,
    assignedAgent: 'Alice Cooper',
    status: 'On Hold',
  },
  {
    id: '4',
    callerNumber: '104',
    waitingTime: 200,
    assignedAgent: 'Bob Dylan',
    status: 'Ringing',
  },
];

export default function RealTimeMonitor() {
  const [queueData, setQueueData] = useState(initialQueueData);

  useEffect(() => {
    const interval = setInterval(() => {
      setQueueData((prev) =>
        prev.map((item) => {
          if (item.status === 'Ringing') {
            return { ...item, waitingTime: item.waitingTime + 1 };
          }
          return item;
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const columns = useMemo(
    () => [
      { header: 'Caller Number', accessorKey: 'callerNumber' },
      {
        header: 'Waiting Time',
        accessorKey: 'waitingTime',
        cell: ({ row }) => formatTime(row.original.waitingTime),
      },
      { header: 'Assigned Agent', accessorKey: 'assignedAgent' },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => {
          const status = row.original.status;
          const colorMap = {
            Ringing: 'bg-blue-500',
            Talking: 'bg-green-500',
            'On Hold': 'bg-yellow-500',
          };
          const IconMap = {
            Ringing: Phone,
            Talking: PlayCircle,
            'On Hold': Pause,
          };
          const ColorIcon = IconMap[status] || Phone;
          const colorClass = colorMap[status] || 'bg-gray-500';
          return (
            <Tooltip>
              <TooltipTrigger>
                <Badge className={`${colorClass} text-white`}>
                  <ColorIcon className="w-4 h-4 mr-1" /> {status}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>{status}</TooltipContent>
            </Tooltip>
          );
        },
      },
    ],
    []
  );

  return (
    <TooltipProvider>
      <>
        <h1 className="text-2xl font-semibold text-foreground mb-6">Realtime Monitor</h1>

        <Card className="shadow-md">
          <CardContent className="p-6">
            <DataTable data={queueData} columns={columns} />
          </CardContent>
        </Card>
      </>
    </TooltipProvider>
  );
}
