import crypto from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { pool } from "@workspace/db";

const router = Router();
const TOKEN_SECRET = process.env.SESSION_SECRET ?? "development-session-secret";

type ProductRow = {
  id: number;
  name: string;
  category: string;
  price: string | number;
  image_url: string;
  rating: string | number;
  stock: number;
};

type UserRow = {
  id: number;
  name: string;
  email: string;
  password_hash: string;
};

type AuthRequest = Request & { userId?: number };

const sampleProducts = [
  ["Fresh Bananas", "Fruits & Vegetables", 48, "https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=600&q=80", 4.7, 120],
  ["Tomatoes", "Fruits & Vegetables", 32, "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80", 4.5, 90],
  ["Spinach Bunch", "Fruits & Vegetables", 28, "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80", 4.4, 70],
  ["Amul Milk 1L", "Dairy & Eggs", 66, "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80", 4.8, 160],
  ["Farm Eggs 12 Pack", "Dairy & Eggs", 105, "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80", 4.6, 85],
  ["Paneer Cubes", "Dairy & Eggs", 140, "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80", 4.7, 60],
  ["Masala Chips", "Snacks", 30, "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80", 4.3, 140],
  ["Roasted Almonds", "Snacks", 220, "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=600&q=80", 4.8, 45],
  ["Dark Chocolate", "Snacks", 120, "https://images.unsplash.com/photo-1606312619070-d48b4c652a52?auto=format&fit=crop&w=600&q=80", 4.6, 55],
  ["Orange Juice", "Beverages", 99, "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=600&q=80", 4.5, 70],
  ["Cold Coffee", "Beverages", 75, "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80", 4.4, 64],
  ["Coconut Water", "Beverages", 55, "https://images.unsplash.com/photo-1588413335653-34b770bca7c1?auto=format&fit=crop&w=600&q=80", 4.6, 80],
  ["Instant Poha", "Instant Food", 65, "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", 4.2, 100],
  ["Whole Wheat Bread", "Instant Food", 50, "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80", 4.5, 90],
  ["Oats Pack", "Instant Food", 155, "https://images.unsplash.com/photo-1614961233913-a5113a4a34ed?auto=format&fit=crop&w=600&q=80", 4.7, 72],
  ["Herbal Shampoo", "Personal Care", 180, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80", 4.3, 45],
  ["Toothpaste", "Personal Care", 95, "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=600&q=80", 4.6, 110],
  ["Hand Wash", "Personal Care", 85, "https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?auto=format&fit=crop&w=600&q=80", 4.4, 95],
];

function mapProduct(row: ProductRow) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    imageUrl: row.image_url,
    rating: Number(row.rating),
    stock: row.stock,
  };
}

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.pbkdf2Sync(password, salt, 120000, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(candidate, "hex"));
}

function signToken(userId: number) {
  const payload = Buffer.from(JSON.stringify({ userId })).toString("base64url");
  const signature = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function readToken(token: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId?: number };
  return typeof parsed.userId === "number" ? parsed.userId : null;
}

const ready = (async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price NUMERIC(10, 2) NOT NULL,
      image_url TEXT NOT NULL,
      rating NUMERIC(2, 1) NOT NULL DEFAULT 4.5,
      stock INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      total_price NUMERIC(10, 2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      address TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'mock_card',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS order_items (
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      PRIMARY KEY (order_id, product_id)
    );
  `);

  const count = await pool.query<{ count: string }>("SELECT COUNT(*) FROM products");
  if (Number(count.rows[0]?.count ?? 0) === 0) {
    for (const product of sampleProducts) {
      await pool.query(
        "INSERT INTO products (name, category, price, image_url, rating, stock) VALUES ($1, $2, $3, $4, $5, $6)",
        product,
      );
    }
  }
})();

async function withDatabase(_req: Request, _res: Response, next: NextFunction) {
  try {
    await ready;
    next();
  } catch (err) {
    next(err);
  }
}

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res).catch(next);
  };
}

async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.header("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const userId = token ? readToken(token) : null;
  if (!userId) {
    res.status(401).json({ message: "Please login to continue." });
    return;
  }
  req.userId = userId;
  next();
}

router.use(withDatabase);

router.post("/auth/signup", asyncRoute(async (req, res) => {
  const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
  if (!name || !email || !password || password.length < 6) {
    res.status(400).json({ message: "Name, email, and a 6+ character password are required." });
    return;
  }
  const result = await pool.query<UserRow>(
    "INSERT INTO users (name, email, password_hash) VALUES ($1, LOWER($2), $3) RETURNING id, name, email, password_hash",
    [name.trim(), email.trim(), hashPassword(password)],
  );
  const user = result.rows[0]!;
  res.json({ user: { id: user.id, name: user.name, email: user.email }, token: signToken(user.id) });
}));

router.post("/auth/login", asyncRoute(async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  const result = await pool.query<UserRow>("SELECT * FROM users WHERE email = LOWER($1)", [email ?? ""]);
  const user = result.rows[0];
  if (!user || !password || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ message: "Invalid email or password." });
    return;
  }
  res.json({ user: { id: user.id, name: user.name, email: user.email }, token: signToken(user.id) });
}));

router.get("/products", asyncRoute(async (req, res) => {
  const search = String(req.query.search ?? "").trim();
  const category = String(req.query.category ?? "").trim();
  const values: string[] = [];
  const where: string[] = [];
  if (search) {
    values.push(`%${search}%`);
    where.push(`(name ILIKE $${values.length} OR category ILIKE $${values.length})`);
  }
  if (category) {
    values.push(category);
    where.push(`category = $${values.length}`);
  }
  const sql = `SELECT * FROM products ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY category, name`;
  const result = await pool.query<ProductRow>(sql, values);
  res.json(result.rows.map(mapProduct));
}));

router.post("/products", asyncRoute(async (req, res) => {
  const { name, category, price, imageUrl, rating, stock } = req.body as Record<string, unknown>;
  const result = await pool.query<ProductRow>(
    "INSERT INTO products (name, category, price, image_url, rating, stock) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
    [name, category, price, imageUrl, rating, stock],
  );
  res.json(mapProduct(result.rows[0]!));
}));

router.put("/products/:id", asyncRoute(async (req, res) => {
  const { name, category, price, imageUrl, rating, stock } = req.body as Record<string, unknown>;
  const result = await pool.query<ProductRow>(
    "UPDATE products SET name = $1, category = $2, price = $3, image_url = $4, rating = $5, stock = $6 WHERE id = $7 RETURNING *",
    [name, category, price, imageUrl, rating, stock, Number(req.params.id)],
  );
  if (!result.rows[0]) {
    res.status(404).json({ message: "Product not found." });
    return;
  }
  res.json(mapProduct(result.rows[0]));
}));

router.delete("/products/:id", asyncRoute(async (req, res) => {
  await pool.query("DELETE FROM products WHERE id = $1", [Number(req.params.id)]);
  res.json({ success: true });
}));

router.get("/orders", requireAuth, asyncRoute(async (req: AuthRequest, res) => {
  const orders = await pool.query("SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC", [req.userId]);
  const response = [];
  for (const order of orders.rows) {
    const items = await pool.query<ProductRow & { quantity: number }>(
      "SELECT p.*, oi.quantity FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = $1",
      [order.id],
    );
    response.push({
      id: order.id,
      userId: order.user_id,
      totalPrice: Number(order.total_price),
      status: order.status,
      address: order.address,
      createdAt: order.created_at.toISOString(),
      items: items.rows.map((row) => ({ product: mapProduct(row), quantity: row.quantity })),
    });
  }
  res.json(response);
}));

router.post("/orders", requireAuth, asyncRoute(async (req: AuthRequest, res) => {
  const { address, paymentMethod, items } = req.body as { address?: string; paymentMethod?: string; items?: Array<{ productId: number; quantity: number }> };
  if (!address || !items?.length) {
    res.status(400).json({ message: "Address and cart items are required." });
    return;
  }
  const ids = items.map((item) => item.productId);
  const products = await pool.query<ProductRow>("SELECT * FROM products WHERE id = ANY($1::int[])", [ids]);
  const productById = new Map(products.rows.map((product) => [product.id, product]));
  const total = items.reduce((sum, item) => sum + Number(productById.get(item.productId)?.price ?? 0) * item.quantity, 0);
  const orderResult = await pool.query(
    "INSERT INTO orders (user_id, total_price, status, address, payment_method) VALUES ($1, $2, 'confirmed', $3, $4) RETURNING *",
    [req.userId, total, address, paymentMethod ?? "mock_card"],
  );
  const order = orderResult.rows[0];
  for (const item of items) {
    await pool.query("INSERT INTO order_items (order_id, product_id, quantity) VALUES ($1, $2, $3)", [order.id, item.productId, item.quantity]);
    await pool.query("UPDATE products SET stock = GREATEST(stock - $1, 0) WHERE id = $2", [item.quantity, item.productId]);
  }
  res.json({
    id: order.id,
    userId: order.user_id,
    totalPrice: Number(order.total_price),
    status: order.status,
    address: order.address,
    createdAt: order.created_at.toISOString(),
    items: items.map((item) => ({ product: mapProduct(productById.get(item.productId)!), quantity: item.quantity })),
  });
}));

router.post("/ai-order", asyncRoute(async (req, res) => {
  const message = String((req.body as { message?: string }).message ?? "").toLowerCase();
  const budget = Number(message.match(/(?:under|below|within|rs|rupees|₹)\s*(\d+)/)?.[1] ?? 1000);
  const result = await pool.query<ProductRow>("SELECT * FROM products WHERE stock > 0 ORDER BY rating DESC, price ASC");
  const products = result.rows.map(mapProduct);
  const keywords = message.includes("protein")
    ? ["egg", "paneer", "milk", "almond", "oats"]
    : message.includes("movie") || message.includes("snack")
      ? ["chips", "chocolate", "coffee", "juice", "snacks"]
      : message.includes("breakfast") || message.includes("healthy")
        ? ["banana", "milk", "eggs", "oats", "bread", "spinach"]
        : ["banana", "tomatoes", "milk", "eggs", "bread", "juice", "poha"];
  const scored = products
    .map((product) => ({
      product,
      score: keywords.some((key) => `${product.name} ${product.category}`.toLowerCase().includes(key)) ? 10 : product.rating,
    }))
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price);
  const selected: Array<{ product: ReturnType<typeof mapProduct>; quantity: number }> = [];
  let total = 0;
  for (const item of scored) {
    if (selected.length >= 6) break;
    if (total + item.product.price <= budget) {
      selected.push({ product: item.product, quantity: 1 });
      total += item.product.price;
    }
  }
  const intent = message.includes("protein") ? "high protein groceries" : message.includes("movie") ? "movie night snacks" : message.includes("breakfast") ? "healthy breakfast" : "weekly grocery basket";
  res.json({
    intent,
    confirmationMessage: `I selected ${selected.length} items for ${intent} at ₹${total}. They have been added to your cart. Review and confirm before placing the order.`,
    products: selected,
    totalPrice: total,
  });
}));

export default router;
