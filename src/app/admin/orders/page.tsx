
'use client';

import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { useFirestore, useCollection, useUser } from '@/firebase';
import { useMemoFirebase } from '@/firebase/provider';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type Order = {
  id: string;
  userEmail: string;
  orderDate: Timestamp;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  totalAmount: number;
};

// Helper function to format the Firestore Timestamp
function formatDateTime(timestamp: Timestamp | null | undefined) {
  if (!timestamp) return 'N/A';
  return timestamp.toDate().toLocaleString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminOrdersPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  // Memoize the query to fetch orders, ordered by date descending
  // This query will only run if the user is authenticated.
  const ordersQuery = useMemoFirebase(
    () =>
      user
        ? query(collection(firestore, 'orders'), orderBy('orderDate', 'desc'))
        : null,
    [firestore, user]
  );

  const { data: orders, isLoading } = useCollection<Order>(ordersQuery);

  if (isUserLoading) {
     return (
       <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
         <PageHeader
          title="Orders"
          description="View and manage all customer orders in real-time."
        />
        <Card>
           <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>
              Loading customer orders...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-5 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-20" />
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Skeleton className="h-5 w-48" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-5 w-20 ml-auto" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container py-24 text-center">
        <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-4 text-3xl font-bold tracking-tight">
          Access Denied
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Please sign in to view your orders.
        </p>
         <Button asChild className="mt-6">
            <Link href="/">Go to Homepage</Link>
        </Button>
      </div>
    );
  }


  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader
        title="Orders"
        description="View and manage all customer orders in real-time."
      />
      <Card>
        <CardHeader>
          <CardTitle>All Orders</CardTitle>
          <CardDescription>
            A real-time list of all orders from your customers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-5 w-40" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-20" />
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Skeleton className="h-5 w-48" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-5 w-20 ml-auto" />
                    </TableCell>
                  </TableRow>
                ))}
              {orders?.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div className="font-medium">{order.userEmail}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{order.status}</Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {formatDateTime(order.orderDate)}
                  </TableCell>
                  <TableCell className="text-right">
                    ${order.totalAmount.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!isLoading && orders?.length === 0 && (
            <div className="text-center py-16">
              <h2 className="text-2xl font-semibold">No Orders Found</h2>
              <p className="text-muted-foreground mt-2">
                As customers place orders, they will appear here in real-time.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
