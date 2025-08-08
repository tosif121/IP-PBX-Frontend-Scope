import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Pencil, Trash, PlayCircle, Plus } from 'lucide-react';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import DataTable from './DataTable';
import toast from 'react-hot-toast';
import DateRangePicker from './DateRangePicker';
import moment from 'moment';
import AudioPlayer from './AudioPlayer';

const initialReportsData = [
  {
    id: '1',
    date: '2025-08-01 09:15:00',
    callerNumber: '101',
    calleeNumber: '102',
    duration: '00:03:45',
    status: 'Completed',
    callType: 'Inbound',
    recordingAvailable: true,
    recordingUrl: '/recording/1.wav',
    department: 'Sales',
    extension: '101',
  },
  {
    id: '2',
    date: '2025-08-01 10:10:00',
    callerNumber: '103',
    calleeNumber: '104',
    duration: '00:02:00',
    status: 'Missed',
    callType: 'Outbound',
    recordingAvailable: false,
    department: 'Support',
    extension: '102',
  },
  // More dummy data...
];

export default function Reports() {
  const [filters, setFilters] = useState({
    department: '',
    extension: '',
    callType: '',
  });
  const [startDate, setStartDate] = useState(moment().subtract(24, 'hours').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(moment().format('YYYY-MM-DD'));
  const [reportsData, setReportsData] = useState(initialReportsData);
  const [isAudioPlayerOpen, setIsAudioPlayerOpen] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [bridgeId, setBridgeId] = useState('');

  const handleDateRangeChange = ([newStart, newEnd]) => {
    setStartDate(newStart);
    setEndDate(newEnd);
  };

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const applyFilters = () => {
    let filteredData = initialReportsData;

    if (startDate && endDate) {
      filteredData = filteredData.filter((data) => {
        const date = moment(data.date, 'YYYY-MM-DD HH:mm:ss').toDate();
        const fromDate = moment(startDate, 'YYYY-MM-DD').toDate();
        const toDate = moment(endDate, 'YYYY-MM-DD').toDate();
        return date >= fromDate && date <= toDate;
      });
    }

    if (filters.department) {
      filteredData = filteredData.filter((data) => data.department === filters.department);
    }

    if (filters.extension) {
      filteredData = filteredData.filter((data) => data.extension === filters.extension);
    }

    if (filters.callType) {
      filteredData = filteredData.filter((data) => data.callType === filters.callType);
    }

    setReportsData(filteredData);
  };

  const handleRecordingClick = (url, id) => {
    setAudioUrl(url);
    setBridgeId(id);
    setIsAudioPlayerOpen(true);
  };

  const columns = useMemo(
    () => [
      {
        header: 'Date/Time',
        accessorKey: 'date',
        cell: ({ row }) => moment(row.original.date).format('DD MMM YYYY, hh:mm:ss A'),
      },
      { header: 'Caller Number', accessorKey: 'callerNumber' },
      { header: 'Callee Number', accessorKey: 'calleeNumber' },
      { header: 'Duration', accessorKey: 'duration' },
      { header: 'Status', accessorKey: 'status' },
      {
        header: 'Recording Playback',
        cell: ({ row }) => (
          <Tooltip>
            <TooltipTrigger>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary"
                onClick={() => {
                  if (row.original.recordingAvailable) {
                    handleRecordingClick(row.original.recordingUrl, row.original.id);
                  } else {
                    toast.error('Recording not available.');
                  }
                }}
              >
                <PlayCircle className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Play Recording</TooltipContent>
          </Tooltip>
        ),
      },
    ],
    []
  );

  return (
    <TooltipProvider>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground mb-6">Reports</h1>

        {/* Filter Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <DateRangePicker
                key={`${startDate}-${endDate}`}
                onDateChange={handleDateRangeChange}
                initialStartDate={startDate}
                initialEndDate={endDate}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Select value={filters.department} onValueChange={(value) => handleFilterChange('department', value)}>
                <SelectTrigger id="department">
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Support">Support</SelectItem>
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="extension">Extension</Label>
              <Input
                id="extension"
                type="text"
                value={filters.extension}
                onChange={(e) => handleFilterChange('extension', e.target.value)}
                placeholder="Enter Extension"
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="callType">Call Type</Label>
              <Select value={filters.callType} onValueChange={(value) => handleFilterChange('callType', value)}>
                <SelectTrigger id="callType">
                  <SelectValue placeholder="Select Call Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Inbound">Inbound</SelectItem>
                  <SelectItem value="Outbound">Outbound</SelectItem>
                  <SelectItem value="Missed">Missed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={applyFilters} variant="default" size="sm">
            Apply Filters
          </Button>
        </div>

        {/* Data Table */}
        <Card className="shadow-md">
          <CardContent className="p-6">
            <DataTable data={reportsData} columns={columns} />
          </CardContent>
        </Card>
      </div>

      {/* Audio Player Dialog */}
      <AudioPlayer
        audioUrl={audioUrl}
        bridgeId={bridgeId}
        isOpen={isAudioPlayerOpen}
        onClose={() => setIsAudioPlayerOpen(false)}
      />
    </TooltipProvider>
  );
}
