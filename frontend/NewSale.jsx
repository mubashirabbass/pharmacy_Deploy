import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Search, Plus, Trash2, Printer, Save, X } from 'lucide-react'

const NewSale = () => {
  const [cartItems, setCartItems] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [showInvoice, setShowInvoice] = useState(false)
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: ''
  })

  useEffect(() => {
    // Fetch products from API
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      // In a real app, this would be an API call
      // For now, we'll use mock data
      const mockProducts = [
        { id: 1, name: 'Paracetamol', brand_name: 'Panadol', price: 15.50, available: 100 },
        { id: 2, name: 'Amoxicillin', brand_name: 'Amoxil', price: 45.75, available: 50 },
        { id: 3, name: 'Ibuprofen', brand_name: 'Advil', price: 25.00, available: 75 },
        { id: 4, name: 'Cetirizine', brand_name: 'Zyrtec', price: 35.25, available: 60 },
        { id: 5, name: 'Omeprazole', brand_name: 'Prilosec', price: 55.50, available: 40 },
      ]
      setProducts(mockProducts)
    } catch (error) {
      console.error('Failed to fetch products:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.brand_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const addToCart = () => {
    if (!selectedProduct || quantity <= 0) return

    const existingItem = cartItems.find(item => item.product.id === selectedProduct.id)
    
    if (existingItem) {
      setCartItems(cartItems.map(item => 
        item.product.id === selectedProduct.id 
          ? { ...item, quantity: item.quantity + quantity, total: (item.quantity + quantity) * selectedProduct.price } 
          : item
      ))
    } else {
      setCartItems([
        ...cartItems, 
        { 
          product: selectedProduct, 
          quantity, 
          price: selectedProduct.price,
          total: quantity * selectedProduct.price
        }
      ])
    }
    
    setSelectedProduct(null)
    setQuantity(1)
  }

  const removeFromCart = (productId) => {
    setCartItems(cartItems.filter(item => item.product.id !== productId))
  }

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + item.total, 0)
  }

  const handleCheckout = () => {
    setShowInvoice(true)
  }

  const handlePrintInvoice = () => {
    window.print()
  }

  const handleSaveInvoice = () => {
    // In a real app, this would save the invoice to the database
    alert('Invoice saved successfully!')
    setShowInvoice(false)
    setCartItems([])
    setCustomerInfo({ name: '', phone: '' })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Product Selection */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Add Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="product-search">Search Products</Label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    id="product-search"
                    type="text"
                    placeholder="Search by name or brand..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="w-24">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                />
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={addToCart} 
                  disabled={!selectedProduct}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
            </div>

            <div className="border rounded-md h-64 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Brand</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Available</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">Loading products...</TableCell>
                    </TableRow>
                  ) : filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">No products found</TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map(product => (
                      <TableRow 
                        key={product.id} 
                        className={selectedProduct?.id === product.id ? 'bg-blue-50' : ''}
                        onClick={() => setSelectedProduct(product)}
                      >
                        <TableCell>{product.name}</TableCell>
                        <TableCell>{product.brand_name}</TableCell>
                        <TableCell>Rs. {product.price.toFixed(2)}</TableCell>
                        <TableCell>{product.available}</TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedProduct(product)
                              addToCart()
                            }}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cart */}
      <Card>
        <CardHeader>
          <CardTitle>Cart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border rounded-md h-64 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cartItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">Cart is empty</TableCell>
                    </TableRow>
                  ) : (
                    cartItems.map(item => (
                      <TableRow key={item.product.id}>
                        <TableCell>{item.product.name}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>Rs. {item.price.toFixed(2)}</TableCell>
                        <TableCell>Rs. {item.total.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => removeFromCart(item.product.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>Rs. {calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (0%):</span>
                <span>Rs. 0.00</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Total:</span>
                <span>Rs. {calculateTotal().toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-name">Customer Name</Label>
              <Input
                id="customer-name"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                placeholder="Enter customer name"
              />
              
              <Label htmlFor="customer-phone">Customer Phone</Label>
              <Input
                id="customer-phone"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                placeholder="Enter customer phone"
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            disabled={cartItems.length === 0}
            onClick={handleCheckout}
          >
            Checkout
          </Button>
        </CardFooter>
      </Card>

      {/* Invoice Dialog */}
      <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Invoice</DialogTitle>
          </DialogHeader>
          
          <div className="p-4 border rounded-md" id="invoice-print">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold">Pharmacy Management System</h2>
              <p>123 Main Street, Karachi, Pakistan</p>
              <p>Phone: +92 300 1234567</p>
            </div>
            
            <div className="flex justify-between mb-6">
              <div>
                <p><strong>Invoice #:</strong> INV-{Math.floor(Math.random() * 10000)}</p>
                <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
                <p><strong>Time:</strong> {new Date().toLocaleTimeString()}</p>
              </div>
              <div>
                <p><strong>Customer:</strong> {customerInfo.name || 'Walk-in Customer'}</p>
                <p><strong>Phone:</strong> {customerInfo.phone || 'N/A'}</p>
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
                {cartItems.map(item => (
                  <TableRow key={item.product.id}>
                    <TableCell>{item.product.name}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>Rs. {item.price.toFixed(2)}</TableCell>
                    <TableCell>Rs. {item.total.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            <div className="mt-6 flex justify-end">
              <div className="w-64">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>Rs. {calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (0%):</span>
                  <span>Rs. 0.00</span>
                </div>
                <div className="flex justify-between font-bold border-t mt-2 pt-2">
                  <span>Total:</span>
                  <span>Rs. {calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center text-sm">
              <p>Thank you for your purchase!</p>
              <p>Please keep this receipt for your records.</p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInvoice(false)}>
              <X className="h-4 w-4 mr-2" />
              Close
            </Button>
            <Button variant="outline" onClick={handlePrintInvoice}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button onClick={handleSaveInvoice}>
              <Save className="h-4 w-4 mr-2" />
              Save & Complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default NewSale

