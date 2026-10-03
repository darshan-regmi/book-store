'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, Mail, Calendar, Download, ShoppingBag } from 'lucide-react';
import Image from 'next/image';

interface Order {
  id: string;
  items: Array<{
    bookId: string;
    title: string;
    author: string;
    coverImage: string;
    price: number;
    quantity: number;
    downloadUrl?: string;
  }>;
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: Date;
}

export default function ProfilePage() {
  const { user, userProfile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;

      try {
        const ordersRef = collection(db, 'orders');
        const q = query(
          ordersRef,
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        
        const snapshot = await getDocs(q);
        const ordersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate()
        })) as Order[];
        
        setOrders(ordersData);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  const completedOrders = orders.filter(order => order.status === 'completed');
  const totalSpent = completedOrders.reduce((sum, order) => sum + order.total, 0);
  const totalBooks = completedOrders.reduce((sum, order) => 
    sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
  );

  return (
    <ProtectedRoute>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
          <p className="text-gray-600">Manage your account and view your reading history</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Profile Info Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <CardTitle>{userProfile?.displayName || 'User'}</CardTitle>
                <CardDescription className="flex items-center justify-center space-x-1">
                  <Mail className="w-4 h-4" />
                  <span>{user?.email}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Role</span>
                    <Badge variant={userProfile?.role === 'admin' ? 'default' : 'secondary'}>
                      {userProfile?.role}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Member since</span>
                    <span className="text-sm font-medium">
                      {userProfile?.createdAt ? new Intl.DateTimeFormat('en-US', {
                        year: 'numeric',
                        month: 'short'
                      }).format(userProfile.createdAt) : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total spent</span>
                    <span className="text-sm font-medium">${totalSpent.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Books owned</span>
                    <span className="text-sm font-medium">{totalBooks}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="orders" className="space-y-6">
              <TabsList>
                <TabsTrigger value="orders">Order History</TabsTrigger>
                <TabsTrigger value="library">My Library</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="orders" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <ShoppingBag className="w-5 h-5" />
                      <span>Order History</span>
                    </CardTitle>
                    <CardDescription>
                      View your past purchases and download your books
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loading ? (
                      <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="animate-pulse border rounded-lg p-4">
                            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          </div>
                        ))}
                      </div>
                    ) : orders.length > 0 ? (
                      <div className="space-y-4">
                        {orders.map((order) => (
                          <div key={order.id} className="border rounded-lg p-4">
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h3 className="font-semibold">Order #{order.id.slice(-8)}</h3>
                                <p className="text-sm text-gray-600">
                                  {new Intl.DateTimeFormat('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  }).format(order.createdAt)}
                                </p>
                              </div>
                              <div className="text-right">
                                <Badge 
                                  variant={
                                    order.status === 'completed' ? 'default' :
                                    order.status === 'pending' ? 'secondary' : 'destructive'
                                  }
                                >
                                  {order.status}
                                </Badge>
                                <p className="text-lg font-semibold mt-1">
                                  ${order.total.toFixed(2)}
                                </p>
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              {order.items.map((item) => (
                                <div key={item.bookId} className="flex items-center space-x-4">
                                  <div className="relative w-12 h-16 flex-shrink-0">
                                    <Image
                                      src={item.coverImage}
                                      alt={item.title}
                                      fill
                                      className="object-cover rounded"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900 truncate">
                                      {item.title}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                      by {item.author}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-medium">
                                      ${item.price.toFixed(2)} × {item.quantity}
                                    </p>
                                    {order.status === 'completed' && (
                                      <Button variant="outline" size="sm" className="mt-1">
                                        <Download className="w-4 h-4 mr-1" />
                                        <a 
                                          href={item.downloadUrl || '#'} 
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                          className="text-inherit"
                                        >
                                          Download
                                        </a>
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No orders yet</p>
                        <p className="text-sm text-gray-500 mb-4">
                          Start building your digital library today
                        </p>
                        <Button>Browse Books</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="library" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>My Library</CardTitle>
                    <CardDescription>
                      All your purchased books in one place
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {completedOrders.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {completedOrders.flatMap(order => 
                          order.items.map(item => (
                            <div key={`${order.id}-${item.bookId}`} className="border rounded-lg p-4">
                              <div className="flex items-center space-x-3 mb-3">
                                <div className="relative w-12 h-16 flex-shrink-0">
                                  <Image
                                    src={item.coverImage}
                                    alt={item.title}
                                    fill
                                    className="object-cover rounded"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-medium text-gray-900 truncate">
                                    {item.title}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    by {item.author}
                                  </p>
                                </div>
                              </div>
                              <Button className="w-full" size="sm">
                                <Download className="w-4 h-4 mr-2" />
                                <a 
                                  href={item.downloadUrl || '#'} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-inherit"
                                >
                                  Download
                                </a>
                              </Button>
                            </div>
                          ))
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-gray-600 mb-4">Your library is empty</p>
                        <Button>Browse Books</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="settings" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Account Settings</CardTitle>
                    <CardDescription>
                      Manage your account preferences
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Email Address
                        </label>
                        <p className="text-gray-900">{user?.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Account Type
                        </label>
                        <p className="text-gray-900 capitalize">{userProfile?.role}</p>
                      </div>
                      <div className="pt-4 border-t">
                        <Button variant="outline">Update Profile</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}