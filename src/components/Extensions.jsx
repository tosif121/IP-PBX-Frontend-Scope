import React, { useState, useMemo } from 'react';
import * as z from 'zod';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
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
import toast from 'react-hot-toast';
import DeleteConfirmationModal from './DeleteConfirmationModal';
import DataTable from './DataTable';

const initialExtensions = [
  { number: '101', name: 'John Doe', department: 'Sales', status: 'Active' },
  { number: '102', name: 'Jane Smith', department: 'Support', status: 'Inactive' },
  { number: '103', name: 'Alice Cooper', department: 'IT', status: 'Active' },
  { number: '104', name: 'Bob Dylan', department: 'HR', status: 'Active' },
  { number: '105', name: 'Charlie Brown', department: 'Admin', status: 'Inactive' },
  { number: '106', name: 'David Lee', department: 'Sales', status: 'Active' },
  { number: '107', name: 'Eva Green', department: 'Support', status: 'Active' },
  { number: '108', name: 'Frank Harris', department: 'IT', status: 'Inactive' },
  { number: '109', name: 'Grace Ivy', department: 'HR', status: 'Active' },
  { number: '110', name: 'Henry Jones', department: 'Admin', status: 'Active' },
  { number: '111', name: 'Ivy King', department: 'Sales', status: 'Inactive' },
  { number: '112', name: 'Jack Lemon', department: 'Support', status: 'Active' },
  { number: '113', name: 'Karen Mills', department: 'IT', status: 'Active' },
  { number: '114', name: 'Leo Nolan', department: 'HR', status: 'Inactive' },
  { number: '115', name: 'Mia Oliver', department: 'Admin', status: 'Active' },
  { number: '116', name: 'Noah Patel', department: 'Sales', status: 'Active' },
  { number: '117', name: 'Olivia Quinn', department: 'Support', status: 'Inactive' },
  { number: '118', name: 'Paul Reed', department: 'IT', status: 'Active' },
  { number: '119', name: 'Quinn Stone', department: 'HR', status: 'Active' },
  { number: '120', name: 'Riley Taylor', department: 'Admin', status: 'Inactive' },
];

const formSchema = z.object({
  number: z.string().min(1, { message: 'Extension Number is required' }),
  name: z.string().min(1, { message: 'Name is required' }),
  department: z.string().min(1, { message: 'Department is required' }),
  callerId: z.string().min(1, { message: 'Caller ID is required' }),
  voicemail: z.boolean({ message: 'Voicemail Enabled is required' }),
  password: z.string().min(1, { message: 'Password / SIP Secret is required' }),
  status: z.enum(['Active', 'Inactive'], { message: 'Status is required' }),
});

export default function ExtensionsManagement() {
  const [extensions, setExtensions] = useState(initialExtensions);
  const [formData, setFormData] = useState({
    number: '',
    name: '',
    department: '',
    callerId: '',
    voicemail: false,
    password: '',
    status: 'Active',
  });
  const [errors, setErrors] = useState({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedExtension, setSelectedExtension] = useState(null);

  const openAddDialog = () => {
    setFormData({
      number: '',
      name: '',
      department: '',
      callerId: '',
      voicemail: false,
      password: '',
      status: 'Active',
    });
    setErrors({});
    setIsEditMode(false);
    setIsDialogOpen(true);
  };

  const openEditDialog = (ext) => {
    setFormData(ext);
    setErrors({});
    setIsEditMode(true);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setIsEditMode(false);
    setFormData({
      number: '',
      name: '',
      department: '',
      callerId: '',
      voicemail: false,
      password: '',
      status: 'Active',
    });
    setErrors({});
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    const validation = formSchema.safeParse(formData);

    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      setErrors(fieldErrors);
      return;
    }

    if (isEditMode) {
      setExtensions((prev) =>
        prev.map((ext) =>
          ext.number === formData.number
            ? { ...formData, status: formData.status === 'Active' ? 'Active' : 'Inactive' }
            : ext
        )
      );
    } else {
      if (extensions.find((ext) => ext.number === formData.number)) {
        setErrors({ number: ['Extension number already exists.'] });
        return;
      }
      setExtensions((prev) => [...prev, { ...formData, status: formData.status === 'Active' ? 'Active' : 'Inactive' }]);
    }
    closeDialog();
  };

  const handleDelete = (extension) => {
    setSelectedExtension(extension);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (selectedExtension) {
      setExtensions((prev) => prev.filter((ext) => ext.number !== selectedExtension.number));
      toast.success(`Extension ${selectedExtension.number} deleted successfully`);
    } else {
      toast.error('Failed to delete Extension');
    }
    setIsDeleteModalOpen(false);
    setSelectedExtension(null);
  };

  const columns = useMemo(
    () => [
      { header: 'Extension', accessorKey: 'number' },
      { header: 'Name', accessorKey: 'name' },
      { header: 'Department', accessorKey: 'department' },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => (
          <Badge variant={row.original.status === 'Active' ? 'default' : 'destructive'}>{row.original.status}</Badge>
        ),
      },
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
              onClick={() => handleDelete(row.original)}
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
          <h1 className="text-2xl font-semibold text-foreground">Extensions Management</h1>
          <Button onClick={openAddDialog} variant="default" size="sm" className="flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Extension</span>
          </Button>
        </div>

        <Card className="shadow-md">
          <CardContent className="p-6">
            <DataTable data={extensions} columns={columns} />
          </CardContent>
        </Card>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{isEditMode ? 'Edit Extension' : 'Add Extension'}</DialogTitle>
              <DialogDescription>
                {isEditMode
                  ? `Editing extension ${formData.number}`
                  : 'Fill out the form below to add a new extension.'}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleFormSubmit} className="space-y-6 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="number">
                    Extension Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="number"
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    placeholder="Extension Number"
                    disabled={isEditMode}
                    className="w-full"
                  />
                  {errors.number && <p className="text-red-500 text-sm">{errors.number[0]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Name"
                    className="w-full"
                  />
                  {errors.name && <p className="text-red-500 text-sm">{errors.name[0]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">
                    Department <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    onValueChange={(value) => setFormData({ ...formData, department: value })}
                    value={formData.department}
                  >
                    <SelectTrigger id="department" className="w-full">
                      <SelectValue placeholder="Select Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sales">Sales</SelectItem>
                      <SelectItem value="Support">Support</SelectItem>
                      <SelectItem value="HR">HR</SelectItem>
                      <SelectItem value="IT">IT</SelectItem>
                      <SelectItem value="Admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.department && <p className="text-red-500 text-sm">{errors.department[0]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="callerId">
                    Caller ID <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="callerId"
                    value={formData.callerId}
                    onChange={(e) => setFormData({ ...formData, callerId: e.target.value })}
                    placeholder="Caller ID"
                    className="w-full"
                  />
                  {errors.callerId && <p className="text-red-500 text-sm">{errors.callerId[0]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="voicemail">
                    Voicemail Enabled <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    onValueChange={(value) => setFormData({ ...formData, voicemail: value === 'Yes' })}
                    value={formData.voicemail ? 'Yes' : 'No'}
                  >
                    <SelectTrigger id="voicemail" className="w-full">
                      <SelectValue placeholder="Select Voicemail" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.voicemail && <p className="text-red-500 text-sm">{errors.voicemail[0]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">
                    Password / SIP Secret <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="password"
                    id="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Password / SIP Secret"
                    className="w-full"
                  />
                  {errors.password && <p className="text-red-500 text-sm">{errors.password[0]}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">
                    Status <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    onValueChange={(value) => setFormData({ ...formData, status: value })}
                    value={formData.status}
                  >
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.status && <p className="text-red-500 text-sm">{errors.status[0]}</p>}
                </div>
              </div>

              <DialogFooter className="mt-6 flex justify-end space-x-2">
                <DialogClose asChild>
                  <Button variant="outline" type="button">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">{isEditMode ? 'Save Changes' : 'Add Extension'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Modal */}
        <DeleteConfirmationModal
          open={isDeleteModalOpen}
          onOpenChange={setIsDeleteModalOpen}
          onDelete={confirmDelete}
          itemName={selectedExtension ? `Extension ${selectedExtension.name}` : ''}
        />
      </>
    </TooltipProvider>
  );
}
