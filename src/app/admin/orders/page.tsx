'use client';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart } from 'lucide-react';

export default function AdminOrdersPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Orders" description="View and manage customer orders." />
      <Card>
        <CardHeader>
          <CardTitle>All Orders</CardTitle>
          <CardDescription>A list of all orders from your customers.</CardDescription>
        </CardHeader>
        <CardContent>
           <div className="text-center py-16">
                <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground" />
                <h2 className="text-2xl font-semibold mt-4">No Orders Found</h2>
                <p className="text-muted-foreground mt-2">When customers place orders, they will appear here.</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
