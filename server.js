const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. IN-MEMORY DATABASE (Simple arrays - No MongoDB installation needed!)
let products = [
    { id: 1, name: "Wireless Headphones", price: 99, description: "High-quality sound with deep bass.", image: "https://picsum.photos/id/26/200" },
    { id: 2, name: "Smart Watch", price: 149, description: "Track your fitness and daily notifications.", image: "https://picsum.photos/id/11/200" }
];
let orders = [];

// 2. BACKEND REST APIs
// Get product catalog
app.get('/api/products', (req, res) => {
    res.json(products);
});

// Add a product (Admin feature)
app.post('/api/products', (req, res) => {
    const { name, price, description, image } = req.body;
    const newProduct = {
        id: products.length + 1,
        name,
        price: Number(price),
        description,
        image: image || "https://picsum.photos/200"
    };
    products.push(newProduct);
    res.json({ message: 'Product added successfully!' });
});

// Place an order (Checkout)
app.post('/api/orders', (req, res) => {
    const { customerName, items, total } = req.body;
    const newOrder = {
        id: orders.length + 1,
        customerName,
        items,
        total,
        status: 'Pending'
    };
    orders.push(newOrder);
    res.json({ message: 'Order placed successfully!' });
});

// Get all orders (Admin tracking)
app.get('/api/orders', (req, res) => {
    res.json(orders);
});

// 3. FRONTEND UI LAYOUT
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Thiranex E-Commerce Store</title>
        <style>
            body { font-family: 'Segoe UI', sans-serif; margin: 0; padding: 20px; background: #f4f7f6; }
            header { display: flex; justify-content: space-between; background: #007bff; color: white; padding: 15px; border-radius: 8px; align-items: center; }
            .container { display: flex; gap: 20px; margin-top: 20px; }
            .catalog { flex: 2; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 15px; }
            .card { background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); text-align: center; display: flex; flex-direction: column; justify-content: space-between; }
            .card img { max-width: 100%; height: 140px; object-fit: cover; border-radius: 4px; }
            .btn { background: #28a745; color: white; border: none; padding: 10px 12px; border-radius: 4px; cursor: pointer; font-weight: bold; }
            .btn-admin { background: #ffc107; color: #333; }
            .sidebar { flex: 1; background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); height: fit-content; }
            .admin-section { background: #e9ecef; margin-top: 30px; padding: 20px; border-radius: 8px; border: 1px solid #ccc; }
            input, textarea { width: 95%; padding: 8px; margin: 5px 0; border: 1px solid #ccc; border-radius: 4px; }
            a { color: white; text-decoration: underline; cursor: pointer; }
        </style>
    </head>
    <body>

        <header>
            <h2>Thiranex QuickShop ✨</h2>
            <div id="role-indicator"><b>Current View:</b> Customer | <a onclick="toggleRole('admin')">Switch to Admin Panel</a></div>
        </header>

        <div class="container" id="customer-view">
            <div class="catalog" id="product-list"></div>
            <div class="sidebar">
                <h3>🛒 Your Cart</h3>
                <div id="cart-items">Empty</div>
                <hr>
                <h4>Total: $<span id="cart-total">0</span></h4>
                <input type="text" id="cust-name" placeholder="Enter Your Name to Checkout">
                <button class="btn" style="width:100%; margin-top:10px;" onclick="checkout()">Place Order</button>
            </div>
        </div>

        <div class="admin-section" id="admin-view" style="display:none;">
            <h3>🛠️ Admin Management Panel | <a style="color:#007bff;" onclick="toggleRole('customer')">Back to Shop</a></h3>
            <div style="display:flex; gap:20px; margin-top:15px;">
                <div style="flex:1; background:white; padding:15px; border-radius:6px;">
                    <h4>Add New Product</h4>
                    <input type="text" id="p-name" placeholder="Product Name">
                    <input type="number" id="p-price" placeholder="Price ($)">
                    <input type="text" id="p-img" placeholder="Image URL (Optional)">
                    <textarea id="p-desc" placeholder="Product Description"></textarea>
                    <button class="btn btn-admin" style="width:100%; margin-top:10px;" onclick="addProduct()">Save & Add Product</button>
                </div>
                <div style="flex:1; background:white; padding:15px; border-radius:6px;">
                    <h4>Incoming Orders & Tracking Panel</h4>
                    <div id="admin-orders">No orders placed yet.</div>
                </div>
            </div>
        </div>

        <script>
            let cart = [];

            async function loadShop() {
                const res = await fetch('/api/products');
                const products = await res.json();
                const list = document.getElementById('product-list');
                
                list.innerHTML = products.map(p => \`
                    <div class="card">
                        <div>
                            <img src="\${p.image}" alt="product">
                            <h3>\${p.name}</h3>
                            <p style="font-size:14px; color:#666;">\${p.description}</p>
                        </div>
                        <div>
                            <p style="font-size:18px; color:#28a745;"><strong>$\${p.price}</strong></p>
                            <button class="btn" style="width:100%" onclick="addToCart('\${p.name}', \${p.price})">Add to Cart</button>
                        </div>
                    </div>
                \`).join('');
            }

            function addToCart(name, price) {
                cart.push({ name, price });
                renderCart();
            }

            function renderCart() {
                const container = document.getElementById('cart-items');
                const totalSpan = document.getElementById('cart-total');
                if(cart.length === 0) { container.innerHTML = "Empty"; totalSpan.innerText = "0"; return; }
                
                container.innerHTML = cart.map(item => \`
                    <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                        <span>\${item.name}</span><strong>$\${item.price}</strong>
                    </div>
                \`).join('');
                const total = cart.reduce((sum, item) => sum + item.price, 0);
                totalSpan.innerText = total;
            }

            async function checkout() {
                const name = document.getElementById('cust-name').value;
                if(!name || cart.length === 0) return alert('Please add items to your cart and provide your name.');
                
                const total = cart.reduce((sum, item) => sum + item.price, 0);
                await fetch('/api/orders', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ customerName: name, items: cart, total: total })
                });

                alert('Order submitted successfully!');
                cart = [];
                renderCart();
                document.getElementById('cust-name').value = '';
                loadOrders();
            }

            async function addProduct() {
                const name = document.getElementById('p-name').value;
                const price = document.getElementById('p-price').value;
                const image = document.getElementById('p-img').value;
                const description = document.getElementById('p-desc').value;

                if(!name || !price) return alert('Product Name and Price are required!');

                await fetch('/api/products', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ name, price, image, description })
                });

                alert('New product added to catalog!');
                document.getElementById('p-name').value = '';
                document.getElementById('p-price').value = '';
                document.getElementById('p-img').value = '';
                document.getElementById('p-desc').value = '';
                
                loadShop();
                toggleRole('customer');
            }

            async function loadOrders() {
                const res = await fetch('/api/orders');
                const orders = await res.json();
                const container = document.getElementById('admin-orders');
                
                if(orders.length === 0) { container.innerHTML = "No orders placed yet."; return; }
                
                container.innerHTML = orders.map(o => \`
                    <div style="background:#f8f9fa; padding:12px; margin-bottom:10px; border-left:4px solid #007bff; border-radius:4px;">
                        <strong>ID:</strong> #\${o.id} | <strong>Customer:</strong> \${o.customerName}<br>
                        <strong>Items:</strong> \${o.items.map(i=>i.name).join(', ')}<br>
                        <strong>Total:</strong> $\${o.total} | <span style="background:#ffeeba; color:#856404; padding:2px 6px; border-radius:3px; font-size:12px;">\${o.status}</span>
                    </div>
                \`).join('');
            }

            function toggleRole(role) {
                if(role === 'admin') {
                    document.getElementById('admin-view').style.display = 'block';
                    document.getElementById('customer-view').style.display = 'none';
                    document.getElementById('role-indicator').innerHTML = '<b>Current View:</b> Admin Panel | <a onclick="toggleRole(\\'customer\\')">Back to Shop</a>';
                    loadOrders();
                } else {
                    document.getElementById('admin-view').style.display = 'none';
                    document.getElementById('customer-view').style.display = 'flex';
                    document.getElementById('role-indicator').innerHTML = '<b>Current View:</b> Customer | <a onclick="toggleRole(\\'admin\\')">Switch to Admin Panel</a>';
                }
            }

            loadShop();
        </script>
    </body>
    </html>
    `);
});

app.listen(3000, () => console.log('Your local server is up! Visit http://localhost:3000'));