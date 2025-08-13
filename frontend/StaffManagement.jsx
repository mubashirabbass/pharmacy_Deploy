import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  UserPlus,
  Clock,
  CalendarClock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  ClipboardList
} from 'lucide-react'

const StaffManagement = () => {
  const [activeTab, setActiveTab] = useState('staff')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const tabs = [
    { id: 'staff', label: 'Staff Members', icon: Users },
    { id: 'shifts', label: 'Shift Management', icon: Clock },
    { id: 'attendance', label: 'Attendance', icon: ClipboardList },
  ]

  const roleOptions = [
    { value: 'admin', label: 'Administrator' },
    { value: 'pharmacist', label: 'Pharmacist' },
    { value: 'cashier', label: 'Cashier' },
    { value: 'inventory', label: 'Inventory Manager' },
    { value: 'staff', label: 'General Staff' }
  ]

  const shiftOptions = [
    { value: 'morning', label: 'Morning (8:00 AM - 2:00 PM)' },
    { value: 'evening', label: 'Evening (2:00 PM - 8:00 PM)' },
    { value: 'night', label: 'Night (8:00 PM - 8:00 AM)' },
    { value: 'custom', label: 'Custom Hours' }
  ]

  useEffect(() => {
    fetchData()
  }, [activeTab, currentPage, searchTerm])

  const fetchData = async () => {
    setLoading(true)
    setError('')
    
    try {
      let endpoint = ''
      let params = new URLSearchParams({
        page: currentPage,
        per_page: 10,
        search: searchTerm
      })

      switch (activeTab) {
        case 'staff':
          endpoint = '/api/staff/members'
          break
        case 'shifts':
          endpoint = '/api/staff/shifts'
          break
        case 'attendance':
          endpoint = '/api/staff/attendance'
          break
        default:
          return
      }

      const response = await fetch(`${endpoint}?${params}`, {
        credentials: 'include'
      })

      if (response.ok) {
        const result = await response.json()
        const dataKey = Object.keys(result).find(key => Array.isArray(result[key]))
        setData(result[dataKey] || [])
        setTotalPages(result.pages || 1)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to fetch data')
      }
    } catch (err) {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      let endpoint = ''
      let method = editingItem ? 'PUT' : 'POST'

      switch (activeTab) {
        case 'staff':
          endpoint = editingItem 
            ? `/api/staff/members/${editingItem.id}`
            : '/api/staff/members'
          break
        case 'shifts':
          endpoint = editingItem 
            ? `/api/staff/shifts/${editingItem.id}`
            : '/api/staff/shifts'
          break
        default:
          return
      }

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
        credentials: 'include'
      })

      const result = await response.json()

      if (response.ok) {
        setSuccess(result.message || 'Operation successful')
        setShowAddDialog(false)
        setEditingItem(null)
        setFormData({})
        fetchData()
      } else {
        setError(result.error || 'Operation failed')
      }
    } catch (err) {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return

    setLoading(true)
    setError('')

    try {
      let endpoint = ''
      switch (activeTab) {
        case 'staff':
          endpoint = `/api/staff/members/${id}`
          break
        case 'shifts':
          endpoint = `/api/staff/shifts/${id}`
          break
        default:
          return
      }

      const response = await fetch(endpoint, {
        method: 'DELETE',
        credentials: 'include'
      })

      const result = await response.json()

      if (response.ok) {
        setSuccess(result.message || 'Item deleted successfully')
        fetchData()
      } else {
        setError(result.error || 'Delete failed')
      }
    } catch (err) {
      setError('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  const openAddDialog = () => {
    setEditingItem(null)
    setFormData({})
    setShowAddDialog(true)
    setError('')
    setSuccess('')
  }

  const openEditDialog = (item) => {
    setEditingItem(item)
    setFormData(item)
    setShowAddDialog(true)
    setError('')
    setSuccess('')
  }

  const renderFormFields = () => {
    switch (activeTab) {
      case 'staff':
        return (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  value={formData.full_name || ''}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  placeholder="Enter full name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  value={formData.username || ''}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  placeholder="Enter username"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="Enter email address"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="Enter phone number"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <Select 
                  value={formData.role || ''} 
                  onValueChange={(value) => setFormData({...formData, role: value})}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">
                  {editingItem ? 'New Password (leave blank to keep current)' : 'Password *'}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password || ''}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder={editingItem ? "Enter new password" : "Enter password"}
                  required={!editingItem}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="is_active">Status</Label>
              <Select 
                value={formData.is_active !== undefined ? formData.is_active.toString() : 'true'} 
                onValueChange={(value) => setFormData({...formData, is_active: value === 'true'})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Active</SelectItem>
                  <SelectItem value="false">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )
      
      case 'shifts':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="staff_id">Staff Member *</Label>
              <Select 
                value={formData.staff_id?.toString() || ''} 
                onValueChange={(value) => setFormData({...formData, staff_id: parseInt(value)})}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select staff member" />
                </SelectTrigger>
                <SelectContent>
                  {data
                    .filter(item => item.full_name) // Filter out items that don't have staff data
                    .map(staff => (
                      <SelectItem key={staff.id} value={staff.id.toString()}>
                        {staff.full_name} ({staff.role})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="shift_type">Shift Type *</Label>
              <Select 
                value={formData.shift_type || ''} 
                onValueChange={(value) => setFormData({...formData, shift_type: value})}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select shift type" />
                </SelectTrigger>
                <SelectContent>
                  {shiftOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {formData.shift_type === 'custom' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_time">Start Time *</Label>
                  <Input
                    id="start_time"
                    type="time"
                    value={formData.start_time || ''}
                    onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                    required={formData.shift_type === 'custom'}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_time">End Time *</Label>
                  <Input
                    id="end_time"
                    type="time"
                    value={formData.end_time || ''}
                    onChange={(e) => setFormData({...formData, end_time: e.target.value})}
                    required={formData.shift_type === 'custom'}
                  />
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date *</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date || ''}
                  onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date || ''}
                  onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                  placeholder="Leave blank for indefinite"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="days">Working Days *</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, index) => (
                  <Button
                    key={day}
                    type="button"
                    variant={formData.days?.includes(index) ? "default" : "outline"}
                    onClick={() => {
                      const currentDays = formData.days || []
                      const newDays = currentDays.includes(index)
                        ? currentDays.filter(d => d !== index)
                        : [...currentDays, index]
                      setFormData({...formData, days: newDays})
                    }}
                    className="h-8"
                  >
                    {day.substring(0, 3)}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes || ''}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Any additional notes about this shift"
              />
            </div>
          </>
        )
      
      default:
        return null
    }
  }

  const renderTableHeaders = () => {
    switch (activeTab) {
      case 'staff':
        return (
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Username</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        )
      case 'shifts':
        return (
          <TableRow>
            <TableHead>Staff Member</TableHead>
            <TableHead>Shift Type</TableHead>
            <TableHead>Working Days</TableHead>
            <TableHead>Period</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        )
      case 'attendance':
        return (
          <TableRow>
            <TableHead>Staff Member</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Check In</TableHead>
            <TableHead>Check Out</TableHead>
            <TableHead>Hours Worked</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        )
      default:
        return null
    }
  }

  const renderTableRow = (item) => {
    switch (activeTab) {
      case 'staff':
        return (
          <TableRow key={item.id}>
            <TableCell className="font-medium">{item.full_name}</TableCell>
            <TableCell>{item.username}</TableCell>
            <TableCell>
              <Badge variant="outline" className="capitalize">
                {item.role}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="text-sm">
                <div>{item.email}</div>
                <div className="text-gray-500">{item.phone}</div>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant={item.is_active ? "success" : "secondary"}>
                {item.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex space-x-2">
                <Button size="sm" variant="outline" onClick={() => openEditDialog(item)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        )
      case 'shifts':
        return (
          <TableRow key={item.id}>
            <TableCell className="font-medium">
              {item.staff?.full_name || 'Unknown'}
              <div className="text-xs text-gray-500 capitalize">{item.staff?.role}</div>
            </TableCell>
            <TableCell>
              {item.shift_type === 'morning' && 'Morning (8:00 AM - 2:00 PM)'}
              {item.shift_type === 'evening' && 'Evening (2:00 PM - 8:00 PM)'}
              {item.shift_type === 'night' && 'Night (8:00 PM - 8:00 AM)'}
              {item.shift_type === 'custom' && `Custom (${item.start_time} - ${item.end_time})`}
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {item.days?.map(day => {
                  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                  return (
                    <Badge key={day} variant="outline" className="text-xs">
                      {dayNames[day]}
                    </Badge>
                  )
                })}
              </div>
            </TableCell>
            <TableCell>
              <div className="text-sm">
                <div>From: {new Date(item.start_date).toLocaleDateString()}</div>
                {item.end_date && (
                  <div className="text-gray-500">To: {new Date(item.end_date).toLocaleDateString()}</div>
                )}
                {!item.end_date && <div className="text-gray-500">No end date</div>}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex space-x-2">
                <Button size="sm" variant="outline" onClick={() => openEditDialog(item)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        )
      case 'attendance':
        return (
          <TableRow key={item.id}>
            <TableCell className="font-medium">
              {item.staff?.full_name || 'Unknown'}
              <div className="text-xs text-gray-500 capitalize">{item.staff?.role}</div>
            </TableCell>
            <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
            <TableCell>{item.check_in || '-'}</TableCell>
            <TableCell>{item.check_out || '-'}</TableCell>
            <TableCell>
              {item.check_in && item.check_out 
                ? calculateHoursWorked(item.check_in, item.check_out) 
                : '-'}
            </TableCell>
            <TableCell>
              <Badge variant={getAttendanceStatusVariant(item)}>
                {getAttendanceStatus(item)}
              </Badge>
            </TableCell>
          </TableRow>
        )
      default:
        return null
    }
  }

  const calculateHoursWorked = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return '-'
    
    const [inHours, inMinutes] = checkIn.split(':').map(Number)
    const [outHours, outMinutes] = checkOut.split(':').map(Number)
    
    let totalMinutes = (outHours * 60 + outMinutes) - (inHours * 60 + inMinutes)
    if (totalMinutes < 0) totalMinutes += 24 * 60 // Assuming next day checkout
    
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    
    return `${hours}h ${minutes}m`
  }

  const getAttendanceStatus = (item) => {
    if (!item.check_in) return 'Absent'
    if (!item.check_out) return 'On Duty'
    return 'Present'
  }

  const getAttendanceStatusVariant = (item) => {
    if (!item.check_in) return 'destructive'
    if (!item.check_out) return 'warning'
    return 'success'
  }

  const getDialogTitle = () => {
    const action = editingItem ? 'Edit' : 'Add'
    switch (activeTab) {
      case 'staff':
        return `${action} Staff Member`
      case 'shifts':
        return `${action} Shift Assignment`
      default:
        return `${action} Item`
    }
  }

  const getAddButtonText = () => {
    switch (activeTab) {
      case 'staff':
        return 'Add Staff Member'
      case 'shifts':
        return 'Assign Shift'
      case 'attendance':
        return 'Record Attendance'
      default:
        return 'Add New'
    }
  }

  const getActiveTabIcon = () => {
    const tab = tabs.find(t => t.id === activeTab)
    if (tab) {
      const Icon = tab.icon
      return <Icon className="h-5 w-5 mr-2" />
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Staff Management</h1>
          <p className="text-gray-600">Manage staff members, shifts, and attendance</p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {success && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <TabsTrigger key={tab.id} value={tab.id} className="flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </TabsTrigger>
            )
          })}
        </TabsList>
        
        {tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {getActiveTabIcon()}
                    <div>
                      <CardTitle>{tab.label}</CardTitle>
                      <CardDescription>
                        {tab.id === 'staff' && 'Manage staff members and their roles'}
                        {tab.id === 'shifts' && 'Assign and manage staff work shifts'}
                        {tab.id === 'attendance' && 'Track staff attendance and working hours'}
                      </CardDescription>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    
                    {/* Add Button */}
                    {activeTab !== 'attendance' && (
                      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                        <DialogTrigger asChild>
                          <Button onClick={openAddDialog}>
                            <Plus className="h-4 w-4 mr-2" />
                            {getAddButtonText()}
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[550px]">
                          <DialogHeader>
                            <DialogTitle>{getDialogTitle()}</DialogTitle>
                            <DialogDescription>
                              {editingItem ? 'Update the information below' : 'Fill in the information below to add a new item'}
                            </DialogDescription>
                          </DialogHeader>
                          <form onSubmit={handleSubmit} className="space-y-4">
                            {renderFormFields()}
                            <div className="flex justify-end space-x-2">
                              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                                Cancel
                              </Button>
                              <Button type="submit" disabled={loading}>
                                {loading ? 'Saving...' : (editingItem ? 'Update' : 'Add')}
                              </Button>
                            </div>
                          </form>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <>
                    {/* Table */}
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          {renderTableHeaders()}
                        </TableHeader>
                        <TableBody>
                          {data.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                                No data found. {activeTab !== 'attendance' && 'Click "Add" to create your first entry.'}
                              </TableCell>
                            </TableRow>
                          ) : (
                            data.map(renderTableRow)
                          )}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between mt-4">
                        <p className="text-sm text-gray-700">
                          Page {currentPage} of {totalPages}
                        </p>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                          >
                            Next
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export default StaffManagement

