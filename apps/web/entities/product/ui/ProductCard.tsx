import { Card, CardContent, CardFooter, CardHeader } from "@workspace/ui/components/card"
import { Product } from "../model/types"
import Image from "next/image"

interface ProductCardProps {
    product: Product
}

export default function ProductCard({product}: ProductCardProps){
    return(
        <Card>
            <CardHeader>
                <Image src={product.image} alt="Изделия" loading="lazy" width={300} height={300} />
            </CardHeader>
            <CardContent>
                <h2>{product.name}</h2>
                <span>{product.type}</span>
            </CardContent>
            <CardFooter>
                <span>{product.price.toFixed(2)} ₽</span>
            </CardFooter>
        </Card>
    )
}