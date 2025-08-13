import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ShoppingCart, RotateCcw, ClipboardList, History, Search, Plus } from 'lucide-react'
import NewSale from './sales/NewSale'
import ReturnItem from './sales/ReturnItem'
import SaleHistory from './sales/SaleHistory'
import ReturnHistory from './sales/ReturnHistory'

const Sales = () => {
  const [activeTab, setActiveTab] = useState('new-sale')
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800">Sales Management</h2>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="Search..."
              className="pl-8 w-[250px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <Tabs defaultValue="new-sale" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4 mb-6">
          <TabsTrigger value="new-sale" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            <span>New Sale</span>
          </TabsTrigger>
          <TabsTrigger value="return-item" className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            <span>Return Item</span>
          </TabsTrigger>
          <TabsTrigger value="sale-history" className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            <span>Sale History</span>
          </TabsTrigger>
          <TabsTrigger value="return-history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            <span>Return History</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="new-sale">
          <NewSale />
        </TabsContent>

        <TabsContent value="return-item">
          <ReturnItem />
        </TabsContent>

        <TabsContent value="sale-history">
          <SaleHistory searchQuery={searchQuery} />
        </TabsContent>

        <TabsContent value="return-history">
          <ReturnHistory searchQuery={searchQuery} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Sales

