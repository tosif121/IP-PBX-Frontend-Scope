import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Clock, User, PhoneOff, PhoneCall, Coffee } from 'lucide-react';
import DataTable from './DataTable'; // Reuse your existing DataTable component
import moment from 'moment';

// Dummy initial agent data
const initialAgentData = [
  { agentName: 'John Doe', extension: '101', status: 'Idle', currentCallDuration: 0 },
  { agentName: 'Jane Smith', extension: '102', status: 'Talking', currentCallDuration: 0 },
  { agentName: 'Alice Cooper', extension: '103', status: 'On Break', currentCallDuration: 0 },
  { agentName: 'Bob Dylan', extension: '104', status: 'Talking', currentCallDuration: 0 },
  { agentName: 'Charlie Brown', extension: '105', status: 'Idle', currentCallDuration: 0 },
  // Add more dummy agents as needed
];

export default function AgentStatusBoard() {
  const [agentData, setAgentData] = useState(initialAgentData);

  // Simulate realtime updates (e.g., duration increments for 'Talking' agents, random status changes)
  useEffect(() => {
    const interval = setInterval(() => {
      setAgentData((prevData) =>
        prevData.map((agent) => {
          let newDuration = agent.currentCallDuration;
          let newStatus = agent.status;

          if (newStatus === 'Talking') {
            newDuration += 1; // Increment duration every second
          }

          // Randomly simulate status change (for demo purposes)
          if (Math.random() > 0.9) {
            const statuses = ['Idle', 'Talking', 'On Break'];
            newStatus = statuses[Math.floor(Math.random() * statuses.length)];
            newDuration = newStatus === 'Talking' ? 0 : newDuration; // Reset duration if not talking
          }

          return { ...agent, status: newStatus, currentCallDuration: newDuration };
        })
      );
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, []);

  // Format duration (seconds to MM:SS)
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const columns = useMemo(
    () => [
      { header: 'Agent Name', accessorKey: 'agentName' },
      { header: 'Extension', accessorKey: 'extension' },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => {
          const status = row.original.status;
          const colorMap = {
            Idle: 'bg-green-500',
            Talking: 'bg-blue-500',
            'On Break': 'bg-yellow-500',
          };
          const IconMap = {
            Idle: PhoneOff,
            Talking: PhoneCall,
            'On Break': Coffee,
          };
          const color = colorMap[status] || 'bg-gray-500';
          const Icon = IconMap[status] || User;
          return (
            <Tooltip>
              <TooltipTrigger>
                <Badge className={`${color} text-white`}>
                  <Icon className="w-4 h-4 mr-1" /> {status}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>{status}</TooltipContent>
            </Tooltip>
          );
        },
      },
      {
        header: 'Current Call Duration',
        accessorKey: 'currentCallDuration',
        cell: ({ row }) =>
          row.original.status === 'Talking' ? (
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1 text-blue-500" />
              {formatDuration(row.original.currentCallDuration)}
            </div>
          ) : (
            'N/A'
          ),
      },
    ],
    []
  );

  return (
    <TooltipProvider>
      <>
        <h1 className="text-2xl font-semibold text-foreground mb-6">Agent Status Board</h1>

        <Card className="shadow-md">
          <CardContent className="p-6">
            <DataTable data={agentData} columns={columns} />
          </CardContent>
        </Card>
      </>
    </TooltipProvider>
  );
}
