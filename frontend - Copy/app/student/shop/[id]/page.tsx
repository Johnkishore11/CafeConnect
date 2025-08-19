"use client"

import { useAuth } from '../../../contexts/AuthContext'
import { useShops } from '../../../contexts/ShopContext'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Store, MapPin, Clock, ShoppingCart, Plus, Minus, Star, Package, CheckCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

export default function ShopDetail({ params }: { params: { id: string } }) {
  const { user } = useAuth()
  const { getShopById, placeOrder } = useShops()
  const router = useRouter()
  const [cart, setCart] = useState<CartItem[]>([])
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null)

  const shop = getShopById(params.id)

  useEffect(() => {
    if (!user || user.role !== 'student') {
      router.push('/')
    }
  }, [user, router])

  if (!user || !shop) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Store className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop not found</h2>
          <p className="text-gray-600 mb-6">The shop you're looking for doesn't exist or has been removed.</p>
          <Button 
            onClick={() => router.push('/student/dashboard')}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(cartItem => cartItem.id === item.id)
      if (existing) {
        return prev.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      }
      return [...prev, { ...item, quantity: 1 }]
    })
  }

  const removeFromCart = (itemId: string) => {
    setCart(prev => {
      const existing = prev.find(cartItem => cartItem.id === itemId)
      if (existing && existing.quantity > 1) {
        return prev.map(cartItem =>
          cartItem.id === itemId
            ? { ...cartItem, quantity: cartItem.quantity - 1 }
            : cartItem
        )
      }
      return prev.filter(cartItem => cartItem.id !== itemId)
    })
  }

  const getItemQuantity = (itemId: string) => {
    return cart.find(item => item.id === itemId)?.quantity || 0
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const handlePlaceOrder = () => {
    if (cart.length > 0 && user) {
      const orderId = placeOrder(user.id, user.name, shop.id, shop.name, cart)
      setPlacedOrderId(orderId)
      setOrderPlaced(true)
      setCart([])
      setTimeout(() => {
        setOrderPlaced(false)
        setPlacedOrderId(null)
      }, 8000)
    }
  }

  const availableItems = shop.menu.filter((item: any) => item.available)
  const unavailableItems = shop.menu.filter((item: any) => !item.available)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <Button 
            onClick={() => router.push('/student/dashboard')}
            variant="ghost"
            size="sm"
            className="mb-4 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Shops
          </Button>
          
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-6 mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Store className="w-8 h-8 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                      {shop.name}
                    </h1>
                    <Badge 
                      className={`${shop.isOpen 
                        ? 'bg-green-100 text-green-800 border-green-200' 
                        : 'bg-gray-100 text-gray-600 border-gray-200'
                      } font-medium px-3 py-1`}
                    >
                      {shop.isOpen ? "Open" : "Closed"}
                    </Badge>
                  </div>
                  <p className="text-gray-600 mb-3 text-lg">{shop.description}</p>
                  <div className="flex items-center text-gray-600 space-x-6">
                    <div className="flex items-center">
                      <MapPin className="w-5 h-5 mr-2 text-blue-500" />
                      <span className="font-medium">{shop.location}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 mr-2 text-green-500" />
                      <span className={`font-medium ${shop.isOpen ? 'text-green-600' : 'text-gray-500'}`}>
                        {shop.isOpen ? "Currently Open" : "Currently Closed"}
                      </span>
                    </div>
                    <div className="flex items-center text-yellow-500">
                      <Star className="w-5 h-5 fill-current mr-1" />
                      <span className="text-gray-600 font-medium">4.8 (124 reviews)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Cart Sidebar */}
            {cart.length > 0 && (
              <Card className="w-96 border-0 shadow-2xl bg-white/90 backdrop-blur-sm ml-8">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-xl">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center mr-3">
                      <ShoppingCart className="w-4 h-4 text-white" />
                    </div>
                    Your Order ({cart.reduce((acc, item) => acc + item.quantity, 0)} items)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                    {cart.map(item => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-600">
                            ${item.price.toFixed(2)} × {item.quantity}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeFromCart(item.id)}
                            className="w-8 h-8 p-0 border-gray-200 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addToCart(item)}
                            className="w-8 h-8 p-0 border-gray-200 hover:border-green-300 hover:bg-green-50 hover:text-green-600"
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="ml-4 font-bold text-gray-900">
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-gray-200 pt-4 mb-6">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-2xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        ${getTotalPrice().toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <Button 
                    onClick={handlePlaceOrder} 
                    className="w-full h-12 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" 
                    disabled={!shop.isOpen}
                  >
                    {shop.isOpen ? 'Send Order Request' : 'Shop Closed'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {orderPlaced && (
          <Alert className="mb-8 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <AlertDescription className="text-blue-800 font-medium text-lg">
                  🚀 Order request sent successfully!
                </AlertDescription>
                <AlertDescription className="text-blue-700 text-sm mt-1">
                  Order ID: #{placedOrderId} - Waiting for {shop.name} to accept your order. You can check the status in your orders section.
                </AlertDescription>
              </div>
            </div>
          </Alert>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <Button 
            onClick={() => router.push('/student/orders')}
            variant="outline"
            className="border-blue-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            View My Orders
          </Button>
        </div>

        {/* Available Items Section */}
        {availableItems.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center mb-8">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-4"></div>
              <h2 className="text-3xl font-bold text-gray-900">Available Now</h2>
              <Badge className="ml-4 bg-green-100 text-green-800 border-green-200 font-medium">
                {availableItems.length} items
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableItems.map((item: any) => (
                <Card key={item.id} className="group hover:shadow-2xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm hover:-translate-y-2">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Package className="w-6 h-6 text-white" />
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200 font-medium">
                        Available
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-200">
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
                    {shop.isOpen ? (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeFromCart(item.id)}
                            disabled={getItemQuantity(item.id) === 0}
                            className="w-8 h-8 p-0 border-gray-200 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center font-medium text-lg">{getItemQuantity(item.id)}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addToCart(item)}
                            className="w-8 h-8 p-0 border-gray-200 hover:border-green-300 hover:bg-green-50 hover:text-green-600"
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                        <Button 
                          onClick={() => addToCart(item)} 
                          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                          Add to Cart
                        </Button>
                      </div>
                    ) : (
                      <Button disabled className="w-full bg-gray-100 text-gray-500 cursor-not-allowed">
                        Shop Closed
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Unavailable Items Section */}
        {unavailableItems.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center mb-8">
              <div className="w-3 h-3 bg-gray-400 rounded-full mr-4"></div>
              <h2 className="text-3xl font-bold text-gray-900">Currently Unavailable</h2>
              <Badge variant="secondary" className="ml-4 font-medium">
                {unavailableItems.length} items
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {unavailableItems.map((item: any) => (
                <Card key={item.id} className="opacity-60 border-0 bg-white/60 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-12 h-12 bg-gray-400 rounded-xl flex items-center justify-center">
                        <Package className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="secondary" className="bg-gray-100 text-gray-600 font-medium">
                        Unavailable
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-bold text-gray-700">
                      {item.name}
                    </CardTitle>
                    <CardDescription className="text-gray-500 line-clamp-2 mb-3">
                      {item.description}
                    </CardDescription>
                    <div className="text-2xl font-bold text-gray-500">
                      ${item.price.toFixed(2)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Button disabled className="w-full bg-gray-100 text-gray-500 cursor-not-allowed">
                      Currently Unavailable
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {shop.menu.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Package className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No menu items available</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              This shop hasn't added any menu items yet. Check back later for delicious options!
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
