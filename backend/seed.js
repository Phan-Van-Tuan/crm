// Script seed data tiếng Việt chính xác
// Chạy: node seed.js

const BASE = 'http://localhost:5000/api'

async function main() {
  // Login
  const loginRes = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@crm.com', password: 'admin123' }),
  })
  const { token } = await loginRes.json()
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  // Không xóa khách hàng cũ để thêm "nữa" (more)
  /*
  const listRes = await fetch(`${BASE}/customers`, { headers })
  const { data: existing } = await listRes.json()
  for (const c of existing) {
    await fetch(`${BASE}/customers/${c._id}`, { method: 'DELETE', headers })
    console.log(`🗑  Đã xoá: ${c.full_name || c._id}`)
  }
  */

  // Generate 100 new customers
  const firstNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý'];
  const middleNames = ['Thiện', 'Văn', 'Thị', 'Hoàng', 'Minh', 'Ngọc', 'Hữu', 'Đức', 'Thanh', 'Quang', 'Hải', 'Thành', 'Thu', 'Lan', 'Hương', 'Quỳnh'];
  const lastNames = ['An', 'Bình', 'Cường', 'Dũng', 'Em', 'Phong', 'Giang', 'Hà', 'Khánh', 'Lâm', 'Mai', 'Nam', 'Oanh', 'Phúc', 'Quân', 'Sơn', 'Trang', 'Uyên', 'Vinh', 'Xuân', 'Yến', 'Hùng', 'Tuấn', 'Tú'];
  const statuses = ['MỚI GỬI THÔNG TIN', 'TIÊM NĂNG', 'ĐANG TT', 'GỬI TT', 'BO', 'THANH_CONG'];
  const lifecycles = ['LEAD', 'CUSTOMER'];

  const customers = Array.from({ length: 100 }).map((_, i) => {
    const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
    const mn = middleNames[Math.floor(Math.random() * middleNames.length)];
    const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    // Tạo 8 số ngẫu nhiên cuối cho SĐT (do đầu số là 10 ký tự: 09 + 8 số)
    const suffix = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    
    return { 
      phone: `09${suffix}`, 
      full_name: `${fn} ${mn} ${ln}`, 
      status: statuses[Math.floor(Math.random() * statuses.length)], 
      lifecycle_stage: lifecycles[Math.floor(Math.random() * lifecycles.length)] 
    };
  });

  for (const c of customers) {
    const res = await fetch(`${BASE}/customers`, {
      method: 'POST',
      headers,
      body: JSON.stringify(c),
    })
    const result = await res.json()
    if (result.success) console.log(`✅ Tạo: ${c.full_name}`)
    else console.log(`❌ Lỗi: ${c.full_name}`, result.message)
  }

  console.log('\n✨ Seed xong!')
}

main().catch(console.error)
