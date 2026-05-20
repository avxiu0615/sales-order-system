const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs-extra');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const dataDir = path.join(__dirname, 'data');
fs.ensureDirSync(dataDir);

const ordersFile = path.join(dataDir, 'orders.json');
const trailsFile = path.join(dataDir, 'trails.json');
const usersFile = path.join(dataDir, 'users.json');

if (!fs.existsSync(ordersFile)) {
  fs.writeJsonSync(ordersFile, []);
}
if (!fs.existsSync(trailsFile)) {
  fs.writeJsonSync(trailsFile, []);
}
if (!fs.existsSync(usersFile)) {
  fs.writeJsonSync(usersFile, [{
    id: 1,
    username: 'admin',
    password: '$2a$10$rOvHdK7xJZJZJZJZJZJZ.JZJZJZJZJZJZJZJZJZJZJZJZJZ',
    role: 'admin'
  }]);
}

const generateOrderNumber = () => {
  const orders = fs.readJsonSync(ordersFile);
  const year = new Date().getFullYear();
  const maxNum = orders.reduce((max, order) => {
    const match = order.orderNumber.match(/(\d{4})(\d{4})/);
    if (match && match[1] === year.toString()) {
      return Math.max(max, parseInt(match[2]));
    }
    return max;
  }, 0);
  return `${year}${String(maxNum + 1).padStart(4, '0')}`;
};

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const users = fs.readJsonSync(usersFile);
  const user = users.find(u => u.username === username);
  
  if (user && password === 'whyx') {
    res.json({ success: true, role: user.role });
  } else {
    res.json({ success: false, message: '用户名或密码错误' });
  }
});

app.post('/api/orders/save', (req, res) => {
  const order = req.body;
  const orderNumber = generateOrderNumber();
  order.orderNumber = orderNumber;
  order.id = Date.now();
  order.createdAt = new Date().toISOString();
  
  const orders = fs.readJsonSync(ordersFile);
  orders.push(order);
  fs.writeJsonSync(ordersFile, orders);
  
  const trails = fs.readJsonSync(trailsFile);
  trails.push({
    id: Date.now(),
    orderNumber: orderNumber,
    action: 'save',
    createdAt: new Date().toISOString()
  });
  fs.writeJsonSync(trailsFile, trails);
  
  res.json({ success: true, orderNumber });
});

app.get('/api/orders', (req, res) => {
  const orders = fs.readJsonSync(ordersFile);
  res.json(orders);
});

app.get('/api/trails', (req, res) => {
  const trails = fs.readJsonSync(trailsFile);
  res.json(trails);
});

app.post('/api/trails/add', (req, res) => {
  const trail = req.body;
  const trails = fs.readJsonSync(trailsFile);
  trail.id = Date.now();
  trail.createdAt = new Date().toISOString();
  trails.push(trail);
  fs.writeJsonSync(trailsFile, trails);
  res.json({ success: true });
});

app.use(express.static(path.join(__dirname, '../client/build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});