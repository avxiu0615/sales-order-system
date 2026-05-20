import { useState } from 'react';
import SalesOrderForm from './components/SalesOrderForm';
import AdminPanel from './components/AdminPanel';
import Login from './components/Login';

function App() {
  const [currentPage, setCurrentPage] = useState('order');
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLogin = (success) => {
    if (success) {
      setIsAdmin(true);
      setCurrentPage('admin');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setCurrentPage('order');
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-left">
          <h1>销售订单系统</h1>
        </div>
        <div className="nav-right">
          {!isAdmin && (
            <button className="nav-btn" onClick={() => setCurrentPage('login')}>
              管理员登录
            </button>
          )}
          {isAdmin && (
            <>
              <button className="nav-btn" onClick={() => setCurrentPage('order')}>
                销售订单
              </button>
              <button className="nav-btn" onClick={() => setCurrentPage('admin')}>
                管理面板
              </button>
              <button className="nav-btn logout-btn" onClick={handleLogout}>
                退出登录
              </button>
            </>
          )}
        </div>
      </nav>
      
      <main className="main-content">
        {currentPage === 'order' && <SalesOrderForm />}
        {currentPage === 'login' && <Login onLogin={handleLogin} onCancel={() => setCurrentPage('order')} />}
        {currentPage === 'admin' && <AdminPanel onLogout={handleLogout} />}
      </main>
    </div>
  );
}

export default App;