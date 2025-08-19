"use client"

import { useAuth } from '../../contexts/AuthContext'
import { useShops } from '../../contexts/ShopContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Store, MapPin, Clock, LogOut, Search, Filter, Star, ChefHat } from 'lucide-react'
import { Input } from '@/components/ui/input'

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const { shops } = useShops()
  const router = useRouter()

  useEffect(() => {
    if (!user || user.role !== 'student') {
      router.push('/')
    }
  }, [user, router])

  if (!user) return null

  const handleShopClick = (shopId: string) => {
    router.push(`/student/shop/${shopId}`)
  }

  const openShops = shops.filter(shop => shop.isOpen)
  const closedShops = shops.filter(shop => !shop.isOpen)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <Store className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Campus Shops
                </h1>
                <p className="text-gray-600">Welcome back, <span className="font-semibold text-blue-600">{user.name}</span>!</p>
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
        {/* Search and Filter Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search for shops..."
                className="pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl bg-white/80 backdrop-blur-sm"
              />
            </div>
            <Button variant="outline" className="h-12 px-6 border-gray-200 hover:border-blue-300 hover:bg-blue-50 rounded-xl">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Open Now</p>
                  <p className="text-3xl font-bold">{openShops.length}</p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Store className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Total Shops</p>
                  <p className="text-3xl font-bold">{shops.length}</p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <ChefHat className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Menu Items</p>
                  <p className="text-3xl font-bold">{shops.reduce((acc, shop) => acc + shop.menu.length, 0)}</p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Open Shops Section */}
        {openShops.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center mb-6">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
              <h2 className="text-2xl font-bold text-gray-900">Open Now</h2>
              <Badge className="ml-3 bg-green-100 text-green-800 border-green-200">
                {openShops.length} shops
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {openShops.map((shop) => (
                <Card 
                  key={shop.id} 
                  className="group hover:shadow-2xl transition-all duration-300 cursor-pointer border-0 bg-white/80 backdrop-blur-sm hover:-translate-y-2"
                  onClick={() => handleShopClick(shop.id)}
                >
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <Store className="w-6 h-6 text-white" />
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200 font-medium">
                        Open
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                      {shop.name}
                    </CardTitle>
                    <CardDescription className="text-gray-600 line-clamp-2">
                      {shop.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-2 text-blue-500" />
                        <span>{shop.location}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-2 text-green-500" />
                        <span className="text-green-600 font-medium">Currently Open</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                        <span className="text-sm text-gray-600">
                          <span className="font-semibold text-gray-900">{shop.menu.length}</span> items available
                        </span>
                        <div className="flex items-center text-yellow-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm text-gray-600 ml-1">4.8</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Closed Shops Section */}
        {closedShops.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <div className="w-3 h-3 bg-gray-400 rounded-full mr-3"></div>
              <h2 className="text-2xl font-bold text-gray-900">Currently Closed</h2>
              <Badge variant="secondary" className="ml-3">
                {closedShops.length} shops
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {closedShops.map((shop) => (
                <Card 
                  key={shop.id} 
                  className="opacity-75 hover:opacity-90 transition-opacity duration-300 cursor-pointer border-0 bg-white/60 backdrop-blur-sm"
                  onClick={() => handleShopClick(shop.id)}
                >
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="w-12 h-12 bg-gray-400 rounded-xl flex items-center justify-center">
                        <Store className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                        Closed
                      </Badge>
                    </div>
                    <CardTitle className="text-xl font-bold text-gray-700">
                      {shop.name}
                    </CardTitle>
                    <CardDescription className="text-gray-500 line-clamp-2">
                      {shop.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPin className="w-4 h-4 mr-2" />
                        <span>{shop.location}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>Currently Closed</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                        <span className="text-sm text-gray-500">
                          <span className="font-semibold">{shop.menu.length}</span> items
                        </span>
                        <div className="flex items-center text-gray-400">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm ml-1">4.8</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {shops.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Store className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No shops available</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Check back later for available shops on campus. New shops are being added regularly!
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
