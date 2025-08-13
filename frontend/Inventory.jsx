import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Package, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Factory, 
  FlaskConical, 
  Truck, 
  Tags,
  Pill,
  ShoppingBag,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

const Inventory = () => {
  const [activeTab, setActiveTab] = useState('categories')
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
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'manufacturers', label: 'Manufacturers', icon: Factory },
    { id: 'formulas', label: 'Medicine Formulas', icon: FlaskConical },
    { id: 'suppliers', label: 'Suppliers', icon: Truck },
    { id: 'medical-products', label: 'Medical Products', icon: Pill },
    { id: 'non-medical-products', label: 'Non-Medical Products', icon: ShoppingBag },
    { id: 'batches', label: 'Add Batch', icon: Package },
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
        case 'categories':
          endpoint = '/api/inventory/categories'
          break
        case 'manufacturers':
          endpoint = '/api/inventory/manufacturers'
          break
        case 'formulas':
          endpoint = '/api/inventory/formulas'
          break
        case 'suppliers':
          endpoint = '/api/inventory/suppliers'
          break
        case 'medical-products':
          endpoint = '/api/inventory/products'
          params.append('is_medical', 'true')
          break
        case 'non-medical-products':
          endpoint = '/api/inventory/products'
          params.append('is_medical', 'false')
          break
        case 'batches':
          endpoint = '/api/inventory/batches'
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
        case 'categories':
          endpoint = editingItem 
            ? `/api/inventory/categories/${editingItem.id}`
            : '/api/inventory/categories'
          break
        case 'manufacturers':
          endpoint = editingItem 
            ? `/api/inventory/manufacturers/${editingItem.id}`
            : '/api/inventory/manufacturers'
          break
        case 'formulas':
          endpoint = editingItem 
            ? `/api/inventory/formulas/${editingItem.id}`
            : '/api/inventory/formulas'
          break
        case 'suppliers':
          endpoint = editingItem 
            ? `/api/inventory/suppliers/${editingItem.id}`
            : '/api/inventory/suppliers'
          break
        case 'batches':
          endpoint = '/api/inventory/batches'
          method = 'POST'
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
        setSuccess(result.message)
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
        case 'categories':
          endpoint = `/api/inventory/categories/${id}`
          break
        case 'manufacturers':
          endpoint = `/api/inventory/manufacturers/${id}`
          break
        case 'formulas':
          endpoint = `/api/inventory/formulas/${id}`
          break
        case 'suppliers':
          endpoint = `/api/inventory/suppliers/${id}`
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
        setSuccess(result.message)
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
      case 'categories':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="name">Category Name *</Label>
              <Input
                id="name"
                value={formData.name || ''}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter category name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Enter category description"
              />
            </div>
          </>
        )
      
      case 'manufacturers':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="name">Manufacturer Name *</Label>
              <Input
                id="name"
                value={formData.name || ''}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter manufacturer name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_person">Contact Person</Label>
              <Input
                id="contact_person"
                value={formData.contact_person || ''}
                onChange={(e) => setFormData({...formData, contact_person: e.target.value})}
                placeholder="Enter contact person name"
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
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={formData.address || ''}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="Enter address"
              />
            </div>
          </>
        )
      
      case 'formulas':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="name">Formula Name *</Label>
              <Input
                id="name"
                value={formData.name || ''}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter formula name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="composition">Composition</Label>
              <Textarea
                id="composition"
                value={formData.composition || ''}
                onChange={(e) => setFormData({...formData, composition: e.target.value})}
                placeholder="Enter formula composition"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Enter formula description"
              />
            </div>
          </>
        )
      
      case 'suppliers':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="name">Supplier Name *</Label>
              <Input
                id="name"
                value={formData.name || ''}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter supplier name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_person">Contact Person</Label>
              <Input
                id="contact_person"
                value={formData.contact_person || ''}
                onChange={(e) => setFormData({...formData, contact_person: e.target.value})}
                placeholder="Enter contact person name"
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
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={formData.address || ''}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                placeholder="Enter address"
              />
            </div>
          </>
        )
      
      default:
        return null
    }
  }

  const getActiveTabData = () => {
    return tabs.find(tab => tab.id === activeTab)
  }

  const renderIcon = () => {
    const tabData = getActiveTabData()
    if (tabData && tabData.icon) {
      const Icon = tabData.icon
      return <Icon className="h-5 w-5" />
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Inventory Management</h1>
          <p className="text-gray-600">Manage your pharmacy inventory, suppliers, and products</p>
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
      <div className="border-b">
        <nav className="flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)
                  setCurrentPage(1)
                  setSearchTerm('')
                }}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                {renderIcon()}
                <span>{getActiveTabData()?.label}</span>
              </CardTitle>
              <CardDescription>
                {activeTab === 'batches' 
                  ? 'Add new product batches to inventory'
                  : `Manage ${getActiveTabData()?.label.toLowerCase()}`
                }
              </CardDescription>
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
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button onClick={openAddDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add New
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? 'Edit' : 'Add'} {getActiveTabData()?.label.slice(0, -1)}
                    </DialogTitle>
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
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {getActiveTabData()?.label} Management
              </h3>
              <p className="text-gray-600 mb-4">
                This section will display and manage {getActiveTabData()?.label.toLowerCase()}
              </p>
              <p className="text-sm text-gray-500">
                Click "Add New" to create your first entry
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default Inventory

