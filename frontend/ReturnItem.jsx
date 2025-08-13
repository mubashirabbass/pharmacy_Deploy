import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Search, ArrowRight, Trash2, Save } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

const ReturnItem = () => {
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [sale, setSale] = useState(null)
  const [returnItems, setReturnItems] = useState([])
  const [reason, setReason] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSearch = async () => {
    if (!invoiceNumber) return
    
    setLoading(true)
    
    try {
      // In a real app, this would be an API call
      // For now, we'll use mock data
      setTimeout(() => {
        const mockSale = {
          id: 1,
          invoice_no: invoiceNumber,
          customer_name: 'John Doe',
          customer_phone: '+92 300 1234567',
          sale_date: '2025-08-01T10:30:00',
          total_amount: 250.75,
          items: [
            { id: 1, product_name: 'Paracetamol', brand_name: 'Panadol', quantity: 2, unit_price: 15.50, total_price: 31.00 },
            { id: 2, product_name: 'Amoxicillin', brand_name: 'Amoxil', quantity: 1, unit_price: 45.75, total_price: 45.75 },
            { id: 3, product_name: 'Ibuprofen', brand_name: 'Advil', quantity: 3, unit_price: 25.00, total_price: 75.00 },
            { id: 4, product_name: 'Cetirizine', brand_name: 'Zyrtec', quantity: 1, unit_price: 35.25, total_price: 35.25 },
            { id: 5, product_name: 'Omeprazole', brand_name: 'Prilosec', quantity: 1, unit_price: 55.50, total_price: 55.50 },
          ]
        }
        
        setSale(mockSale)
        setLoading(false)
      }, 1000)
    } catch (error) {
      console.error('Failed to fetch sale:', error)
      setLoading(false)
    }
  }

  const toggleReturnItem = (item) => {
    const existingItem = returnItems.find(i => i.id === item.id)
    
    if (existingItem) {
      setReturnItems(returnItems.filter(i => i.id !== item.id))
    } else {
      setReturnItems([...returnItems, { ...item, return_quantity: item.quantity }])
    }
  }

  const updateReturnQuantity = (id, quantity) => {
    setReturnItems(returnItems.map(item => 
      item.id === id 
        ? { ...item, return_quantity: Math.min(Math.max(1, quantity), item.quantity) } 
        : item
    ))
  }

  const calculateReturnTotal = () => {
    return returnItems.reduce((sum, item) => sum + (item.unit_price * item.return_quantity), 0)
  }

  const handleSubmitReturn = () => {
    if (returnItems.length === 0) return
    
    // In a real app, this would be an API call
    setTimeout(() => {
      setSuccess(true)
      
      // Reset form after 3 seconds
      setTimeout(() => {
        setSuccess(false)
        setInvoiceNumber('')
        setSale(null)
        setReturnItems([])
        setReason('')
      }, 3000)
    }, 1000)
  }

  return (
    <div className="space-y-6">
      {success && (
        <Alert className="bg-green-50 border-green-200">
          <AlertTitle>Success!</AlertTitle>
          <AlertDescription>
            Return processed successfully. The items have been returned to inventory.
          </AlertDescription>
        </Alert>
      )}
      
      <Card>
        <CardHeader>
          <CardTitle>Find Sale</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="invoice-number">Invoice Number</Label>
              <Input
                id="invoice-number"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="Enter invoice number"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleSearch} disabled={loading || !invoiceNumber}>
                {loading ? 'Searching...' : 'Search'}
                {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {sale && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Sale Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p><strong>Invoice:</strong> {sale.invoice_no}</p>
                  <p><strong>Date:</strong> {new Date(sale.sale_date).toLocaleString()}</p>
                </div>
                <div>
                  <p><strong>Customer:</strong> {sale.customer_name}</p>
                  <p><strong>Phone:</strong> {sale.customer_phone}</p>
                </div>
              </div>
              
              <div className="border rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Brand</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Return</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sale.items.map(item => {
                      const isSelected = returnItems.some(i => i.id === item.id)
                      return (
                        <TableRow key={item.id} className={isSelected ? 'bg-blue-50' : ''}>
                          <TableCell>{item.product_name}</TableCell>
                          <TableCell>{item.brand_name}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>Rs. {item.unit_price.toFixed(2)}</TableCell>
                          <TableCell>Rs. {item.total_price.toFixed(2)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleReturnItem(item)}
                                className="rounded border-gray-300"
                              />
                              {isSelected && (
                                <Input
                                  type="number"
                                  min="1"
                                  max={item.quantity}
                                  value={returnItems.find(i => i.id === item.id).return_quantity}
                                  onChange={(e) => updateReturnQuantity(item.id, parseInt(e.target.value) || 1)}
                                  className="w-16 h-8 text-sm"
                                />
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Return Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border rounded-md p-4">
                  <h3 className="font-medium mb-2">Selected Items</h3>
                  {returnItems.length === 0 ? (
                    <p className="text-sm text-gray-500">No items selected for return</p>
                  ) : (
                    <ul className="space-y-2">
                      {returnItems.map(item => (
                        <li key={item.id} className="flex justify-between text-sm">
                          <span>{item.product_name} x {item.return_quantity}</span>
                          <span>Rs. {(item.unit_price * item.return_quantity).toFixed(2)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="return-reason">Reason for Return</Label>
                  <Textarea
                    id="return-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter reason for return"
                    rows={3}
                  />
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between font-bold">
                    <span>Total Return Amount:</span>
                    <span>Rs. {calculateReturnTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full" 
                disabled={returnItems.length === 0 || !reason}
                onClick={handleSubmitReturn}
              >
                Process Return
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  )
}

export default ReturnItem

