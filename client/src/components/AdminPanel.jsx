import { useState, useEffect } from 'react';

function AdminPanel({ onLogout }) {
  const [orders, setOrders] = useState([]);
  const [trails, setTrails] = useState([]);

  useEffect(() => {
    fetchOrders();
    fetchTrails();
  }, []);

  const fetchOrders = async () => {
    const response = await fetch('/api/orders');
    const data = await response.json();
    setOrders(data);
  };

  const fetchTrails = async () => {
    const response = await fetch('/api/trails');
    const data = await response.json();
    setTrails(data);
  };

  return (
    <div className="admin-container">
      <h2>管理面板</h2>
      
      <div className="admin-section">
        <h3>订单列表</h3>
        {orders.length === 0 ? (
          <p className="empty-message">暂无订单</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>订单编号</th>
                <th>订单日期</th>
                <th>客户名称</th>
                <th>金额</th>
                <th>创建时间</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.orderDate}</td>
                  <td>{order.customerInfo?.name || '-'}</td>
                  <td>¥ {order.totalAmount?.toFixed(2) || '0.00'}</td>
                  <td>{new Date(order.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      <div className="admin-section">
        <h3>操作记录</h3>
        {trails.length === 0 ? (
          <p className="empty-message">暂无操作记录</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>订单编号</th>
                <th>操作类型</th>
                <th>操作时间</th>
              </tr>
            </thead>
            <tbody>
              {trails.map(trail => (
                <tr key={trail.id}>
                  <td>{trail.orderNumber}</td>
                  <td>{trail.action === 'save' ? '保存' : '打印'}</td>
                  <td>{new Date(trail.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;