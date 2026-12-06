package postgres

import (
    "context"
    "encoding/json"
)

type Product struct {
    ID string `json:"id"`
    Name string `json:"name"`
    Category string `json:"category"`
    Metal string `json:"metal"`
    Stone string `json:"stone"`
    Description string `json:"description"`
    Price float64 `json:"price"`
    Images json.RawMessage `json:"images"`
}

func (r *OrderRepo) Products(ctx context.Context) ([]Product, error) {
    rows, err := r.pool.Query(ctx, "SELECT id, name, category, metal, stone, description, unit_price_kopecks, images FROM products ORDER BY id")
    if err != nil { return nil, err }
    defer rows.Close()
    products := []Product{}
    for rows.Next() {
        var p Product
        var kopecks int64
        if err := rows.Scan(&p.ID,&p.Name,&p.Category,&p.Metal,&p.Stone,&p.Description,&kopecks,&p.Images); err != nil { return nil, err }
        p.Price = float64(kopecks)/100
        products = append(products,p)
    }
    return products, rows.Err()
}
