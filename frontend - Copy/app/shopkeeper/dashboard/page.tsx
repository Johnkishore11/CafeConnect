"use client"

import { useAuth } from '../../contexts/AuthContext'
import { useShops } from '../../contexts/ShopContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Store, Settings, Plus, Edit, Trash2, LogOut, TrendingUp, Package, DollarSign, Clock, ShoppingCart, CheckCircle, XCircle } from 'lucide-react'

export default function ShopkeeperDashboard() {
  const { user, logout } = useAuth()
  const { shops, getShopById, updateShop, addMenuItem, updateMenuItem, deleteMenuItem, getOrdersByShop, acceptOrder, rejectOrder } = useShops()
  const router = useRouter()
  const [shop, setShop] = useState<any>(null)
  const [editingShop, setEditingShop] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [newItem, setNewItem] = useState({ name: '', description: '', price: 0, available: true })
  const [shopForm, setShopForm] = useState({ name: '', description: '', location: '' })

  useEffect(() => {
    if (!user || user.role !== 'shopkeeper') {
      router.push('/')
      return
    }
    
    const userShop = getShopById(user.shopId || '')
    if (userShop) {
      setShop(userShop)
      setShopForm({
        name: userShop.name,
        description: userShop.description,
        location: userShop.location
      })
    }
  }, [user, shops, router, getShopById])

  if (!user || !shop) return null

  const handleShopUpdate = () => {
    updateShop(shop.id, shopForm)
    setEditingShop(false)
  }

  const handleToggleShop = () => {
    updateShop(shop.id, { isOpen: !shop.isOpen })
  }

  const handleAddItem = () => {
    if (newItem.name && newItem.description && newItem.price > 0) {
      addMenuItem(shop.id, newItem)
      setNewItem({ name: '', description: '', price: 0, available: true })
    }
  }

  const handleUpdateItem = () => {
    if (editingItem) {
      updateMenuItem(shop.id, editingItem.id, editingItem)
      setEditingItem(null)
    }
  }

  const handleDeleteItem = (itemId: string) => {
    deleteMenuItem(shop.id, itemId)
  }

  const availableItems = shop.menu.filter((item: any) => item.available).length
  const totalRevenue = shop.menu.reduce((acc: number, item: any) => acc + item.price, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg">
                <Store className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Shop Management
                </h1>
                <p className="text-gray-600">Welcome back, <span className="font-semibold text-green-600">{user.name}</span>!</p>
              </div>
            </div>
            <Button 
              onClick={logout} 
              variant="outline" 
              size="sm"
              className="border-gray-200 hover:border-red-300 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Shop Status Card */}
        <Card className="mb-8 border-0 shadow-2xl bg-gradient-to-r from-white to-blue-50/50 backdrop-blur-sm">
          <CardHeader className="pb-6">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Store className="w-8 h-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-3xl font-bold text-gray-900 mb-2">{shop.name}</CardTitle>
                  <CardDescription className="text-gray-600 text-base max-w-md">
                    {shop.description}
                  </CardDescription>
                  <div className="flex items-center mt-3 space-x-4">
                    <Badge 
                      className={`${shop.isOpen 
                        ? 'bg-green-100 text-green-800 border-green-200' 
                        : 'bg-gray-100 text-gray-600 border-gray-200'
                      } font-medium px-3 py-1`}
                    >
                      {shop.isOpen ? "Open" : "Closed"}
                    </Badge>
                    <span className="text-sm text-gray-500">{shop.location}</span>
                  </div>
                </div>
              </div>
              <Dialog open={editingShop} onOpenChange={setEditingShop}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-gray-200 hover:border-blue-300 hover:bg-blue-50">
                    <Settings className="w-4 h-4 mr-2" />
                    Edit Shop
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Edit Shop Details</DialogTitle>
                    <DialogDescription>
                      Update your shop information and settings
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-5">
                    <div>
                      <Label htmlFor="shop-name" className="text-gray-700 font-medium">Shop Name</Label>
                      <Input
                        id="shop-name"
                        value={shopForm.name}
                        onChange={(e) => setShopForm(prev => ({ ...prev, name: e.target.value }))}
                        className="mt-2 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                      />
                    </div>
                    <div>
                      <Label htmlFor="shop-description" className="text-gray-700 font-medium">Description</Label>
                      <Textarea
                        id="shop-description"
                        value={shopForm.description}
                        onChange={(e) => setShopForm(prev => ({ ...prev, description: e.target.value }))}
                        className="mt-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="shop-location" className="text-gray-700 font-medium">Location</Label>
                      <Input
                        id="shop-location"
                        value={shopForm.location}
                        onChange={(e) => setShopForm(prev => ({ ...prev, location: e.target.value }))}
                        className="mt-2 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                      />
                    </div>
                    <Button 
                      onClick={handleShopUpdate} 
                      className="w-full h-11 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      Update Shop
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div>
                  <p className="text-sm text-gray-600 mb-2 font-medium">Shop Status</p>
                  <div className="flex items-center space-x-3">
                    <Switch
                      checked={shop.isOpen}
                      onCheckedChange={handleToggleShop}
                      className="data-[state=checked]:bg-green-500"
                    />
                    <Label className="font-medium text-gray-700">
                      {shop.isOpen ? 'Open for orders' : 'Closed'}
                    </Label>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 font-medium">Total Menu Items</p>
                <p className="text-3xl font-bold text-gray-900">{shop.menu.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Available Items</p>
                  <p className="text-3xl font-bold">{availableItems}</p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Package className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Total Items</p>
                  <p className="text-3xl font-bold">{shop.menu.length}</p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Avg. Price</p>
                  <p className="text-3xl font-bold">
                    ${shop.menu.length > 0 ? (totalRevenue / shop.menu.length).toFixed(2) : '0.00'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-gradient-to-r from-orange-500 to-red-500 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium">Status</p>
                  <p className="text-xl font-bold">{shop.isOpen ? 'OPEN' : 'CLOSED'}</p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Menu Management */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Menu Management</h2>
              <p className="text-gray-600">Add, edit, and manage your menu items</p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Menu Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">Add New Menu Item</DialogTitle>
                  <DialogDescription>
                    Create a new item for your shop menu
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-5">
                  <div>
                    <Label htmlFor="item-name" className="text-gray-700 font-medium">Item Name</Label>
                    <Input
                      id="item-name"
                      value={newItem.name}
                      onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter item name"
                      className="mt-2 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="item-description" className="text-gray-700 font-medium">Description</Label>
                    <Textarea
                      id="item-description"
                      value={newItem.description}
                      onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter item description"
                      className="mt-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="item-price" className="text-gray-700 font-medium">Price ($)</Label>
                    <Input
                      id="item-price"
                      type="number"
                      step="0.01"
                      value={newItem.price}
                      onChange={(e) => setNewItem(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                      placeholder="0.00"
                      className="mt-2 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                    />
                  </div>
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                    <Switch
                      checked={newItem.available}
                      onCheckedChange={(checked) => setNewItem(prev => ({ ...prev, available: checked }))}
                      className="data-[state=checked]:bg-green-500"
                    />
                    <Label className="font-medium text-gray-700">Available for orders</Label>
                  </div>
                  <Button 
                    onClick={handleAddItem} 
                    className="w-full h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Add Item
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {shop.menu.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Package className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No menu items yet</h3>
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                Start building your menu by adding your first item. Make it appealing to attract more customers!
              </p>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Item
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Add New Menu Item</DialogTitle>
                    <DialogDescription>
                      Create a new item for your shop menu
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-5">
                    <div>
                      <Label htmlFor="item-name-2" className="text-gray-700 font-medium">Item Name</Label>
                      <Input
                        id="item-name-2"
                        value={newItem.name}
                        onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter item name"
                        className="mt-2 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                      />
                    </div>
                    <div>
                      <Label htmlFor="item-description-2" className="text-gray-700 font-medium">Description</Label>
                      <Textarea
                        id="item-description-2"
                        value={newItem.description}
                        onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Enter item description"
                        className="mt-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="item-price-2" className="text-gray-700 font-medium">Price ($)</Label>
                      <Input
                        id="item-price-2"
                        type="number"
                        step="0.01"
                        value={newItem.price}
                        onChange={(e) => setNewItem(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                        placeholder="0.00"
                        className="mt-2 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                      />
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                      <Switch
                        checked={newItem.available}
                        onCheckedChange={(checked) => setNewItem(prev => ({ ...prev, available: checked }))}
                        className="data-[state=checked]:bg-green-500"
                      />
                      <Label className="font-medium text-gray-700">Available for orders</Label>
                    </div>
                    <Button 
                      onClick={handleAddItem} 
                      className="w-full h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      Add Item
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {shop.menu.map((item: any) => (
                <Card key={item.id} className="group hover:shadow-2xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm hover:-translate-y-1">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Package className="w-6 h-6 text-white" />
                      </div>
                      <Badge 
                        className={`${item.available 
                          ? 'bg-green-100 text-green-800 border-green-200' 
                          : 'bg-gray-100 text-gray-600 border-gray-200'
                        } font-medium`}
                      >
                        {item.available ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                      {item.name}
                    </CardTitle>
                    <CardDescription className="text-gray-600 line-clamp-2 mb-3">
                      {item.description}
                    </CardDescription>
                    <div className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                      ${item.price.toFixed(2)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex space-x-2">
                      <Dialog open={editingItem?.id === item.id} onOpenChange={(open) => !open && setEditingItem(null)}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingItem({ ...item })}
                            className="flex-1 border-gray-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle className="text-2xl font-bold">Edit Menu Item</DialogTitle>
                            <DialogDescription>
                              Update your menu item details
                            </DialogDescription>
                          </DialogHeader>
                          {editingItem && (
                            <div className="space-y-5">
                              <div>
                                <Label htmlFor="edit-name" className="text-gray-700 font-medium">Item Name</Label>
                                <Input
                                  id="edit-name"
                                  value={editingItem.name}
                                  onChange={(e) => setEditingItem(prev => ({ ...prev, name: e.target.value }))}
                                  className="mt-2 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                                />
                              </div>
                              <div>
                                <Label htmlFor="edit-description" className="text-gray-700 font-medium">Description</Label>
                                <Textarea
                                  id="edit-description"
                                  value={editingItem.description}
                                  onChange={(e) => setEditingItem(prev => ({ ...prev, description: e.target.value }))}
                                  className="mt-2 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                                  rows={3}
                                />
                              </div>
                              <div>
                                <Label htmlFor="edit-price" className="text-gray-700 font-medium">Price ($)</Label>
                                <Input
                                  id="edit-price"
                                  type="number"
                                  step="0.01"
                                  value={editingItem.price}
                                  onChange={(e) => setEditingItem(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                                  className="mt-2 h-11 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-lg"
                                />
                              </div>
                              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                                <Switch
                                  checked={editingItem.available}
                                  onCheckedChange={(checked) => setEditingItem(prev => ({ ...prev, available: checked }))}
                                  className="data-[state=checked]:bg-green-500"
                                />
                                <Label className="font-medium text-gray-700">Available for orders</Label>
                              </div>
                              <Button 
                                onClick={handleUpdateItem} 
                                className="w-full h-11 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                              >
                                Update Item
                              </Button>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteItem(item.id)}
                        className="border-red-200 hover:border-red-300 hover:bg-red-50 text-red-600 hover:text-red-700 transition-all duration-200"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
        {/* Order Management Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Order Requests</h2>
              <p className="text-gray-600">Manage incoming order requests from students</p>
            </div>
            <Button 
              onClick={() => router.push('/shopkeeper/orders')}
              variant="outline"
              className="border-blue-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              View All Orders
            </Button>
          </div>

          {/* Recent Orders Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {getOrdersByShop(shop.id).slice(0, 4).map((order: any) => (
              <Card key={order.id} className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-gray-900">
                        Order #{order.id}
                      </CardTitle>
                      <CardDescription className="text-gray-600">
                        From {order.studentName} • {new Date(order.createdAt).toLocaleString()}
                      </CardDescription>
                    </div>
                    <Badge 
                      className={`${order.status === 'pending' 
                        ? 'bg-yellow-100 text-yellow-800 border-yellow-200' 
                        : order.status === 'accepted'
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : 'bg-red-100 text-red-800 border-red-200'
                      } font-medium`}
                    >
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-sm text-gray-600">
                      {order.items.length} items • ${order.totalAmount.toFixed(2)}
                    </div>
                    {order.status === 'pending' && (
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => acceptOrder(order.id)}
                          className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => rejectOrder(order.id)}
                          className="flex-1 border-red-200 hover:border-red-300 hover:bg-red-50 text-red-600 hover:text-red-700 transition-all duration-200"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {getOrdersByShop(shop.id).length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-600">Orders from students will appear here.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
