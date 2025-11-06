
'use client';

import Image from 'next/image';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection, doc, setDoc } from 'firebase/firestore';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useMemoFirebase } from '@/firebase/provider';
import { Skeleton } from '@/components/ui/skeleton';
import { placeholderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { useRouter } from 'next/navigation';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Separator } from '@/components/ui/separator';

type Car = {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  color: string;
  imageUrl: string;
  description: string;
  engine: string;
  horsepower: number;
  transmission: string;
};

function CarCard({ car, onAddToCart }: { car: Car, onAddToCart: (car: Car) => void }) {
  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <CardHeader className="p-0">
        <Link href={`/inventory/${car.id}`} className='cursor-pointer'>
            <Image
            alt={`${car.make} ${car.model}`}
            className="rounded-t-lg object-cover w-full aspect-video"
            height="250"
            src={car.imageUrl}
            width="400"
            />
        </Link>
      </CardHeader>
      <CardContent className="p-6 flex-grow">
        <p className="text-sm text-muted-foreground">{car.year} &bull; {car.mileage.toLocaleString()} miles</p>
        <CardTitle className="mt-1 text-2xl">{car.make} {car.model}</CardTitle>
        <p className="text-2xl font-bold mt-4">${car.price.toLocaleString()}</p>
        
        <Separator className="my-4" />

        <div className="grid grid-cols-3 gap-4 text-sm text-center">
            <div>
                <p className="text-muted-foreground">Engine</p>
                <p className="font-semibold">{car.engine}</p>
            </div>
            <div>
                <p className="text-muted-foreground">Horsepower</p>
                <p className="font-semibold">{car.horsepower} hp</p>
            </div>
            <div>
                <p className="text-muted-foreground">Transmission</p>
                <p className="font-semibold">{car.transmission}</p>
            </div>
        </div>

      </CardContent>
      <CardFooter className="p-6 pt-0 mt-auto">
         <Button onClick={() => onAddToCart(car)} className="w-full">Add to Cart</Button>
      </CardFooter>
    </Card>
  );
}

function CarCardSkeleton() {
  return (
    <Card className="flex flex-col">
      <Skeleton className="rounded-t-lg w-full aspect-video" />
      <CardContent className="p-6 flex-grow">
        <Skeleton className="h-4 w-1/2 mb-2" />
        <Skeleton className="h-7 w-3/4 mb-4" />
        <Skeleton className="h-8 w-1/3 mb-6" />
        <Separator className="my-4" />
         <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="space-y-1"><Skeleton className="h-4 w-12 mx-auto"/><Skeleton className="h-5 w-16 mx-auto"/></div>
            <div className="space-y-1"><Skeleton className="h-4 w-16 mx-auto"/><Skeleton className="h-5 w-12 mx-auto"/></div>
            <div className="space-y-1"><Skeleton className="h-4 w-20 mx-auto"/><Skeleton className="h-5 w-16 mx-auto"/></div>
        </div>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  )
}

export default function InventoryPage() {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const carsCollection = useMemoFirebase(() => collection(firestore, 'cars'), [firestore]);
  const { data: cars, isLoading } = useCollection<Car>(carsCollection);

  const displayCars = (!isLoading && cars && cars.length > 0) 
    ? cars 
    : placeholderImages.map(p => ({
        id: p.id,
        make: p.description.split(' ')[0],
        model: p.description.split(' ').slice(1).join(' '),
        year: 2023,
        price: 150000,
        mileage: 100,
        color: 'Various',
        imageUrl: p.imageUrl,
        description: `Experience the pinnacle of automotive engineering and design. This ${p.description} is a true masterpiece.`,
        engine: "V8",
        horsepower: 600,
        transmission: "Auto"
      }));

  const handleAddToCart = (car: Car) => {
    if (isUserLoading) return;
    if (!user) {
      toast({
        title: 'Please sign in',
        description: 'You need to be signed in to add items to your cart.',
      });
      // Optionally, trigger sign-in sheet to open
      return;
    }

    if (!firestore) return;

    const cartItemId = uuidv4();
    const cartItemRef = doc(firestore, `users/${user.uid}/cartItems`, cartItemId);
    const cartItemData = {
        id: cartItemId,
        carId: car.id,
        quantity: 1,
        ...car // Storing car details directly in cart for easy display
    };
    
    // Using non-blocking update
    addDocumentNonBlocking(collection(firestore, `users/${user.uid}/cartItems`), cartItemData);

    toast({
      title: 'Added to Cart',
      description: `${car.make} ${car.model} has been added to your cart.`,
      action: (
        <Button variant="outline" size="sm" onClick={() => router.push('/cart')}>
            View Cart
        </Button>
      )
    });
  };


  return (
    <div className="container py-12">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Our Inventory</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Explore our hand-picked selection of the finest sportscars.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {isLoading && Array.from({ length: 8 }).map((_, i) => <CarCardSkeleton key={i} />)}
        {!isLoading && displayCars.map((car) => (
          <CarCard key={car.id} car={car} onAddToCart={handleAddToCart} />
        ))}
      </div>
      
      { !isLoading && displayCars?.length === 0 && (
        <div className="text-center py-16">
            <h2 className="text-2xl font-semibold">Inventory Coming Soon</h2>
            <p className="text-muted-foreground mt-2">We are currently updating our listings. Please check back shortly.</p>
        </div>
      )}
    </div>
  );
}

    