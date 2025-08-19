"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import axios from "axios"
import { useAuth } from "./AuthContext" // Make sure AuthContext handles token storage

interface MenuItem {
  _id: string
  name: string
  description: string
  price: number
  available: boolean
}

interface Shop {
  _id: string
  name: string
  description: string
  location: string
  isOpen: boolean
  ownerId: string
  menu: MenuItem[]
}

interface Order {
  _id: string
  studentId: string
  studentName: string
  shopId: string
  shopName: string
  items: CartItem[]
  totalAmount: number
  status: "pending" | "accepted" | "rejected" | "completed"
  createdAt: string
  acceptedAt?: string
  rejectedAt?: string
}

interface CartItem {
  _id: string
  name: string
  price: number
  quantity: number
}

interface ShopContextType {
  shops: Shop[]
  getShopById: (id: string) => Shop | undefined
  updateShop: (shopId: string, updates: Partial<Shop>) => Promise<void>
  addMenuItem: (shopId: string, item: Omit<MenuItem, "_id">) => Promise<void>
  updateMenuItem: (shopId: string, itemId: string, updates: Partial<MenuItem>) => Promise<void>
  deleteMenuItem: (shopId: string, itemId: string) => Promise<void>
  orders: Order[]
  placeOrder: (shopId: string, items: CartItem[]) => Promise<void>
  acceptOrder: (orderId: string) => Promise<void>
  rejectOrder: (orderId: string) => Promise<void>
  getOrdersByShop: (shopId: string) => Promise<void>
  getOrdersByStudent: (studentId: string) => Promise<void>
}

const ShopContext = createContext<ShopContextType | undefined>(undefined)

export function ShopProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth()
  const [shops, setShops] = useState<Shop[]>([])
  const [orders, setOrders] = useState<Order[]>([])

  const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  })

  // Fetch shops when user logs in
  useEffect(() => {
    if (token) {
      api.get("/shops").then(res => setShops(res.data))
    }
  }, [token])

  const getShopById = (id: string) => shops.find(shop => shop._id === id)

  const updateShop = async (shopId: string, updates: Partial<Shop>) => {
    await api.put(`/shops/${shopId}`, updates)
    const res = await api.get("/shops")
    setShops(res.data)
  }

  const addMenuItem = async (shopId: string, item: Omit<MenuItem, "_id">) => {
    await api.post(`/shops/${shopId}/menu`, item)
    const res = await api.get("/shops")
    setShops(res.data)
  }

  const updateMenuItem = async (shopId: string, itemId: string, updates: Partial<MenuItem>) => {
    await api.put(`/shops/${shopId}/menu/${itemId}`, updates)
    const res = await api.get("/shops")
    setShops(res.data)
  }

  const deleteMenuItem = async (shopId: string, itemId: string) => {
    await api.delete(`/shops/${shopId}/menu/${itemId}`)
    const res = await api.get("/shops")
    setShops(res.data)
  }

  const placeOrder = async (shopId: string, items: CartItem[]) => {
    await api.post("/orders", {
      studentId: user.id,
      studentName: user.name,
      shopId,
      items
    })
    const res = await api.get(`/orders/student/${user._id}`)
    setOrders(res.data)
  }

  const acceptOrder = async (orderId: string) => {
    await api.put(`/orders/${orderId}/accept`)
    const res = await api.get(`/orders/shop/${user._id}`)
    setOrders(res.data)
  }

  const rejectOrder = async (orderId: string) => {
    await api.put(`/orders/${orderId}/reject`)
    const res = await api.get(`/orders/shop/${user._id}`)
    setOrders(res.data)
  }

  const getOrdersByShop = async (shopId: string) => {
    const res = await api.get(`/orders/shop/${shopId}`)
    setOrders(res.data)
  }

  const getOrdersByStudent = async (studentId: string) => {
    const res = await api.get(`/orders/student/${studentId}`)
    setOrders(res.data)
  }

  return (
    <ShopContext.Provider
      value={{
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
      }}
    >
      {children}
    </ShopContext.Provider>
  )
}

export function useShops() {
  const context = useContext(ShopContext)
  if (!context) throw new Error("useShops must be used within a ShopProvider")
  return context
}
