// ============================================================
//  Configuration
// ============================================================
const API_BASE = '/api/products';

// ============================================================
//  Authentication & Session Management
// ============================================================
function checkLogin() {
  const user = JSON.parse(localStorage.getItem('user'));
  const isAuthPage = window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('register.html');

  if (!user && !isAuthPage) {
    window.location.href = 'login.html';
  } else if (user && isAuthPage) {
    window.location.href = 'products.html';
  }
  return user;
}

function logout() {
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

const currentUser = checkLogin();

// ============================================================
//  DOM References
// ============================================================
const form = document.getElementById('product-form');
if (form) {
  const formTitle = document.getElementById('form-title');
  const submitBtn = document.getElementById('submit-btn');
  const cancelBtn = document.getElementById('cancel-btn');
  const productId = document.getElementById('product-id');
  const nameInput = document.getElementById('name');
  const descInput = document.getElementById('description');
  const stockInput = document.getElementById('stock');
  const priceInput = document.getElementById('price');
  const tableBody = document.getElementById('products-body');
  const notification = document.getElementById('notification');

  // ============================================================
  //  Notification Helper
  // ============================================================
  let notifTimer = null;

  function showNotification(message, type = 'success') {
    notification.textContent = (type === 'success' ? '✅ ' : '❌ ') + message;
    notification.className = `notification ${type}`;
    if (notifTimer) clearTimeout(notifTimer);
    notifTimer = setTimeout(() => {
      notification.className = 'notification hidden';
    }, 4000);
  }

  // ============================================================
  //  Load & Render Products
  // ============================================================
  async function loadProducts() {
    tableBody.innerHTML = '<tr><td colspan="6" class="loading">Loading products…</td></tr>';
    try {
      const res = await fetch(API_BASE);
      const json = await res.json();

      if (!res.ok) {
        const errMsg = json.error || `Server error ${res.status}`;
        tableBody.innerHTML = `<tr><td colspan="6" class="empty">⚠️ ${errMsg}</td></tr>`;
        return;
      }

      renderTable(json.data);
    } catch (err) {
      tableBody.innerHTML = '<tr><td colspan="6" class="loading">⚠️ Could not load products. Is the server running?</td></tr>';
      showNotification('Failed to load products: ' + err.message, 'error');
    }
  }

  function renderTable(products) {
    if (!products || products.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="6" class="empty">No products found. Add your first product above!</td></tr>';
      return;
    }

    tableBody.innerHTML = products.map((p, idx) => `
        <tr>
          <td>${p.id}</td>
          <td><strong>${escHtml(p.name)}</strong></td>
          <td>${escHtml(p.description || '—')}</td>
          <td class="${p.stock <= 10 ? 'stock-low' : 'stock-ok'}">${p.stock}</td>
          <td class="price-badge">₹${Number(p.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
          <td class="actions-cell">
            <button class="btn-edit"   onclick="startEdit(${p.id}, '${escAttr(p.name)}', '${escAttr(p.description || '')}', ${p.stock}, ${p.price})">✏️ Edit</button>
            <button class="btn-delete" onclick="deleteProduct(${p.id}, '${escAttr(p.name)}')">🗑️ Delete</button>
          </td>
        </tr>
      `).join('');
  }

  // ============================================================
  //  Add Product
  // ============================================================
  async function addProduct(data) {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
    return json;
  }

  // ============================================================
  //  Update Product
  // ============================================================
  async function updateProduct(id, data) {
    const res = await fetch(API_BASE, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: parseInt(id), ...data })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
    return json;
  }

  // ============================================================
  //  Delete Product
  // ============================================================
  window.deleteProduct = async function (id, name) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
      showNotification(`"${name}" deleted successfully.`);
      loadProducts();
    } catch (err) {
      showNotification('Delete failed: ' + err.message, 'error');
    }
  };

  // ============================================================
  //  Edit Mode
  // ============================================================
  window.startEdit = function (id, name, description, stock, price) {
    productId.value = id;
    nameInput.value = name;
    descInput.value = description;
    stockInput.value = stock;
    priceInput.value = price;

    formTitle.textContent = '✏️ Edit Product';
    submitBtn.textContent = 'Update Product';
    cancelBtn.classList.remove('hidden');

    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.cancelEdit = function () {
    resetForm();
  };

  function resetForm() {
    form.reset();
    productId.value = '';
    formTitle.textContent = '➕ Add New Product';
    submitBtn.textContent = 'Add Product';
    cancelBtn.classList.add('hidden');
  }

  // ============================================================
  //  Form Submit Handler
  // ============================================================
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      name: nameInput.value.trim(),
      description: descInput.value.trim(),
      stock: parseInt(stockInput.value, 10),
      price: parseFloat(priceInput.value)
    };

    if (!data.name) { showNotification('Product name is required.', 'error'); return; }
    if (isNaN(data.stock) || data.stock < 0) { showNotification('Stock must be a non-negative number.', 'error'); return; }
    if (isNaN(data.price) || data.price < 0) { showNotification('Price must be a non-negative number.', 'error'); return; }

    const isEditing = !!productId.value;
    submitBtn.disabled = true;
    submitBtn.textContent = isEditing ? 'Updating…' : 'Adding…';

    try {
      if (isEditing) {
        await updateProduct(productId.value, data);
        showNotification(`"${data.name}" updated successfully!`);
      } else {
        await addProduct(data);
        showNotification(`"${data.name}" added successfully!`);
      }
      resetForm();
      loadProducts();
    } catch (err) {
      showNotification('Operation failed: ' + err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = isEditing ? 'Update Product' : 'Add Product';
    }
  });

  cancelBtn.addEventListener('click', cancelEdit);

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escAttr(str) {
    return String(str).replace(/'/g, "\\'").replace(/"/g, '\\"');
  }

  loadProducts();
}

window.loadProducts = loadProducts;
window.logout = logout;
