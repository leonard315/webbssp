'use client';

import Image from 'next/image';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useMemoFirebase } from '@/firebase/provider';
import { Skeleton } from '@/components/ui/skeleton';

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
};

function CarCard({ car }: { car: Car }) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="p-0">
        <Image
          alt={`${car.make} ${car.model}`}
          className="rounded-t-lg object-cover w-full aspect-video"
          height="250"
          src={car.imageUrl}
          width="400"
        />
      </CardHeader>
      <CardContent className="p-6 flex-grow">
        <CardTitle>{car.make} {car.model}</CardTitle>
        <p className="text-muted-foreground text-sm">{car.year} &bull; {car.mileage.toLocaleString()} miles</p>
        <p className="text-2xl font-bold mt-2">${car.price.toLocaleString()}</p>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button asChild className="w-full">
          <Link href={`/inventory/${car.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function CarCardSkeleton() {
  return (
    <Card className="flex flex-col">
      <Skeleton className="rounded-t-lg w-full aspect-video" />
      <CardContent className="p-6 flex-grow">
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-4" />
        <Skeleton className="h-8 w-1/3" />
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  )
}

export default function InventoryPage() {
  const firestore = useFirestore();
  const carsCollection = useMemoFirebase(() => collection(firestore, 'cars'), [firestore]);
  const { data: cars, isLoading } = useCollection<Car>(carsCollection);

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
        {cars?.map((car) => (
          <CarCard key={car.id} car={car} />
        ))}
      </div>
      
      { !isLoading && cars?.length === 0 && (
        <div className="text-center py-16">
            <h2 className="text-2xl font-semibold">Inventory Coming Soon</h2>
            <p className="text-muted-foreground mt-2">We are currently updating our listings. Please check back shortly.</p>
        </div>
      )}
    </div>
  );
}
