import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Printer, Eye, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'

const SaleHistory = ({ searchQuery }) => {
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedSale, setSelectedSale] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [dateFilter, setDateFilter] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchSales()
  }, [currentPage, dateFilter, searchQuery])

  const fetchSales = async () => {
    try {
      setLoading(true)
      // In a real app, this would be an API call with pagination
      // For now, we'll use mock data
      setTimeout(() => {
        const mockSales = [
          {
            id: 1,
            invoice_no: 'INV-1001',
            customer_name: 'John Doe',
            customer_phone: '+92 300 1234567',
            sale_date: '2025-08-01T10:30:00',
            total_amount: 250.75,
            payment_method: 'Cash',
            staff_name: 'Muhammad Ali'
          },
          {
            id: 2,
            invoice_no: 'INV-1002',
            customer_name: 'Jane Smith',
            customer_phone: '+92 300 7654321',
            sale_date: '2025-08-02T14:45:00',
            total_amount: 375.25,
            payment_method: 'Card',
            staff_name: 'Muhammad Ali'
          },
          {
            id: 3,
            invoice_no: 'INV-1003',
            customer_name: 'Ahmed Khan',
            customer_phone: '+92 300 1122334',
            sale_date: '2025-08-03T09:15:00',
            total_amount: 125.50,
            payment_method: 'Cash',
            staff_name: 'Fatima Zahra'
          },
          {
            id: 4,
            invoice_no: 'INV-1004',
            customer_name: 'Sara Ahmed',
            customer_phone: '+92 300 5566778',
            sale_date: '2025-08-03T16:20:00',
            total_amount: 450.00,
            payment_method: 'Card',
            staff_name: 'Fatima Zahra'
          },
          {
            id: 5,
            invoice_no: 'INV-1005',
            customer_name: 'Imran Ali',
            customer_phone: '+92 300 9988776',
            sale_date: '2025-08-04T11:10:00',
            total_amount: 200.25,
            payment_method: 'Cash',
            staff_name: 'Muhammad Ali'
          }
        ]
        
        // Filter by search query if provided
        const filtered = searchQuery 
          ? mockSales.filter(sale => 
              sale.invoice_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
              sale.customer_name.toLowerCase().includes(searchQuery.toLowerCase())
            )
          : mockSales
          
        setSales(filtered)
        setTotalPages(Math.ceil(filtered.length / 10))
        setLoading(false)
      }, 1000)
    } catch (error) {
      console.error('Failed to fetch sales:', error)
      setLoading(false)
    }
  }

  const handleViewDetails = (sale) => {
    setSelectedSale(sale)
    setShowDetails(true)
  }

  const handlePrintInvoice = () => {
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
          <CardTitle>Sale History</CardTitle>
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
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">Loading sales history...</TableCell>
                  </TableRow>
                ) : sales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">No sales found</TableCell>
                  </TableRow>
                ) : (
                  sales.map(sale => (
                    <TableRow key={sale.id}>
                      <TableCell>{sale.invoice_no}</TableCell>
                      <TableCell>{format(new Date(sale.sale_date), 'dd/MM/yyyy HH:mm')}</TableCell>
                      <TableCell>{sale.customer_name}</TableCell>
                      <TableCell>Rs. {sale.total_amount.toFixed(2)}</TableCell>
                      <TableCell>{sale.payment_method}</TableCell>
                      <TableCell>{sale.staff_name}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetails(sale)}>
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

      {/* Sale Details Dialog */}
      {selectedSale && (
        <Dialog open={showDetails} onOpenChange={setShowDetails}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Sale Details - {selectedSale.invoice_no}</DialogTitle>
            </DialogHeader>
            
            <div className="p-4 border rounded-md" id="invoice-print">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold">Pharmacy Management System</h2>
                <p>123 Main Street, Karachi, Pakistan</p>
                <p>Phone: +92 300 1234567</p>
              </div>
              
              <div className="flex justify-between mb-6">
                <div>
                  <p><strong>Invoice #:</strong> {selectedSale.invoice_no}</p>
                  <p><strong>Date:</strong> {format(new Date(selectedSale.sale_date), 'dd/MM/yyyy')}</p>
                  <p><strong>Time:</strong> {format(new Date(selectedSale.sale_date), 'HH:mm:ss')}</p>
                </div>
                <div>
                  <p><strong>Customer:</strong> {selectedSale.customer_name}</p>
                  <p><strong>Phone:</strong> {selectedSale.customer_phone}</p>
                  <p><strong>Staff:</strong> {selectedSale.staff_name}</p>
                </div>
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
                  {/* In a real app, these would be the actual sale items */}
                  <TableRow>
                    <TableCell>Paracetamol (Panadol)</TableCell>
                    <TableCell>2</TableCell>
                    <TableCell>Rs. 15.50</TableCell>
                    <TableCell>Rs. 31.00</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Amoxicillin (Amoxil)</TableCell>
                    <TableCell>1</TableCell>
                    <TableCell>Rs. 45.75</TableCell>
                    <TableCell>Rs. 45.75</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Ibuprofen (Advil)</TableCell>
                    <TableCell>3</TableCell>
                    <TableCell>Rs. 25.00</TableCell>
                    <TableCell>Rs. 75.00</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              
              <div className="mt-6 flex justify-end">
                <div className="w-64">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>Rs. {selectedSale.total_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (0%):</span>
                    <span>Rs. 0.00</span>
                  </div>
                  <div className="flex justify-between font-bold border-t mt-2 pt-2">
                    <span>Total:</span>
                    <span>Rs. {selectedSale.total_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between mt-2">
                    <span>Payment Method:</span>
                    <span>{selectedSale.payment_method}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end mt-4">
              <Button variant="outline" onClick={handlePrintInvoice}>
                <Printer className="h-4 w-4 mr-2" />
                Print Invoice
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

export default SaleHistory

