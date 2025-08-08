import React, { useState, useMemo } from 'react';
import * as z from 'zod';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Pencil, Trash, Plus } from 'lucide-react';
import { TooltipProvider } from '@/components/ui/tooltip';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import DataTable from './DataTable';
import toast from 'react-hot-toast';

// Dummy data for extensions
const extensions = [
  { number: '101', name: 'John Doe' },
  { number: '102', name: 'Jane Smith' },
  { number: '103', name: 'Alice Cooper' },
  { number: '104', name: 'Bob Dylan' },
  { number: '105', name: 'Charlie Brown' },
  // More extensions...
];

// Initial departments data
const initialDepartments = [
  {
    name: 'Sales',
    number: '200',
    members: ['101', '106', '111'],
    routingStrategy: 'ring all',
    fallbackDestination: 'voicemail',
    routingRules: [
      { time: 'working hours', sourceDID: '', destination: 'department' },
      { time: 'after-hours', sourceDID: '', destination: 'voicemail' },
    ],
  },
  {
    name: 'Support',
    number: '201',
    members: ['102', '107', '112'],
    routingStrategy: 'sequential',
    fallbackDestination: 'extension',
    routingRules: [
      { time: 'working hours', sourceDID: '12345', destination: 'extension' },
      { time: 'after-hours', sourceDID: '', destination: 'IVR' },
    ],
  },
  // More departments...
];

// Zod schema for form validation
const formSchema = z.object({
  name: z.string().min(1, { message: 'Department Name is required' }),
  number: z.string().min(1, { message: 'Department Number is required' }),
  members: z.array(z.string()).min(1, { message: 'At least one member is required' }),
  routingStrategy: z.enum(['ring all', 'sequential', 'random'], { message: 'Routing Strategy is required' }),
  fallbackDestination: z.enum(['extension', 'IVR', 'voicemail'], { message: 'Fallback Destination is required' }),
  routingRules: z
    .array(
      z.object({
        time: z.enum(['working hours', 'after-hours'], { message: 'Time-based Rule is required' }),
        sourceDID: z.string().optional(),
        destination: z.enum(['department', 'extension', 'voicemail'], { message: 'Destination is required' }),
      })
    )
    .min(1, { message: 'At least one routing rule is required' }),
});

export default function DepartmentsManagement() {
  const [departments, setDepartments] = useState(initialDepartments);
  const [formData, setFormData] = useState({
    name: '',
    number: '',
    members: [],
    routingStrategy: '',
    fallbackDestination: '',
    routingRules: [{ time: '', sourceDID: '', destination: '' }],
  });
  const [errors, setErrors] = useState({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedRowToDelete, setSelectedRowToDelete] = useState(null);

  // Open Add Dialog
  const openAddDialog = () => {
    setFormData({
      name: '',
      number: '',
      members: [],
      routingStrategy: '',
      fallbackDestination: '',
      routingRules: [{ time: '', sourceDID: '', destination: '' }],
    });
    setErrors({});
    setIsEditMode(false);
    setIsDialogOpen(true);
  };

  // Open Edit Dialog
  const openEditDialog = (dept) => {
    setFormData(dept);
    setErrors({});
    setIsEditMode(true);
    setIsDialogOpen(true);
  };

  // Close Dialog
  const closeDialog = () => {
    setIsDialogOpen(false);
    setIsEditMode(false);
    setFormData({
      name: '',
      number: '',
      members: [],
      routingStrategy: '',
      fallbackDestination: '',
      routingRules: [{ time: '', sourceDID: '', destination: '' }],
    });
    setErrors({});
  };

  // Handle form submission
  const handleFormSubmit = (e) => {
    e.preventDefault();
    const validation = formSchema.safeParse(formData);

    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      setErrors(fieldErrors);
      return;
    }

    if (isEditMode) {
      setDepartments((prev) => prev.map((dept) => (dept.number === formData.number ? formData : dept)));
    } else {
      if (departments.find((dept) => dept.number === formData.number)) {
        setErrors({ number: ['Department number already exists.'] });
        return;
      }
      setDepartments((prev) => [...prev, formData]);
    }
    closeDialog();
  };

  // Handle delete
  const handleDelete = (number) => {
    setSelectedRowToDelete(number);
  };

  const confirmDelete = () => {
    setDepartments((prev) => prev.filter((dept) => dept.number !== selectedRowToDelete));
    toast.success('Department deleted successfully');
    setSelectedRowToDelete(null);
  };

  // Add Routing Rule
  const addRoutingRule = () => {
    setFormData((prev) => ({
      ...prev,
      routingRules: [...prev.routingRules, { time: '', sourceDID: '', destination: '' }],
    }));
  };

  // Update Routing Rule
  const updateRoutingRule = (index, field, value) => {
    const updatedRules = formData.routingRules.map((rule, i) => (i === index ? { ...rule, [field]: value } : rule));
    setFormData({ ...formData, routingRules: updatedRules });
  };

  // Remove Routing Rule
  const removeRoutingRule = (index) => {
    const updatedRules = formData.routingRules.filter((_, i) => i !== index);
    setFormData({ ...formData, routingRules: updatedRules });
  };

  const columns = useMemo(
    () => [
      { header: 'Name', accessorKey: 'name' },
      { header: 'Number', accessorKey: 'number' },
      { header: 'Members', accessorKey: 'members', cell: ({ row }) => row.original.members.length },
      { header: 'Routing Strategy', accessorKey: 'routingStrategy' },
      { header: 'Fallback', accessorKey: 'fallbackDestination' },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="space-x-2">
            <Button variant="ghost" title="Edit" size="sm" onClick={() => openEditDialog(row.original)}>
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              title="Delete"
              onClick={() => handleDelete(row.original.number)}
            >
              <Trash className="w-4 h-4" />
            </Button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <TooltipProvider>
      <>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-semibold text-foreground">Departments & Call Routing</h1>
          <Button onClick={openAddDialog} variant="default" size="sm" className="flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Department</span>
          </Button>
        </div>

        <Card className="shadow-md">
          <CardContent className="p-6">
            <DataTable data={departments} columns={columns} />
          </CardContent>
        </Card>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{isEditMode ? 'Edit Department' : 'Add Department'}</DialogTitle>
              <DialogDescription>
                {isEditMode
                  ? `Editing department ${formData.name}`
                  : 'Fill out the form to add a new department and configure routing.'}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleFormSubmit} className="space-y-6 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Department Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Department Name"
                    className="w-full"
                  />
                  {errors.name && <p className="text-red-500 text-sm">{errors.name[0]}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="number">
                    Department Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="number"
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    placeholder="Department Number"
                    disabled={isEditMode}
                    className="w-full"
                  />
                  {errors.number && <p className="text-red-500 text-sm">{errors.number[0]}</p>}
                </div>

                <div className="space-y-2">
                  <Label>
                    Members <span className="text-red-500">*</span>
                  </Label>
                  <div className="border rounded-md p-2 max-h-40 overflow-y-auto">
                    {extensions.map((ext) => (
                      <div key={ext.number} className="flex items-center space-x-2">
                        <Checkbox
                          id={`member-${ext.number}`}
                          checked={formData.members.includes(ext.number)}
                          onCheckedChange={(checked) => {
                            setFormData((prev) => ({
                              ...prev,
                              members: checked
                                ? [...prev.members, ext.number]
                                : prev.members.filter((m) => m !== ext.number),
                            }));
                          }}
                        />
                        <label htmlFor={`member-${ext.number}`}>
                          {ext.name} ({ext.number})
                        </label>
                      </div>
                    ))}
                  </div>
                  {errors.members && <p className="text-red-500 text-sm">{errors.members[0]}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="routingStrategy">
                    Routing Strategy <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    onValueChange={(value) => setFormData({ ...formData, routingStrategy: value })}
                    value={formData.routingStrategy}
                  >
                    <SelectTrigger id="routingStrategy" className="w-full">
                      <SelectValue placeholder="Select Routing Strategy" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ring all">Ring All</SelectItem>
                      <SelectItem value="sequential">Sequential</SelectItem>
                      <SelectItem value="random">Random</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.routingStrategy && <p className="text-red-500 text-sm">{errors.routingStrategy[0]}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fallbackDestination">
                    Fallback Destination <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    onValueChange={(value) => setFormData({ ...formData, fallbackDestination: value })}
                    value={formData.fallbackDestination}
                  >
                    <SelectTrigger id="fallbackDestination" className="w-full">
                      <SelectValue placeholder="Select Fallback Destination" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="extension">Extension</SelectItem>
                      <SelectItem value="IVR">IVR</SelectItem>
                      <SelectItem value="voicemail">Voicemail</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.fallbackDestination && (
                    <p className="text-red-500 text-sm">{errors.fallbackDestination[0]}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>
                    Routing Rules <span className="text-red-500">*</span>
                  </Label>
                  {formData.routingRules.map((rule, index) => (
                    <div key={index} className="border rounded-md p-4 space-y-2">
                      <div className="space-y-2">
                        <Label htmlFor={`time-${index}`} className="text-sm">
                          Time-based Rule <span className="text-red-500">*</span>
                        </Label>
                        <Select onValueChange={(value) => updateRoutingRule(index, 'time', value)} value={rule.time}>
                          <SelectTrigger id={`time-${index}`} className="w-full">
                            <SelectValue placeholder="Select Time" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="working hours">Working Hours</SelectItem>
                            <SelectItem value="after-hours">After-Hours</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`sourceDID-${index}`} className="text-sm">
                          Source DID (optional)
                        </Label>
                        <Input
                          id={`sourceDID-${index}`}
                          value={rule.sourceDID}
                          onChange={(e) => updateRoutingRule(index, 'sourceDID', e.target.value)}
                          placeholder="Source DID"
                          className="w-full"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`destination-${index}`} className="text-sm">
                          Destination <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          onValueChange={(value) => updateRoutingRule(index, 'destination', value)}
                          value={rule.destination}
                        >
                          <SelectTrigger id={`destination-${index}`} className="w-full">
                            <SelectValue placeholder="Select Destination" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="department">Department</SelectItem>
                            <SelectItem value="extension">Extension</SelectItem>
                            <SelectItem value="voicemail">Voicemail</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button variant="destructive" size="sm" onClick={() => removeRoutingRule(index)}>
                        Remove Rule
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={addRoutingRule}>
                    Add Routing Rule
                  </Button>
                  {errors.routingRules && <p className="text-red-500 text-sm">{errors.routingRules[0]}</p>}
                </div>
              </div>

              <DialogFooter className="mt-6 flex justify-end space-x-2">
                <DialogClose asChild>
                  <Button variant="outline" type="button">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">{isEditMode ? 'Save Changes' : 'Add Department'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {selectedRowToDelete && (
          <DeleteConfirmationModal
            open={!!selectedRowToDelete}
            onOpenChange={(isOpen) => !isOpen && setSelectedRowToDelete(null)}
            onDelete={confirmDelete}
            itemName={`Department ${departments.find((dept) => dept.number === selectedRowToDelete)?.name || ''}`}
          />
        )}
      </>
    </TooltipProvider>
  );
}
