import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Printer, Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'

const ReturnHistory = ({ searchQuery }) => {
  const [returns, setReturns] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedReturn, setSelectedReturn] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [dateFilter, setDateFilter] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchReturns()
  }, [currentPage, dateFilter, searchQuery])

  const fetchReturns = async () => {
    try {
      setLoading(true)
      // In a real app, this would be an API call with pagination
      // For now, we'll use mock data
      setTimeout(() => {
        const mockReturns = [
          {
            id: 1,
            return_no: 'RET-1001',
            invoice_no: 'INV-1001',
            customer_name: 'John Doe',
            return_date: '2025-08-02T11:30:00',
            total_amount: 31.00,
            reason: 'Wrong medication',
            staff_name: 'Muhammad Ali'
          },
          {
            id: 2,
            return_no: 'RET-1002',
            invoice_no: 'INV-1002',
            customer_name: 'Jane Smith',
            return_date: '2025-08-03T15:45:00',
            total_amount: 45.75,
            reason: 'Expired product',
            staff_name: 'Muhammad Ali'
          },
          {
            id: 3,
            return_no: 'RET-1003',
            invoice_no: 'INV-1003',
            customer_name: 'Ahmed Khan',
            return_date: '2025-08-04T10:15:00',
            total_amount: 25.00,
            reason: 'Customer changed mind',
            staff_name: 'Fatima Zahra'
          }
        ]
        
        // Filter by search query if provided
        const filtered = searchQuery 
          ? mockReturns.filter(ret => 
              ret.return_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
              ret.invoice_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
              ret.customer_name.toLowerCase().includes(searchQuery.toLowerCase())
            )
          : mockReturns
          
        setReturns(filtered)
        setTotalPages(Math.ceil(filtered.length / 10))
        setLoading(false)
      }, 1000)
    } catch (error) {
      console.error('Failed to fetch returns:', error)
      setLoading(false)
    }
  }

  const handleViewDetails = (returnItem) => {
    setSelectedReturn(returnItem)
    setShowDetails(true)
  }

  const handlePrintDetails = () => {
    window.print()
  }

  const handleDateFilterChange = (e) => {
    const { name, value } = e.target
    setDateFilter(prev => ({
      ...prev,
      [name]: value
    }))
    setCurrentPage(1)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Return History</CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="startDate" className="text-sm">From:</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={dateFilter.startDate}
                onChange={handleDateFilterChange}
                className="border rounded px-2 py-1 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="endDate" className="text-sm">To:</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={dateFilter.endDate}
                onChange={handleDateFilterChange}
                className="border rounded px-2 py-1 text-sm"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Return #</TableHead>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">Loading return history...</TableCell>
                  </TableRow>
                ) : returns.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">No returns found</TableCell>
                  </TableRow>
                ) : (
                  returns.map(returnItem => (
                    <TableRow key={returnItem.id}>
                      <TableCell>{returnItem.return_no}</TableCell>
                      <TableCell>{returnItem.invoice_no}</TableCell>
                      <TableCell>{format(new Date(returnItem.return_date), 'dd/MM/yyyy HH:mm')}</TableCell>
                      <TableCell>{returnItem.customer_name}</TableCell>
                      <TableCell>Rs. {returnItem.total_amount.toFixed(2)}</TableCell>
                      <TableCell>{returnItem.staff_name}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetails(returnItem)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">
              Showing page {currentPage} of {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Return Details Dialog */}
      {selectedReturn && (
        <Dialog open={showDetails} onOpenChange={setShowDetails}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Return Details - {selectedReturn.return_no}</DialogTitle>
            </DialogHeader>
            
            <div className="p-4 border rounded-md" id="return-print">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold">Pharmacy Management System</h2>
                <p>123 Main Street, Karachi, Pakistan</p>
                <p>Phone: +92 300 1234567</p>
              </div>
              
              <div className="flex justify-between mb-6">
                <div>
                  <p><strong>Return #:</strong> {selectedReturn.return_no}</p>
                  <p><strong>Invoice #:</strong> {selectedReturn.invoice_no}</p>
                  <p><strong>Date:</strong> {format(new Date(selectedReturn.return_date), 'dd/MM/yyyy HH:mm')}</p>
                </div>
                <div>
                  <p><strong>Customer:</strong> {selectedReturn.customer_name}</p>
                  <p><strong>Staff:</strong> {selectedReturn.staff_name}</p>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-medium mb-2">Reason for Return:</h3>
                <p className="border p-3 rounded-md bg-gray-50">{selectedReturn.reason}</p>
              </div>
              
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {/* In a real app, these would be the actual returned items */}
                  {selectedReturn.return_no === 'RET-1001' && (
                    <TableRow>
                      <TableCell>Paracetamol (Panadol)</TableCell>
                      <TableCell>2</TableCell>
                      <TableCell>Rs. 15.50</TableCell>
                      <TableCell>Rs. 31.00</TableCell>
                    </TableRow>
                  )}
                  {selectedReturn.return_no === 'RET-1002' && (
                    <TableRow>
                      <TableCell>Amoxicillin (Amoxil)</TableCell>
                      <TableCell>1</TableCell>
                      <TableCell>Rs. 45.75</TableCell>
                      <TableCell>Rs. 45.75</TableCell>
                    </TableRow>
                  )}
                  {selectedReturn.return_no === 'RET-1003' && (
                    <TableRow>
                      <TableCell>Ibuprofen (Advil)</TableCell>
                      <TableCell>1</TableCell>
                      <TableCell>Rs. 25.00</TableCell>
                      <TableCell>Rs. 25.00</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              
              <div className="mt-6 flex justify-end">
                <div className="w-64">
                  <div className="flex justify-between font-bold border-t mt-2 pt-2">
                    <span>Total Return Amount:</span>
                    <span>Rs. {selectedReturn.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end mt-4">
              <Button variant="outline" onClick={handlePrintDetails}>
                <Printer className="h-4 w-4 mr-2" />
                Print Details
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

export default ReturnHistory

