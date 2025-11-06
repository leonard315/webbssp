
'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection, useUser } from '@/firebase';
import { useMemoFirebase } from '@/firebase/provider';
import { collection, doc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { CreditCard, Landmark, CircleDollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';


type CartItem = {
    id: string;
    make: string;
    model: string;
    year: number;
    price: number;
    imageUrl: string;
    quantity: number;
};

const paymentMethods = [
    { id: 'cod', title: 'Cash on Delivery', icon: CircleDollarSign },
    { id: 'card', title: 'Credit/Debit Card', icon: CreditCard },
    { id: 'gcash', title: 'GCash', icon: () => <span className="font-bold text-lg">G</span> },
    { id: 'bank', title: 'Bank Transfer', icon: Landmark },
]

export default function CheckoutPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const router = useRouter();
    const { toast } = useToast();

    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('card');
    const [isProcessing, setIsProcessing] = useState(false);

    const cartItemsCollection = useMemoFirebase(
        () => (user ? collection(firestore, `users/${user.uid}/cartItems`) : null),
        [firestore, user]
    );
    const { data: cartItems } = useCollection<CartItem>(cartItemsCollection);

    const cartTotal = useMemo(() => {
        return cartItems?.reduce((total, item) => total + item.price * item.quantity, 0) || 0;
    }, [cartItems]);

    const handlePlaceOrder = async () => {
        if (!user || !cartItems || cartItems.length === 0 || !firestore) {
            toast({
                title: 'Error',
                description: 'Cannot place order. Your cart is empty or you are not signed in.',
                variant: 'destructive',
            });
            return;
        }
        
        setIsProcessing(true);

        try {
            const batch = writeBatch(firestore);
            const orderId = uuidv4();
            const orderRef = doc(firestore, 'orders', orderId);

            const orderData = {
                id: orderId,
                userId: user.uid,
                userEmail: user.email,
                items: cartItems,
                totalAmount: cartTotal,
                orderDate: serverTimestamp(),
                status: 'Pending',
                paymentMethod: paymentMethods.find(p => p.id === selectedPaymentMethod)?.title || 'Unknown',
            };
            batch.set(orderRef, orderData);

            // Delete items from cart
            cartItems.forEach(item => {
                const cartItemRef = doc(firestore, `users/${user.uid}/cartItems`, item.id);
                batch.delete(cartItemRef);
            });

            await batch.commit();
            
            router.push(`/checkout/success?orderId=${orderId}`);

        } catch (error: any) {
            console.error("Order placement failed: ", error);
            toast({
                title: 'Order Failed',
                description: error.message || 'There was a problem placing your order.',
                variant: 'destructive',
            });
            setIsProcessing(false);
        }
    };
    
    return (
        <div className="container py-12">
            <h1 className="text-3xl font-bold mb-8">Checkout</h1>
            <div className="grid md:grid-cols-3 gap-12 items-start">
                <div className="md:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Method</CardTitle>
                             <CardDescription>Select how you'd like to pay for your new car.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <RadioGroup value={selectedPaymentMethod} onValueChange={setSelectedPaymentMethod} className="grid md:grid-cols-2 gap-4">
                                {paymentMethods.map((method) => (
                                <Label key={method.id} htmlFor={method.id} className={cn("flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer", {"border-primary": selectedPaymentMethod === method.id})}>
                                     <RadioGroupItem value={method.id} id={method.id} className="sr-only" />
                                     <method.icon className="mb-3 h-6 w-6" />
                                     {method.title}
                                </Label>
                                ))}
                            </RadioGroup>

                            {selectedPaymentMethod === 'card' && (
                                <div className="mt-6 border-t pt-6">
                                    <h3 className="font-semibold mb-4">Card Details</h3>
                                    <div className="grid gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="card-number">Card Number</Label>
                                            <Input id="card-number" placeholder="**** **** **** ****" />
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="expiry">Expiry</Label>
                                                <Input id="expiry" placeholder="MM/YY" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="cvc">CVC</Label>
                                                <Input id="cvc" placeholder="123" />
                                            </div>
                                             <div className="space-y-2">
                                                <Label htmlFor="zip">ZIP</Label>
                                                <Input id="zip" placeholder="10001" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                 <div className="md:col-span-1 space-y-8">
                     <Card>
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           {cartItems?.map(item => (
                             <div key={item.id} className="flex items-center gap-4">
                               <Image src={item.imageUrl} alt={item.make} width={80} height={60} className="rounded-md object-cover" />
                               <div className="flex-1">
                                 <p className="font-medium">{item.make} {item.model}</p>
                                 <p className="text-sm text-muted-foreground">${item.price.toLocaleString()}</p>
                               </div>
                               <p className="font-semibold">${item.price.toLocaleString()}</p>
                             </div>
                           ))}
                            <div className="border-t pt-4 mt-4 space-y-2">
                               <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>${cartTotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span>${cartTotal.toLocaleString()}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                     <Button onClick={handlePlaceOrder} className="w-full" size="lg" disabled={isProcessing}>
                        {isProcessing ? 'Processing...' : 'Place Order'}
                    </Button>
                </div>
            </div>
        </div>
    )
}
