import { useState, useEffect } from 'react';

const MODEL_OPTIONS = [
  '型号A-001', '型号A-002', '型号B-001', '型号B-002',
  '型号C-001', '型号C-002', '型号D-001', '型号D-002',
  '型号E-001', '型号E-002'
];

function SalesOrderForm() {
  const [orderNumber, setOrderNumber] = useState('');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [salesDepartment, setSalesDepartment] = useState('');
  
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: '',
    deliveryTime: ''
  });
  
  const [contractorInfo, setContractorInfo] = useState({
    name: '武汉怡享环境科技有限公司',
    managerName: '',
    managerPhone: ''
  });
  
  const [encoding, setEncoding] = useState({
    d: '',
    t: '',
    x: '',
    z: ''
  });
  
  const [products, setProducts] = useState([{
    id: 1,
    d: '',
    brand: '',
    model: '',
    unit: '',
    quantity: '',
    unitPrice: '',
    amount: '',
    discount: '',
    discountedAmount: ''
  }]);

  const [otherNotes, setOtherNotes] = useState('');
  const [remarks, setRemarks] = useState('');
  const [savedOrderNumber, setSavedOrderNumber] = useState('');

  const convertToChineseNumber = (num) => {
    const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
    const units = ['元', '拾', '佰', '仟', '万', '拾', '佰', '仟', '亿'];
    const decimals = ['角', '分'];
    
    let [integerPart, decimalPart] = num.toString().split('.');
    decimalPart = decimalPart || '00';
    
    let result = '';
    const intLen = integerPart.length;
    
    if (parseInt(integerPart) === 0) {
      result = '零';
    } else {
      for (let i = 0; i < intLen; i++) {
        const digit = parseInt(integerPart[i]);
        const unitIndex = intLen - i - 1;
        
        if (digit !== 0) {
          result += digits[digit] + units[unitIndex];
        } else {
          if (result[result.length - 1] !== '零') {
            result += '零';
          }
        }
      }
    }
    
    result = result.replace(/零+/g, '零');
    result = result.replace(/零元/, '元');
    result = result.replace(/零万/, '万');
    result = result.replace(/零亿/, '亿');
    result = result.replace(/亿零+/, '亿');
    result = result.replace(/万零+/, '万');
    
    if (result.endsWith('零')) {
      result = result.slice(0, -1);
    }
    
    if (decimalPart === '00') {
      result += '整';
    } else {
      if (decimalPart[0] !== '0') {
        result += digits[parseInt(decimalPart[0])] + decimals[0];
      }
      if (decimalPart[1] !== '0') {
        result += digits[parseInt(decimalPart[1])] + decimals[1];
      }
    }
    
    return result;
  };

  const calculateTotal = () => {
    return products.reduce((sum, p) => {
      const amount = parseFloat(p.discountedAmount) || parseFloat(p.amount) || 0;
      return sum + amount;
    }, 0);
  };

  const handleProductChange = (index, field, value) => {
    const newProducts = [...products];
    newProducts[index][field] = value;
    
    if (field === 'quantity' || field === 'unitPrice') {
      const qty = parseFloat(newProducts[index].quantity) || 0;
      const price = parseFloat(newProducts[index].unitPrice) || 0;
      newProducts[index].amount = (qty * price).toFixed(2);
    }
    
    if (field === 'amount' || field === 'discount') {
      const amount = parseFloat(newProducts[index].amount) || 0;
      const discount = parseFloat(newProducts[index].discount) || 0;
      newProducts[index].discountedAmount = (amount - discount).toFixed(2);
    }
    
    setProducts(newProducts);
  };

  const addProduct = () => {
    setProducts([...products, {
      id: Date.now(),
      d: '',
      brand: '',
      model: '',
      unit: '',
      quantity: '',
      unitPrice: '',
      amount: '',
      discount: '',
      discountedAmount: ''
    }]);
  };

  const removeProduct = (index) => {
    if (products.length > 1) {
      setProducts(products.filter((_, i) => i !== index));
    }
  };

  const handleSave = async () => {
    const order = {
      orderDate,
      salesDepartment,
      customerInfo,
      contractorInfo,
      encoding,
      products,
      otherNotes,
      remarks,
      totalAmount: calculateTotal()
    };
    
    const response = await fetch('/api/orders/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    
    const data = await response.json();
    if (data.success) {
      setSavedOrderNumber(data.orderNumber);
      setOrderNumber(data.orderNumber);
      alert(`订单保存成功！订单编号：${data.orderNumber}`);
    }
  };

  const handlePrint = () => {
    await fetch('/api/trails/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber, action: 'print' })
    });
    window.print();
  };

  return (
    <div className="sales-order-container">
      <div className="order-header">
        <h1 className="order-title">销售订单</h1>
      </div>
      
      <div className="order-content">
        <div className="order-row">
          <div className="form-item">
            <label>销售部门：</label>
            <input type="text" value={salesDepartment} onChange={(e) => setSalesDepartment(e.target.value)} />
          </div>
          <div className="form-item">
            <label>订单日期：</label>
            <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
          </div>
          <div className="form-item order-number-item">
            <label>订单编号：</label>
            <input type="text" value={orderNumber || '待保存'} readOnly className="order-number" />
          </div>
        </div>
        
        <div className="section-title">甲方（购货方）</div>
        <div className="info-grid">
          <div className="form-item">
            <label>客户名称：</label>
            <input type="text" value={customerInfo.name} onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})} />
          </div>
          <div className="form-item">
            <label>电话：</label>
            <input type="text" value={customerInfo.phone} onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})} />
          </div>
          <div className="form-item">
            <label>送货安装地址：</label>
            <input type="text" value={customerInfo.address} onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})} />
          </div>
          <div className="form-item">
            <label>预计送货时间：</label>
            <input type="text" value={customerInfo.deliveryTime} onChange={(e) => setCustomerInfo({...customerInfo, deliveryTime: e.target.value})} />
          </div>
        </div>
        
        <div className="section-title">乙方（供货方）</div>
        <div className="info-grid">
          <div className="form-item wide">
            <label>乙方名称：</label>
            <input type="text" value={contractorInfo.name} readOnly className="readonly" />
          </div>
          <div className="form-item">
            <label>客户经理姓名：</label>
            <input type="text" value={contractorInfo.managerName} onChange={(e) => setContractorInfo({...contractorInfo, managerName: e.target.value})} />
          </div>
          <div className="form-item">
            <label>工作手机：</label>
            <input type="text" value={contractorInfo.managerPhone} onChange={(e) => setContractorInfo({...contractorInfo, managerPhone: e.target.value})} />
          </div>
        </div>
        
        <div className="section-title">编码信息</div>
        <div className="info-grid">
          <div className="form-item">
            <label>D：</label>
            <input type="text" value={encoding.d} onChange={(e) => setEncoding({...encoding, d: e.target.value})} />
          </div>
          <div className="form-item">
            <label>T：</label>
            <input type="text" value={encoding.t} onChange={(e) => setEncoding({...encoding, t: e.target.value})} />
          </div>
          <div className="form-item">
            <label>X：</label>
            <input type="text" value={encoding.x} onChange={(e) => setEncoding({...encoding, x: e.target.value})} />
          </div>
          <div className="form-item">
            <label>Z：</label>
            <input type="text" value={encoding.z} onChange={(e) => setEncoding({...encoding, z: e.target.value})} />
          </div>
        </div>
        
        <div className="section-title">产品信息（必填）</div>
        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>D</th>
                <th>品牌</th>
                <th>型号</th>
                <th>单位</th>
                <th>数量</th>
                <th>单价</th>
                <th>金额</th>
                <th>优惠金额</th>
                <th>优惠后金额</th>
                <th className="print-hidden">操作</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product, index) => (
                <tr key={product.id}>
                  <td>{index + 1}</td>
                  <td><input type="text" value={product.d} onChange={(e) => handleProductChange(index, 'd', e.target.value)} /></td>
                  <td><input type="text" value={product.brand} onChange={(e) => handleProductChange(index, 'brand', e.target.value)} /></td>
                  <td>
                    <select value={product.model} onChange={(e) => handleProductChange(index, 'model', e.target.value)}>
                      <option value="">请选择型号</option>
                      {MODEL_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </td>
                  <td><input type="text" value={product.unit} onChange={(e) => handleProductChange(index, 'unit', e.target.value)} /></td>
                  <td><input type="number" value={product.quantity} onChange={(e) => handleProductChange(index, 'quantity', e.target.value)} /></td>
                  <td><input type="number" step="0.01" value={product.unitPrice} onChange={(e) => handleProductChange(index, 'unitPrice', e.target.value)} /></td>
                  <td><input type="number" step="0.01" value={product.amount} onChange={(e) => handleProductChange(index, 'amount', e.target.value)} /></td>
                  <td><input type="number" step="0.01" value={product.discount} onChange={(e) => handleProductChange(index, 'discount', e.target.value)} /></td>
                  <td><input type="number" step="0.01" value={product.discountedAmount} onChange={(e) => handleProductChange(index, 'discountedAmount', e.target.value)} /></td>
                  <td className="print-hidden">
                    <button className="btn-small" onClick={() => addProduct()}>+</button>
                    <button className="btn-small btn-danger" onClick={() => removeProduct(index)}>-</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="7" className="text-right">合计</td>
                <td colSpan="4" className="total-amount">¥ {calculateTotal().toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        <div className="total-section">
          <div className="total-row">
            <label>成交金额合计（大写）：</label>
            <span className="chinese-amount">{convertToChineseNumber(calculateTotal())}</span>
          </div>
        </div>
        
        <div className="notes-section">
          <div className="form-item full-width">
            <label>其他安装辅材说明：</label>
            <textarea value={otherNotes} onChange={(e) => setOtherNotes(e.target.value)} rows={3} />
          </div>
          <div className="form-item full-width">
            <label>备注：</label>
            <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} />
          </div>
        </div>
        
        <div className="customer-notice">
          <div className="section-title">客户须知</div>
          <ul>
            <li>1. 货款技术交底（必须同时到场人员：业主或业主方负责人、装修设计师或装修项目经理、乙方安装负责人）；</li>
            <li>2. 设备进场前通电测试到位且照明不少于1.5米线路长度；</li>
            <li>3. 负责提供安装必要的水、电、气及暗装打孔手续；</li>
            <li>4. 负责接收和保管货品；</li>
            <li>5. 协调安装人员进场及其他单位的配合。</li>
          </ul>
        </div>
        
        <div className="signatures">
          <div className="signature-box">
            <span className="signature-label">甲方（客户）签字盖章：</span>
            <div className="signature-line"></div>
          </div>
          <div className="signature-box">
            <span className="signature-label">乙方签字盖章：</span>
            <div className="signature-line"></div>
          </div>
        </div>
      </div>
      
      <div className="order-actions print-hidden">
        <button className="btn-primary" onClick={handleSave}>保存订单</button>
        <button className="btn-secondary" onClick={handlePrint}>打印订单</button>
      </div>
    </div>
  );
}

export default SalesOrderForm;