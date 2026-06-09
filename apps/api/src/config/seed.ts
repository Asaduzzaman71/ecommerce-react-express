import { db } from './database'
import bcrypt from 'bcryptjs'

async function seed() {
  console.log('Seeding database...')

  // Admin user
  const passwordHash = await bcrypt.hash('admin123', 10)

  const admin = await db.user.upsert({
    where: { email: 'admin@shop.com' },
    update: {},
    create: {
      email: 'admin@shop.com',
      name: 'Admin',
      passwordHash,
      role: 'ADMIN',
    },
  })

  console.log(`Admin user ready: ${admin.email}`)

  // Categories
  const categories = await Promise.all([
    db.category.upsert({
      where: { slug: 'electronics' },
      update: {},
      create: { name: 'Electronics', slug: 'electronics' },
    }),
    db.category.upsert({
      where: { slug: 'clothing' },
      update: {},
      create: { name: 'Clothing', slug: 'clothing' },
    }),
    db.category.upsert({
      where: { slug: 'footwear' },
      update: {},
      create: { name: 'Footwear', slug: 'footwear' },
    }),
    db.category.upsert({
      where: { slug: 'accessories' },
      update: {},
      create: { name: 'Accessories', slug: 'accessories' },
    }),
  ])

  console.log(`${categories.length} categories ready`)

  const [electronics, clothing, footwear, accessories] = categories

  // Sample products
  const products = [
    {
      name: 'Wireless Noise-Cancelling Headphones',
      description: 'Premium over-ear headphones with active noise cancellation and 30-hour battery life.',
      price: 299.99,
      compareAtPrice: 399.99,
      stock: 50,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
      slug: 'wireless-noise-cancelling-headphones',
      categoryId: electronics.id,
    },
    {
      name: 'Mechanical Gaming Keyboard',
      description: 'Tactile mechanical switches with RGB backlight and aluminum frame.',
      price: 149.99,
      stock: 30,
      imageUrl: 'https://images.unsplash.com/photo-1601445638532-3bfdb2d2c3dd?w=500',
      images: ['https://images.unsplash.com/photo-1601445638532-3bfdb2d2c3dd?w=500'],
      slug: 'mechanical-gaming-keyboard',
      categoryId: electronics.id,
    },
    {
      name: 'Classic Cotton T-Shirt',
      description: '100% organic cotton crew-neck t-shirt, available in multiple colors.',
      price: 29.99,
      compareAtPrice: 39.99,
      stock: 200,
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
      images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'],
      slug: 'classic-cotton-t-shirt',
      categoryId: clothing.id,
    },
    {
      name: 'Slim Fit Chino Pants',
      description: 'Versatile slim-fit chinos made from stretch cotton blend.',
      price: 59.99,
      stock: 80,
      imageUrl: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500',
      images: ['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500'],
      slug: 'slim-fit-chino-pants',
      categoryId: clothing.id,
    },
    {
      name: 'Running Sneakers',
      description: 'Lightweight and breathable running shoes with cushioned sole.',
      price: 89.99,
      compareAtPrice: 119.99,
      stock: 60,
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'],
      slug: 'running-sneakers',
      categoryId: footwear.id,
    },
    {
      name: 'Leather Chelsea Boots',
      description: 'Classic Chelsea boots crafted from genuine leather with elastic side panels.',
      price: 179.99,
      stock: 25,
      imageUrl: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=500',
      images: ['https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=500'],
      slug: 'leather-chelsea-boots',
      categoryId: footwear.id,
    },
    {
      name: 'Leather Bifold Wallet',
      description: 'Slim genuine leather bifold wallet with RFID blocking.',
      price: 49.99,
      stock: 100,
      imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500',
      images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=500'],
      slug: 'leather-bifold-wallet',
      categoryId: accessories.id,
    },
    {
      name: 'Polarized Sunglasses',
      description: 'UV400 polarized lenses in a lightweight titanium frame.',
      price: 129.99,
      compareAtPrice: 159.99,
      stock: 40,
      imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500',
      images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500'],
      slug: 'polarized-sunglasses',
      categoryId: accessories.id,
    },
  ]

  for (const product of products) {
    await db.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    })
  }

  console.log(`${products.length} products ready`)
  console.log('\nDone! Login credentials:')
  console.log('  Email:    admin@shop.com')
  console.log('  Password: admin123')
}

seed()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
