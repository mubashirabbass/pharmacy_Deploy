import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import Inventory from './Inventory'
import StaffManagement from './StaffManagement'
import Sales from './Sales'
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Clock, 
  Settings, 
  HelpCircle, 
  LogOut,
  User,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Activity
} from 'lucide-react'

const Dashboard = ({ user, onLogout }) => {
  const [activeSection, setActiveSection] = useState('dashboard')
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard/overview', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setDashboardData(data)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      })
      onLogout()
    } catch (error) {
      console.error('Logout failed:', error)
      onLogout() // Logout anyway
    }
  }

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'staff', 'pharmacist', 'cashier', 'inventory_manager'] },
    { id: 'sales', label: 'Sales', icon: ShoppingCart, roles: ['admin', 'staff', 'pharmacist', 'cashier'] },
    { id: 'inventory', label: 'Inventory', icon: Package, roles: ['admin', 'staff', 'pharmacist', 'inventory_manager'] },
    { id: 'staff', label: 'Staff Management', icon: Users, roles: ['admin'] },
    { id: 'shifts', label: 'Shift Management', icon: Clock, roles: ['admin'] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin'] },
  ]

  const renderDashboardContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard data...</p>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        {/* Welcome Message */}
        <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white p-6 rounded-lg">
          <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.full_name}!</h1>
          <p className="opacity-90">Here's what's happening at your pharmacy today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                Rs. {dashboardData?.today_sales?.revenue?.toLocaleString() || '0'}
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData?.today_sales?.count || 0} transactions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                Rs. {dashboardData?.monthly_sales?.revenue?.toLocaleString() || '0'}
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData?.monthly_sales?.count || 0} total sales
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboardData?.products?.total || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData?.products?.medical || 0} medical, {dashboardData?.products?.non_medical || 0} non-medical
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inventory Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {(dashboardData?.inventory_alerts?.low_stock || 0) + 
                 (dashboardData?.inventory_alerts?.expired || 0) + 
                 (dashboardData?.inventory_alerts?.near_expiry || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Requires attention
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Alerts</CardTitle>
              <CardDescription>Items requiring immediate attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dashboardData?.inventory_alerts?.low_stock > 0 && (
                  <div className="flex items-center p-3 bg-yellow-50 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mr-3" />
                    <div>
                      <p className="font-medium text-yellow-800">Low Stock Items</p>
                      <p className="text-sm text-yellow-600">
                        {dashboardData.inventory_alerts.low_stock} products running low
                      </p>
                    </div>
                  </div>
                )}
                
                {dashboardData?.inventory_alerts?.expired > 0 && (
                  <div className="flex items-center p-3 bg-red-50 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-red-600 mr-3" />
                    <div>
                      <p className="font-medium text-red-800">Expired Products</p>
                      <p className="text-sm text-red-600">
                        {dashboardData.inventory_alerts.expired} expired batches
                      </p>
                    </div>
                  </div>
                )}
                
                {dashboardData?.inventory_alerts?.near_expiry > 0 && (
                  <div className="flex items-center p-3 bg-orange-50 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-orange-600 mr-3" />
                    <div>
                      <p className="font-medium text-orange-800">Near Expiry</p>
                      <p className="text-sm text-orange-600">
                        {dashboardData.inventory_alerts.near_expiry} products expiring soon
                      </p>
                    </div>
                  </div>
                )}

                {(!dashboardData?.inventory_alerts || 
                  (dashboardData.inventory_alerts.low_stock === 0 && 
                   dashboardData.inventory_alerts.expired === 0 && 
                   dashboardData.inventory_alerts.near_expiry === 0)) && (
                  <div className="flex items-center p-3 bg-green-50 rounded-lg">
                    <Activity className="h-5 w-5 text-green-600 mr-3" />
                    <div>
                      <p className="font-medium text-green-800">All Good!</p>
                      <p className="text-sm text-green-600">No inventory alerts at this time</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Staff Overview</CardTitle>
              <CardDescription>Current staff status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total Staff</span>
                  <span className="text-2xl font-bold">{dashboardData?.staff?.total || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Active Staff</span>
                  <span className="text-2xl font-bold text-green-600">{dashboardData?.staff?.active || 0}</span>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600">
                    Staff management and shift scheduling available in the Staff Management section.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const renderContent = () => {
    // Check if user has access to this section
    const hasAccess = sidebarItems.find(item => item.id === activeSection)?.roles.includes(user?.role);
    
    if (!hasAccess) {
      // If user doesn't have access, redirect to dashboard
      setActiveSection('dashboard');
      return renderDashboardContent();
    }
    
    switch (activeSection) {
      case 'dashboard':
        return renderDashboardContent()
      case 'sales':
        return <Sales />
      case 'inventory':
        return <Inventory />
      case 'staff':
        return <StaffManagement />
      case 'shifts':
        return (
          <div className="text-center py-12">
            <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Shift Management</h2>
            <p className="text-gray-600">Shift management functionality will be implemented here</p>
          </div>
        )
      case 'settings':
        return (
          <div className="text-center py-12">
            <Settings className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Settings</h2>
            <p className="text-gray-600">Settings functionality will be implemented here</p>
          </div>
        )
      default:
        return renderDashboardContent()
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">Pharmacy System</h2>
          <p className="text-sm text-gray-600">Management Portal</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {sidebarItems
              .filter(item => item.roles.includes(user?.role))
              .map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.id}>
                    <Button
                      variant={activeSection === item.id ? "default" : "ghost"}
                      className={`w-full justify-start ${
                      activeSection === item.id 
                        ? "bg-blue-600 text-white" 
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    onClick={() => setActiveSection(item.id)}
                  >
                    <Icon className="mr-3 h-4 w-4" />
                    {item.label}
                  </Button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Technical Help */}
        <div className="p-4 border-t">
          <Button variant="ghost" className="w-full justify-start text-gray-700">
            <HelpCircle className="mr-3 h-4 w-4" />
            Technical Help
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800 capitalize">
              {activeSection.replace('-', ' ')}
            </h1>
            
            {/* User Profile */}
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-800">{user?.full_name}</p>
                <p className="text-xs text-gray-600 capitalize">{user?.role}</p>
              </div>
              <Avatar>
                <AvatarImage src="" alt={user?.full_name} />
                <AvatarFallback>
                  {user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-6 overflow-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}

export default Dashboard

