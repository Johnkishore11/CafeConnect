"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  available: boolean
}

interface Shop {
  id: string
  name: string
  description: string
  location: string
  isOpen: boolean
  ownerId: string
  menu: MenuItem[]
}

interface Order {
  id: string
  studentId: string
  studentName: string
  shopId: string
  shopName: string
  items: CartItem[]
  totalAmount: number
  status: 'pending' | 'accepted' | 'rejected' | 'completed'
  createdAt: string
  acceptedAt?: string
  rejectedAt?: string
}

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

interface ShopContextType {
  shops: Shop[]
  getShopById: (id: string) => Shop | undefined
  updateShop: (shopId: string, updates: Partial<Shop>) => void
  addMenuItem: (shopId: string, item: Omit<MenuItem, 'id'>) => void
  updateMenuItem: (shopId: string, itemId: string, updates: Partial<MenuItem>) => void
  deleteMenuItem: (shopId: string, itemId: string) => void
  orders: Order[]
  placeOrder: (studentId: string, studentName: string, shopId: string, shopName: string, items: CartItem[]) => string
  acceptOrder: (orderId: string) => void
  rejectOrder: (orderId: string) => void
  getOrdersByShop: (shopId: string) => Order[]
  getOrdersByStudent: (studentId: string) => Order[]
}

const ShopContext = createContext<ShopContextType | undefined>(undefined)

export function ShopProvider({ children }: { children: ReactNode }) {
  const [shops, setShops] = useState<Shop[]>([])
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    const savedShops = JSON.parse(localStorage.getItem('shops') || '[]')
    const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]')
    setShops(savedShops)
    setOrders(savedOrders)
  }, [])

  const getShopById = (id: string) => {
    return shops.find(shop => shop.id === id)
  }

  const updateShop = (shopId: string, updates: Partial<Shop>) => {
    const updatedShops = shops.map(shop => 
      shop.id === shopId ? { ...shop, ...updates } : shop
    )
    setShops(updatedShops)
    localStorage.setItem('shops', JSON.stringify(updatedShops))
  }

  const addMenuItem = (shopId: string, item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: Date.now().toString()
    }
    
    const updatedShops = shops.map(shop => 
      shop.id === shopId 
        ? { ...shop, menu: [...shop.menu, newItem] }
        : shop
    )
    setShops(updatedShops)
    localStorage.setItem('shops', JSON.stringify(updatedShops))
  }

  const updateMenuItem = (shopId: string, itemId: string, updates: Partial<MenuItem>) => {
    const updatedShops = shops.map(shop => 
      shop.id === shopId 
        ? {
            ...shop,
            menu: shop.menu.map(item => 
              item.id === itemId ? { ...item, ...updates } : item
            )
          }
        : shop
    )
    setShops(updatedShops)
    localStorage.setItem('shops', JSON.stringify(updatedShops))
  }

  const deleteMenuItem = (shopId: string, itemId: string) => {
    const updatedShops = shops.map(shop => 
      shop.id === shopId 
        ? { ...shop, menu: shop.menu.filter(item => item.id !== itemId) }
        : shop
    )
    setShops(updatedShops)
    localStorage.setItem('shops', JSON.stringify(updatedShops))
  }

  const placeOrder = (studentId: string, studentName: string, shopId: string, shopName: string, items: CartItem[]): string => {
    const newOrder: Order = {
      id: Date.now().toString(),
      studentId,
      studentName,
      shopId,
      shopName,
      items,
      totalAmount: items.reduce((total, item) => total + (item.price * item.quantity), 0),
      status: 'pending',
      createdAt: new Date().toISOString()
    }
    
    const updatedOrders = [...orders, newOrder]
    setOrders(updatedOrders)
    localStorage.setItem('orders', JSON.stringify(updatedOrders))
    return newOrder.id
  }

  const acceptOrder = (orderId: string) => {
    const updatedOrders = orders.map(order => 
      order.id === orderId 
        ? { ...order, status: 'accepted' as const, acceptedAt: new Date().toISOString() }
        : order
    )
    setOrders(updatedOrders)
    localStorage.setItem('orders', JSON.stringify(updatedOrders))
  }

  const rejectOrder = (orderId: string) => {
    const updatedOrders = orders.map(order => 
      order.id === orderId 
        ? { ...order, status: 'rejected' as const, rejectedAt: new Date().toISOString() }
        : order
    )
    setOrders(updatedOrders)
    localStorage.setItem('orders', JSON.stringify(updatedOrders))
  }

  const getOrdersByShop = (shopId: string) => {
    return orders.filter(order => order.shopId === shopId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }

  const getOrdersByStudent = (studentId: string) => {
    return orders.filter(order => order.studentId === studentId).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }

  return (
    <ShopContext.Provider value={{
      shops,
      getShopById,
      updateShop,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      orders,
      placeOrder,
      acceptOrder,
      rejectOrder,
      getOrdersByShop,
      getOrdersByStudent
    }}>
      {children}
    </ShopContext.Provider>
  )
}

export function useShops() {
  const context = useContext(ShopContext)
  if (context === undefined) {
    throw new Error('useShops must be used within a ShopProvider')
  }
  return context
}
