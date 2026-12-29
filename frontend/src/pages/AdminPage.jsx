import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Users,
  MessageSquareText,
  Mail,
  Plus,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  Search,
  AlertTriangle,
  Eye,
  CheckCircle2,
  Ban,
  ShieldCheck,
  Star,
  Power,
  RotateCcw,
  IndianRupee,
  TrendingUp,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { formatINR, formatDate, formatDateTime, STATUS_COLORS, ORDER_STEPS } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMPTY_PROD = {
  title: '',
  brand: '',
  description: '',
  price: '',
  mrp: '',
  stock: 10,
  thumbnailUrl: '',
  extraImagesText: '',
  categoryId: '',
  highlightsText: '',
  specsList: [{ key: '', value: '' }],
  assured: true,
  featured: false,
  dealOfTheDay: false,
  seller: 'ShopKart Retail Pvt. Ltd.',
  warranty: '1 Year Manufacturer Warranty',
  returnPolicy: '7 Days Replacement Policy',
};

const EMPTY_CAT = {
  name: '',
  slug: '',
  imageUrl: '',
  displayOrder: 0,
};

export default function AdminPage() {
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();

  const [section, setSection] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  // Filters
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('');
  const [prodStockFilter, setProdStockFilter] = useState('all');
  const [prodStatusFilter, setProdStatusFilter] = useState('all');

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');

  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewRatingFilter, setReviewRatingFilter] = useState('ALL');

  const [inquiryFilter, setInquiryFilter] = useState('ALL');

  // Inline stock editing
  const [stockDrafts, setStockDrafts] = useState({});

  // Modals
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProdId, setEditingProdId] = useState(null);
  const [prodForm, setProdForm] = useState(EMPTY_PROD);
  const [savingProd, setSavingProd] = useState(false);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catForm, setCatForm] = useState(EMPTY_CAT);
  const [savingCat, setSavingCat] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [inquiryNote, setInquiryNote] = useState('');

  const [confirmState, setConfirmState] = useState(null);

  const loadAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [sRes, pRes, cRes, oRes, uRes, rRes, iRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/products'),
        api.get('/admin/categories'),
        api.get('/admin/orders'),
        api.get('/admin/users'),
        api.get('/admin/reviews'),
        api.get('/admin/inquiries'),
      ]);
      setStats(sRes.data);
      setProducts(pRes.data);
      setCategories(cRes.data);
      setOrders(oRes.data);
      setUsers(uRes.data);
      setReviews(rRes.data);
      setInquiries(iRes.data);
      if (isRefresh) showToast('Admin data refreshed', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  // ==================== FILTERED LISTS ====================

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false;
      if (prodCatFilter && String(p.categoryId) !== prodCatFilter) return false;
      if (prodStatusFilter === 'active' && !p.active) return false;
      if (prodStatusFilter === 'archived' && p.active) return false;
      if (prodStockFilter === 'low' && !(p.stock > 0 && p.stock <= 10)) return false;
      if (prodStockFilter === 'out' && p.stock !== 0) return false;
      return true;
    });
  }, [products, prodSearch, prodCatFilter, prodStockFilter, prodStatusFilter]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.active && p.stock <= 10).sort((a, b) => a.stock - b.stock),
    [products]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'ALL' && o.status !== orderStatusFilter) return false;
      if (
        q &&
        !o.orderNumber.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.customerEmail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== 'ALL' && u.role !== userRoleFilter) return false;
      if (
        q &&
        !u.fullName.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !(u.phone || '').includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, userSearch, userRoleFilter]);

  const filteredReviews = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    return reviews.filter((r) => {
      if (reviewRatingFilter !== 'ALL' && r.rating !== Number(reviewRatingFilter)) return false;
      if (
        q &&
        !r.productTitle.toLowerCase().includes(q) &&
        !r.userName.toLowerCase().includes(q) &&
        !r.comment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reviews, reviewSearch, reviewRatingFilter]);

  const filteredInquiries = useMemo(() => {
    if (inquiryFilter === 'OPEN') return inquiries.filter((i) => !i.resolved);
    if (inquiryFilter === 'RESOLVED') return inquiries.filter((i) => i.resolved);
    return inquiries;
  }, [inquiries, inquiryFilter]);

  // ==================== PRODUCT ACTIONS ====================

  const openCreateProduct = () => {
    setEditingProdId(null);
    setProdForm({ ...EMPTY_PROD, categoryId: categories[0]?.id || '' });
    setProdModalOpen(true);
  };

  const openEditProduct = (p) => {
    const extras = (p.imageUrls || []).filter((u) => u && u !== p.thumbnailUrl);
    const specsEntries = Object.entries(p.specifications || {});
    setEditingProdId(p.id);
    setProdForm({
      title: p.title,
      brand: p.brand,
      description: p.description,
      price: p.price,
      mrp: p.mrp,
      stock: p.stock,
      thumbnailUrl: p.thumbnailUrl,
      extraImagesText: extras.join('\n'),
      categoryId: p.categoryId,
      highlightsText: (p.highlights || []).join('\n'),
      specsList: specsEntries.length ? specsEntries.map(([key, value]) => ({ key, value })) : [{ key: '', value: '' }],
      assured: p.assured,
      featured: p.featured,
      dealOfTheDay: p.dealOfTheDay,
      seller: p.seller || 'ShopKart Retail Pvt. Ltd.',
      warranty: p.warranty || '1 Year Manufacturer Warranty',
      returnPolicy: p.returnPolicy || '7 Days Replacement Policy',
    });
    setProdModalOpen(true);
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    if (Number(prodForm.mrp) < Number(prodForm.price)) {
      showToast('MRP cannot be less than selling price.', 'error');
      return;
    }
    const imageUrls = [
      prodForm.thumbnailUrl.trim(),
      ...prodForm.extraImagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    ];
    const specifications = {};
    for (const row of prodForm.specsList) {
      if (row.key.trim() && row.value.trim()) {
        specifications[row.key.trim()] = row.value.trim();
      }
    }

    const payload = {
      title: prodForm.title.trim(),
      brand: prodForm.brand.trim(),
      description: prodForm.description.trim(),
      price: Number(prodForm.price),
      mrp: Number(prodForm.mrp),
      stock: Number(prodForm.stock),
      thumbnailUrl: prodForm.thumbnailUrl.trim(),
      imageUrls,
      highlights: prodForm.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      specifications,
      categoryId: Number(prodForm.categoryId),
      assured: prodForm.assured,
      featured: prodForm.featured,
      dealOfTheDay: prodForm.dealOfTheDay,
      seller: prodForm.seller.trim(),
      warranty: prodForm.warranty.trim(),
      returnPolicy: prodForm.returnPolicy.trim(),
    };

    setSavingProd(true);
    try {
      if (editingProdId) {
        await api.put(`/admin/products/${editingProdId}`, payload);
        showToast('Product updated successfully!', 'success');
      } else {
        await api.post('/admin/products', payload);
        showToast('New product added to store!', 'success');
      }
      setProdModalOpen(false);
      await loadAll(false);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingProd(false);
    }
  };

  const saveQuickStock = async (productId) => {
    const val = stockDrafts[productId];
    if (val === undefined || val === '') return;
    const qty = Number(val);
    if (Number.isNaN(qty) || qty < 0) {
      showToast('Stock must be 0 or higher.', 'error');
      return;
    }
    try {
      const { data } = await api.patch(`/admin/products/${productId}/stock`, { stock: qty });
      setProducts((prev) => prev.map((p) => (p.id === productId ? data : p)));
      setStockDrafts((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
      showToast(`Stock updated to ${qty}`, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const toggleProductActive = async (p) => {
    try {
      const { data } = await api.patch(`/admin/products/${p.id}/toggle-active`);
      setProducts((prev) => prev.map((item) => (item.id === p.id ? data : item)));
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
      showToast(data.active ? 'Product restored to store' : 'Product archived from store', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  // ==================== CATEGORY ACTIONS ====================

  const openCreateCat = () => {
    setEditingCatId(null);
    setCatForm({ ...EMPTY_CAT, displayOrder: categories.length + 1 });
    setCatModalOpen(true);
  };

  const openEditCat = (c) => {
    setEditingCatId(c.id);
    setCatForm({ name: c.name, slug: c.slug, imageUrl: c.imageUrl || '', displayOrder: c.displayOrder || 0 });
    setCatModalOpen(true);
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      const payload = {
        name: catForm.name.trim(),
        slug: catForm.slug.trim(),
        imageUrl: catForm.imageUrl.trim(),
        displayOrder: Number(catForm.displayOrder || 0),
      };
      if (editingCatId) {
        await api.put(`/admin/categories/${editingCatId}`, payload);
        showToast('Category updated!', 'success');
      } else {
        await api.post('/admin/categories', payload);
        showToast('Category created!', 'success');
      }
      setCatModalOpen(false);
      await loadAll(false);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingCat(false);
    }
  };

  const deleteCategory = (c) => {
    setConfirmState({
      title: `Delete category "${c.name}"?`,
      message: 'Only empty categories with 0 products can be deleted safely.',
      confirmLabel: 'Delete Category',
      danger: true,
      onConfirm: async () => {
        try {
          await api.delete(`/admin/categories/${c.id}`);
          showToast('Category deleted', 'info');
          await loadAll(false);
        } catch (err) {
          showToast(getErrorMessage(err), 'error');
        }
      },
    });
  };

  // ==================== ORDER ACTIONS ====================

  const updateOrderStatus = async (orderId, newStatus) => {
    const perform = async () => {
      try {
        const { data } = await api.patch(`/admin/orders/${orderId}/status`, { status: newStatus });
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data : o)));
        if (selectedOrder?.id === orderId) setSelectedOrder(data);
        const statsRes = await api.get('/admin/stats');
        setStats(statsRes.data);
        showToast(`Order status updated to ${newStatus}`, 'success');
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      }
    };

    if (newStatus === 'CANCELLED') {
      setConfirmState({
        title: 'Cancel this order?',
        message: 'Stock will be automatically restored and paid orders will be marked REFUNDED. This action cannot be undone.',
        confirmLabel: 'Yes, Cancel Order',
        danger: true,
        onConfirm: perform,
      });
    } else {
      await perform();
    }
  };

  // ==================== USER ACTIONS ====================

  const toggleUserEnabled = async (u) => {
    const perform = async () => {
      try {
        const { data } = await api.patch(`/admin/users/${u.id}/toggle-enabled`);
        setUsers((prev) => prev.map((item) => (item.id === u.id ? data : item)));
        const statsRes = await api.get('/admin/stats');
        setStats(statsRes.data);
        showToast(data.enabled ? `${data.fullName} re-enabled` : `${data.fullName} blocked`, 'info');
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      }
    };

    setConfirmState({
      title: u.enabled ? `Block "${u.fullName}"?` : `Unblock "${u.fullName}"?`,
      message: u.enabled
        ? 'Blocked users will immediately lose access to login and place orders.'
        : 'This user will be able to sign in and shop again.',
      confirmLabel: u.enabled ? 'Block Account' : 'Unblock Account',
      danger: u.enabled,
      onConfirm: perform,
    });
  };

  const changeUserRole = async (u, role) => {
    if (u.role === role) return;
    setConfirmState({
      title: `Change role for "${u.fullName}"?`,
      message: `Role will be updated from ${u.role} to ${role}.`,
      confirmLabel: `Set as ${role}`,
      danger: role === 'ADMIN',
      onConfirm: async () => {
        try {
          const { data } = await api.patch(`/admin/users/${u.id}/role`, { role });
          setUsers((prev) => prev.map((item) => (item.id === u.id ? data : item)));
          showToast(`Role updated to ${role}`, 'success');
        } catch (err) {
          showToast(getErrorMessage(err), 'error');
        }
      },
    });
  };

  // ==================== REVIEW ACTIONS ====================

  const deleteReview = (r) => {
    setConfirmState({
      title: 'Delete this customer review?',
      message: `Review by ${r.userName} on "${r.productTitle}" will be removed and the product rating will recalculate.`,
      confirmLabel: 'Delete Review',
      danger: true,
      onConfirm: async () => {
        try {
          await api.delete(`/admin/reviews/${r.id}`);
          setReviews((prev) => prev.filter((item) => item.id !== r.id));
          await loadAll(false);
          showToast('Review deleted & rating recalculated', 'info');
        } catch (err) {
          showToast(getErrorMessage(err), 'error');
        }
      },
    });
  };

  // ==================== INQUIRY ACTIONS ====================

  const saveInquiryUpdate = async (resolvedOverride) => {
    if (!selectedInquiry) return;
    try {
      const { data } = await api.patch(`/admin/inquiries/${selectedInquiry.id}`, {
        resolved: resolvedOverride ?? selectedInquiry.resolved,
        adminNote: inquiryNote,
      });
      setInquiries((prev) => prev.map((i) => (i.id === data.id ? data : i)));
      setSelectedInquiry(data);
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
      showToast(data.resolved ? 'Inquiry marked resolved' : 'Inquiry note saved', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const deleteInquiry = (inq) => {
    setConfirmState({
      title: 'Delete inquiry?',
      message: `Message from ${inq.name} (${inq.email}) will be permanently deleted.`,
      confirmLabel: 'Delete',
      danger: true,
      onConfirm: async () => {
        try {
          await api.delete(`/admin/inquiries/${inq.id}`);
          setInquiries((prev) => prev.filter((i) => i.id !== inq.id));
          if (selectedInquiry?.id === inq.id) setSelectedInquiry(null);
          const statsRes = await api.get('/admin/stats');
          setStats(statsRes.data);
          showToast('Inquiry deleted', 'info');
        } catch (err) {
          showToast(getErrorMessage(err), 'error');
        }
      },
    });
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: stats?.pendingOrders || 0 },
    { id: 'products', label: 'Products', icon: Package, badge: stats?.lowStockCount + stats?.outOfStockCount || 0, warn: true },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'users', label: 'Customers', icon: Users },
    { id: 'reviews', label: 'Reviews', icon: MessageSquareText },
    { id: 'inquiries', label: 'Inquiries', icon: Mail, badge: stats?.openInquiries || 0 },
  ];

  if (loading && !stats) {
    return (
      <div className="section-card" style={{ padding: 48, textAlign: 'center' }}>
        Loading ShopKart Admin Console...
      </div>
    );
  }

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <ShieldCheck size={20} color="#ffe500" />
          <div>
            <strong>Admin Console</strong>
            <span>ShopKart Seller Hub</span>
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map(({ id, label, icon: Icon, badge, warn }) => (
            <button
              key={id}
              type="button"
              className={`admin-nav-btn ${section === id ? 'active' : ''}`}
              onClick={() => setSection(id)}
            >
              <Icon size={17} />
              <span>{label}</span>
              {badge > 0 && (
                <span className={`admin-nav-badge ${warn ? 'warn' : ''}`}>{badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <strong>{currentAdmin?.fullName}</strong>
          <span>{currentAdmin?.email}</span>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1 className="admin-page-title">
              {navItems.find((n) => n.id === section)?.label}
            </h1>
            <p className="admin-page-sub">
              Manage your store catalog, orders, customers, reviews, and support inquiries.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={refreshing}
              onClick={() => loadAll(true)}
            >
              <RefreshCw size={14} className={refreshing ? 'spin-icon' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreateProduct}>
              <Plus size={15} /> Add Product
            </button>
          </div>
        </div>

        {/* ==================== 1. DASHBOARD ==================== */}
        {section === 'dashboard' && stats && (
          <>
            <div className="admin-kpi-grid">
              <div className="admin-kpi kpi-green">
                <div className="admin-kpi-icon"><IndianRupee size={20} /></div>
                <div>
                  <span>Total Revenue</span>
                  <strong>{formatINR(stats.totalRevenue)}</strong>
                </div>
              </div>
              <div className="admin-kpi kpi-blue">
                <div className="admin-kpi-icon"><ShoppingBag size={20} /></div>
                <div>
                  <span>Total Orders</span>
                  <strong>{stats.totalOrders}</strong>
                  <small>{stats.pendingOrders} pending action</small>
                </div>
              </div>
              <div className="admin-kpi kpi-purple">
                <div className="admin-kpi-icon"><Package size={20} /></div>
                <div>
                  <span>Active Products</span>
                  <strong>{stats.activeProducts} / {stats.totalProducts}</strong>
                  <small>{stats.totalCategories} categories</small>
                </div>
              </div>
              <div className="admin-kpi kpi-orange">
                <div className="admin-kpi-icon"><AlertTriangle size={20} /></div>
                <div>
                  <span>Inventory Alerts</span>
                  <strong>{stats.lowStockCount + stats.outOfStockCount}</strong>
                  <small>{stats.outOfStockCount} out • {stats.lowStockCount} low</small>
                </div>
              </div>
              <div className="admin-kpi kpi-teal">
                <div className="admin-kpi-icon"><Users size={20} /></div>
                <div>
                  <span>Customers</span>
                  <strong>{stats.totalUsers}</strong>
                  <small>{stats.activeUsers} active accounts</small>
                </div>
              </div>
              <div className="admin-kpi kpi-pink">
                <div className="admin-kpi-icon"><Mail size={20} /></div>
                <div>
                  <span>Open Inquiries</span>
                  <strong>{stats.openInquiries}</strong>
                  <small>{stats.totalReviews} product reviews</small>
                </div>
              </div>
            </div>

            <div className="admin-dash-split">
              {/* Order Status Breakdown */}
              <section className="section-card" style={{ padding: 20 }}>
                <h2 className="admin-card-title">
                  <TrendingUp size={17} color="#2874f0" /> Order Status Breakdown
                </h2>
                <div className="admin-bars">
                  {Object.entries(stats.orderStatusBreakdown || {}).map(([st, count]) => {
                    const pct = stats.totalOrders > 0 ? Math.round((count / stats.totalOrders) * 100) : 0;
                    const c = STATUS_COLORS[st] || { bg: '#eee', text: '#333' };
                    return (
                      <div key={st} className="admin-bar-row">
                        <div className="admin-bar-head">
                          <span className="status-badge" style={{ background: c.bg, color: c.text }}>{st}</span>
                          <strong>{count} ({pct}%)</strong>
                        </div>
                        <div className="admin-bar-track">
                          <div className="admin-bar-fill" style={{ width: `${pct}%`, background: c.text }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Low Stock Alerts */}
              <section className="section-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h2 className="admin-card-title" style={{ marginBottom: 0 }}>
                    <AlertTriangle size={17} color="#e65100" /> Low / Out of Stock ({lowStockProducts.length})
                  </h2>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => { setProdStockFilter('low'); setSection('products'); }}>
                    View All
                  </button>
                </div>
                {lowStockProducts.length === 0 ? (
                  <p style={{ color: '#16a34a', fontSize: 13.5, fontWeight: 600 }}>All active products are well stocked!</p>
                ) : (
                  <div className="admin-alert-list">
                    {lowStockProducts.slice(0, 6).map((p) => (
                      <div key={p.id} className="admin-alert-item">
                        <img src={p.thumbnailUrl} alt="" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <strong className="admin-ellipsis">{p.title}</strong>
                          <span style={{ color: p.stock === 0 ? '#c5221f' : '#d97706', fontWeight: 700, fontSize: 12 }}>
                            {p.stock === 0 ? 'OUT OF STOCK' : `Only ${p.stock} left`}
                          </span>
                        </div>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditProduct(p)}>
                          Restock
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Recent Orders Snapshot */}
            <section className="section-card">
              <div className="section-header">
                <h2 className="admin-card-title" style={{ marginBottom: 0 }}>Recent Orders</h2>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setSection('orders')}>
                  Manage All Orders
                </button>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((o) => {
                      const c = STATUS_COLORS[o.status] || { bg: '#eee', text: '#333' };
                      return (
                        <tr key={o.id}>
                          <td><strong>{o.orderNumber}</strong></td>
                          <td>{o.customerName}</td>
                          <td>{formatDateTime(o.createdAt)}</td>
                          <td><strong>{formatINR(o.totalAmount)}</strong></td>
                          <td><span className="status-badge" style={{ background: c.bg, color: c.text }}>{o.status}</span></td>
                          <td>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedOrder(o)}>
                              <Eye size={13} /> View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {orders.length === 0 && (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#878787' }}>No orders placed yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* ==================== 2. ORDERS ==================== */}
        {section === 'orders' && (
          <section className="section-card">
            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  placeholder="Search by Order #, customer name or email..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>
              <div className="admin-chip-tabs">
                {['ALL', ...ORDER_STEPS, 'CANCELLED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`admin-chip ${orderStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setOrderStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => {
                    const c = STATUS_COLORS[o.status] || { bg: '#eee', text: '#333' };
                    return (
                      <tr key={o.id}>
                        <td><strong>{o.orderNumber}</strong></td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{o.customerName}</div>
                          <div style={{ fontSize: 12, color: '#6b7280' }}>{o.customerEmail}</div>
                        </td>
                        <td style={{ fontSize: 12.5 }}>{formatDateTime(o.createdAt)}</td>
                        <td>{o.items.reduce((acc, i) => acc + i.quantity, 0)}</td>
                        <td><strong>{formatINR(o.totalAmount)}</strong></td>
                        <td style={{ fontSize: 12.5 }}>
                          <div>{o.paymentMethod}</div>
                          <span style={{ color: o.paymentStatus === 'PAID' ? '#137333' : o.paymentStatus === 'REFUNDED' ? '#c5221f' : '#b06000', fontWeight: 700, fontSize: 11 }}>
                            {o.paymentStatus}
                          </span>
                        </td>
                        <td>
                          {o.status === 'CANCELLED' ? (
                            <span className="status-badge" style={{ background: c.bg, color: c.text }}>CANCELLED</span>
                          ) : (
                            <select
                              className="filter-select"
                              style={{ width: 138, padding: '5px 8px', fontSize: 12.5 }}
                              value={o.status}
                              onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            >
                              {[...ORDER_STEPS, 'CANCELLED'].map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedOrder(o)}>
                            <Eye size={13} /> Invoice
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredOrders.length === 0 && (
                    <tr><td colSpan={8} style={{ textAlign: 'center', padding: 30, color: '#878787' }}>No matching orders found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ==================== 3. PRODUCTS ==================== */}
        {section === 'products' && (
          <section className="section-card">
            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  placeholder="Search products by title or brand..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <select className="filter-select" style={{ width: 165 }} value={prodCatFilter} onChange={(e) => setProdCatFilter(e.target.value)}>
                  <option value="">All Categories</option>
                  {categories.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
                </select>
                <select className="filter-select" style={{ width: 145 }} value={prodStockFilter} onChange={(e) => setProdStockFilter(e.target.value)}>
                  <option value="all">All Stock</option>
                  <option value="low">Low Stock (1-10)</option>
                  <option value="out">Out of Stock</option>
                </select>
                <select className="filter-select" style={{ width: 130 }} value={prodStatusFilter} onChange={(e) => setProdStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="active">Active Only</option>
                  <option value="archived">Archived Only</option>
                </select>
              </div>
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price / MRP</th>
                    <th>Quick Stock</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 310 }}>
                          <img src={p.thumbnailUrl} alt="" style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 5, flexShrink: 0 }} />
                          <div style={{ minWidth: 0 }}>
                            <strong className="admin-ellipsis" style={{ display: 'block' }}>{p.title}</strong>
                            <span style={{ fontSize: 12, color: '#6b7280' }}>{p.brand} {p.dealOfTheDay && '• 🔥 Deal'}</span>
                          </div>
                        </div>
                      </td>
                      <td>{p.categoryName}</td>
                      <td>
                        <strong>{formatINR(p.price)}</strong>
                        <div style={{ fontSize: 11.5, color: '#878787', textDecoration: 'line-through' }}>{formatINR(p.mrp)}</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <input
                            type="number"
                            min="0"
                            className="filter-input"
                            style={{ width: 68, padding: '4px 6px', fontSize: 12.5, borderColor: p.stock === 0 ? '#ef4444' : p.stock <= 10 ? '#f59e0b' : '#d4d9e0' }}
                            value={stockDrafts[p.id] !== undefined ? stockDrafts[p.id] : p.stock}
                            onChange={(e) => setStockDrafts({ ...stockDrafts, [p.id]: e.target.value })}
                          />
                          {stockDrafts[p.id] !== undefined && Number(stockDrafts[p.id]) !== p.stock && (
                            <button type="button" className="btn btn-primary btn-sm" style={{ padding: '4px 8px' }} onClick={() => saveQuickStock(p.id)}>
                              Save
                            </button>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className="rating-pill">{Number(p.rating).toFixed(1)} <Star size={9} fill="#fff" /></span>
                        <span style={{ fontSize: 11.5, color: '#6b7280', marginLeft: 4 }}>({p.reviewCount})</span>
                      </td>
                      <td>
                        <span className="status-badge" style={{ background: p.active ? '#e6f4ea' : '#fce8e6', color: p.active ? '#137333' : '#c5221f' }}>
                          {p.active ? 'Active' : 'Archived'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-outline btn-sm" title="Edit Product" onClick={() => openEditProduct(p)}>
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${p.active ? 'btn-danger' : 'btn-outline'}`}
                            title={p.active ? 'Archive Product' : 'Restore Product'}
                            onClick={() => toggleProductActive(p)}
                          >
                            {p.active ? <Power size={13} /> : <RotateCcw size={13} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: '#878787' }}>No products match your filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ==================== 4. CATEGORIES ==================== */}
        {section === 'categories' && (
          <section className="section-card">
            <div className="section-header">
              <h2 className="admin-card-title" style={{ marginBottom: 0 }}>Store Categories ({categories.length})</h2>
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreateCat}>
                <Plus size={14} /> Add Category
              </button>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Slug</th>
                    <th>Display Order</th>
                    <th>Products</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c.id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {c.imageUrl ? (
                          <img src={c.imageUrl} alt="" style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#2874f0' }}>
                            {c.name[0]}
                          </div>
                        )}
                        <strong>{c.name}</strong>
                      </td>
                      <td><code>{c.slug}</code></td>
                      <td>{c.displayOrder}</td>
                      <td><strong>{c.productCount}</strong> products</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditCat(c)}>
                            <Edit3 size={13} /> Edit
                          </button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteCategory(c)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ==================== 5. CUSTOMERS / USERS ==================== */}
        {section === 'users' && (
          <section className="section-card">
            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  placeholder="Search users by name, email or phone..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <div className="admin-chip-tabs">
                {['ALL', 'USER', 'ADMIN'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`admin-chip ${userRoleFilter === r ? 'active' : ''}`}
                    onClick={() => setUserRoleFilter(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Phone</th>
                    <th>Joined</th>
                    <th>Orders</th>
                    <th>Total Spent</th>
                    <th>Role</th>
                    <th>Account</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isSelf = currentAdmin?.id === u.id;
                    return (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.fullName}</strong> {isSelf && <span style={{ fontSize: 11, color: '#2874f0', fontWeight: 700 }}>(You)</span>}
                          <div style={{ fontSize: 12, color: '#6b7280' }}>{u.email}</div>
                        </td>
                        <td>{u.phone || '—'}</td>
                        <td style={{ fontSize: 12.5 }}>{formatDate(u.createdAt)}</td>
                        <td>{u.orderCount}</td>
                        <td><strong>{formatINR(u.totalSpent)}</strong></td>
                        <td>
                          <select
                            className="filter-select"
                            style={{ width: 105, padding: '4px 6px', fontSize: 12.5 }}
                            disabled={isSelf}
                            value={u.role}
                            onChange={(e) => changeUserRole(u, e.target.value)}
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm ${u.enabled ? 'btn-danger' : 'btn-primary'}`}
                            disabled={isSelf}
                            onClick={() => toggleUserEnabled(u)}
                          >
                            {u.enabled ? <><Ban size={13} /> Block</> : <><CheckCircle2 size={13} /> Unblock</>}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ==================== 6. REVIEWS MODERATION ==================== */}
        {section === 'reviews' && (
          <section className="section-card">
            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  placeholder="Search reviews by product, user or comment..."
                  value={reviewSearch}
                  onChange={(e) => setReviewSearch(e.target.value)}
                />
              </div>
              <select className="filter-select" style={{ width: 150 }} value={reviewRatingFilter} onChange={(e) => setReviewRatingFilter(e.target.value)}>
                <option value="ALL">All Ratings</option>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={String(n)}>{n} Stars</option>)}
              </select>
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Reviewer</th>
                    <th>Rating</th>
                    <th>Review</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReviews.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, maxWidth: 210 }}>
                          <img src={r.productThumbnail} alt="" style={{ width: 38, height: 38, borderRadius: 4, objectFit: 'cover' }} />
                          <strong className="admin-ellipsis">{r.productTitle}</strong>
                        </div>
                      </td>
                      <td>
                        <div>{r.userName}</div>
                        <div style={{ fontSize: 11.5, color: '#6b7280' }}>{r.verifiedPurchase ? '✓ Verified Buyer' : r.userEmail}</div>
                      </td>
                      <td><span className="rating-pill">{r.rating} <Star size={9} fill="#fff" /></span></td>
                      <td style={{ maxWidth: 320 }}>
                        <strong style={{ fontSize: 13 }}>{r.title}</strong>
                        <p style={{ fontSize: 12.5, color: '#4b5563', marginTop: 2 }}>{r.comment}</p>
                      </td>
                      <td style={{ fontSize: 12 }}>{formatDate(r.createdAt)}</td>
                      <td>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteReview(r)}>
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredReviews.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 30, color: '#878787' }}>No reviews found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ==================== 7. CONTACT INQUIRIES ==================== */}
        {section === 'inquiries' && (
          <section className="section-card">
            <div className="admin-toolbar">
              <h2 className="admin-card-title" style={{ marginBottom: 0 }}>Customer Inquiries ({filteredInquiries.length})</h2>
              <div className="admin-chip-tabs">
                {['ALL', 'OPEN', 'RESOLVED'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`admin-chip ${inquiryFilter === f ? 'active' : ''}`}
                    onClick={() => setInquiryFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Topic</th>
                    <th>Message</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td>
                        <strong>{inq.name}</strong>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>{inq.email}</div>
                        {inq.phone && <div style={{ fontSize: 11.5, color: '#6b7280' }}>{inq.phone}</div>}
                      </td>
                      <td><strong>{inq.subject}</strong></td>
                      <td style={{ maxWidth: 300 }}>
                        <p className="admin-ellipsis" style={{ fontSize: 13, color: '#374151' }}>{inq.message}</p>
                      </td>
                      <td style={{ fontSize: 12 }}>{formatDateTime(inq.createdAt)}</td>
                      <td>
                        <span className="status-badge" style={{ background: inq.resolved ? '#e6f4ea' : '#fef7e0', color: inq.resolved ? '#137333' : '#b06000' }}>
                          {inq.resolved ? 'Resolved' : 'Open'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setSelectedInquiry(inq);
                              setInquiryNote(inq.adminNote || '');
                            }}
                          >
                            <Eye size={13} /> Open
                          </button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteInquiry(inq)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredInquiries.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 30, color: '#878787' }}>No contact messages yet. Messages sent from the Landing Page Contact form appear here!</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* ==================== MODAL: PRODUCT CREATE/EDIT ==================== */}
      {prodModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 740 }}>
            <div className="modal-head">
              <span>{editingProdId ? 'Edit Product' : 'Add New Product'}</span>
              <button type="button" onClick={() => setProdModalOpen(false)} style={{ background: 'none', border: 'none' }}><X size={20} /></button>
            </div>
            <form className="modal-body" onSubmit={saveProduct}>
              <div className="form-field">
                <label className="form-label">Product Title</label>
                <input className="form-input" required value={prodForm.title} onChange={(e) => setProdForm({ ...prodForm, title: e.target.value })} />
              </div>
              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label">Brand</label>
                  <input className="form-input" required value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })} />
                </div>
                <div className="form-field">
                  <label className="form-label">Category</label>
                  <select className="form-select" required value={prodForm.categoryId} onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label">Selling Price (₹)</label>
                  <input type="number" min="1" step="0.01" className="form-input" required value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} />
                </div>
                <div className="form-field">
                  <label className="form-label">MRP (₹)</label>
                  <input type="number" min="1" step="0.01" className="form-input" required value={prodForm.mrp} onChange={(e) => setProdForm({ ...prodForm, mrp: e.target.value })} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label">Stock Quantity</label>
                  <input type="number" min="0" className="form-input" required value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} />
                </div>
                <div className="form-field">
                  <label className="form-label">Seller Name</label>
                  <input className="form-input" value={prodForm.seller} onChange={(e) => setProdForm({ ...prodForm, seller: e.target.value })} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label">Warranty</label>
                  <input className="form-input" value={prodForm.warranty} onChange={(e) => setProdForm({ ...prodForm, warranty: e.target.value })} />
                </div>
                <div className="form-field">
                  <label className="form-label">Return Policy</label>
                  <input className="form-input" value={prodForm.returnPolicy} onChange={(e) => setProdForm({ ...prodForm, returnPolicy: e.target.value })} />
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Primary Thumbnail URL</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input type="url" className="form-input" required value={prodForm.thumbnailUrl} onChange={(e) => setProdForm({ ...prodForm, thumbnailUrl: e.target.value })} />
                  {prodForm.thumbnailUrl && (
                    <img src={prodForm.thumbnailUrl} alt="Preview" style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 4, border: '1px solid #ddd' }} />
                  )}
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Extra Gallery Image URLs (optional, one per line)</label>
                <textarea rows={2} className="form-textarea" value={prodForm.extraImagesText} onChange={(e) => setProdForm({ ...prodForm, extraImagesText: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Description</label>
                <textarea rows={3} className="form-textarea" required value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Highlights (one per line)</label>
                <textarea rows={3} className="form-textarea" value={prodForm.highlightsText} onChange={(e) => setProdForm({ ...prodForm, highlightsText: e.target.value })} />
              </div>

              {/* Dynamic Specifications Builder */}
              <div className="form-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Specifications</label>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setProdForm({ ...prodForm, specsList: [...prodForm.specsList, { key: '', value: '' }] })}
                  >
                    <Plus size={12} /> Add Spec
                  </button>
                </div>
                {prodForm.specsList.map((row, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                    <input
                      className="form-input"
                      placeholder="Key (e.g. RAM)"
                      value={row.key}
                      onChange={(e) => {
                        const next = [...prodForm.specsList];
                        next[idx] = { ...next[idx], key: e.target.value };
                        setProdForm({ ...prodForm, specsList: next });
                      }}
                    />
                    <input
                      className="form-input"
                      placeholder="Value (e.g. 8 GB)"
                      value={row.value}
                      onChange={(e) => {
                        const next = [...prodForm.specsList];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setProdForm({ ...prodForm, specsList: next });
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setProdForm({ ...prodForm, specsList: prodForm.specsList.filter((_, i) => i !== idx) })}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 18, marginBottom: 16, fontSize: 13.5, flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={prodForm.assured} onChange={(e) => setProdForm({ ...prodForm, assured: e.target.checked })} /> ShopKart Assured
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={prodForm.featured} onChange={(e) => setProdForm({ ...prodForm, featured: e.target.checked })} /> Featured
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={prodForm.dealOfTheDay} onChange={(e) => setProdForm({ ...prodForm, dealOfTheDay: e.target.checked })} /> Deal of the Day
                </label>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setProdModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={savingProd}>
                  {savingProd ? 'Saving...' : editingProdId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: CATEGORY CREATE/EDIT ==================== */}
      {catModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 480 }}>
            <div className="modal-head">
              <span>{editingCatId ? 'Edit Category' : 'Add Category'}</span>
              <button type="button" onClick={() => setCatModalOpen(false)} style={{ background: 'none', border: 'none' }}><X size={20} /></button>
            </div>
            <form className="modal-body" onSubmit={saveCategory}>
              <div className="form-field">
                <label className="form-label">Category Name</label>
                <input className="form-input" required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Slug (optional — auto-generated if blank)</label>
                <input className="form-input" placeholder="e.g. home-decor" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value.toLowerCase() })} />
              </div>
              <div className="form-field">
                <label className="form-label">Image URL</label>
                <input type="url" className="form-input" value={catForm.imageUrl} onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Display Order</label>
                <input type="number" min="0" className="form-input" value={catForm.displayOrder} onChange={(e) => setCatForm({ ...catForm, displayOrder: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setCatModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={savingCat}>{savingCat ? 'Saving...' : 'Save Category'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ORDER DETAIL / INVOICE ==================== */}
      {selectedOrder && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 680 }}>
            <div className="modal-head">
              <span>Order #{selectedOrder.orderNumber}</span>
              <button type="button" onClick={() => setSelectedOrder(null)} style={{ background: 'none', border: 'none' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div className="grid-2" style={{ marginBottom: 16, fontSize: 13.5 }}>
                <div style={{ background: '#f8fafc', padding: 12, borderRadius: 6 }}>
                  <strong style={{ display: 'block', marginBottom: 4 }}>Customer & Shipping</strong>
                  <div>{selectedOrder.shippingName} ({selectedOrder.shippingPhone})</div>
                  <div style={{ color: '#6b7280', fontSize: 12.5 }}>{selectedOrder.customerEmail}</div>
                  <div style={{ marginTop: 4, color: '#374151', fontSize: 12.5 }}>
                    {selectedOrder.shippingAddressLine}, {selectedOrder.shippingCity}, {selectedOrder.shippingState} - {selectedOrder.shippingPincode}
                  </div>
                </div>
                <div style={{ background: '#f8fafc', padding: 12, borderRadius: 6 }}>
                  <strong style={{ display: 'block', marginBottom: 4 }}>Payment & Status</strong>
                  <div>Method: <strong>{selectedOrder.paymentMethod}</strong> ({selectedOrder.paymentStatus})</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>Ref: {selectedOrder.paymentReference}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>Placed: {formatDateTime(selectedOrder.createdAt)}</div>
                  {selectedOrder.status !== 'CANCELLED' && (
                    <div style={{ marginTop: 8 }}>
                      <select
                        className="filter-select"
                        style={{ padding: '5px 8px', fontSize: 12.5 }}
                        value={selectedOrder.status}
                        onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                      >
                        {[...ORDER_STEPS, 'CANCELLED'].map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              <h4 style={{ fontSize: 13.5, marginBottom: 8 }}>Order Items</h4>
              {selectedOrder.items.map((item) => (
                <div key={item.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '9px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <img src={item.productThumbnail} alt="" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 5 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.productTitle}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>Qty {item.quantity} × {formatINR(item.unitPrice)}</div>
                  </div>
                  <strong>{formatINR(item.lineTotal)}</strong>
                </div>
              ))}

              <div style={{ marginTop: 14, fontSize: 13.5 }}>
                <div className="price-line"><span>MRP Total</span><span>{formatINR(selectedOrder.mrpTotal)}</span></div>
                <div className="price-line"><span>Product Discount</span><span style={{ color: '#137333' }}>− {formatINR(selectedOrder.discountTotal)}</span></div>
                {Number(selectedOrder.couponDiscount) > 0 && (
                  <div className="price-line"><span>Coupon ({selectedOrder.couponCode})</span><span style={{ color: '#137333' }}>− {formatINR(selectedOrder.couponDiscount)}</span></div>
                )}
                <div className="price-line"><span>Delivery</span><span>{Number(selectedOrder.deliveryCharge) === 0 ? 'FREE' : formatINR(selectedOrder.deliveryCharge)}</span></div>
                <div className="price-line total" style={{ marginBottom: 0 }}><span>Grand Total</span><span>{formatINR(selectedOrder.totalAmount)}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: INQUIRY DETAIL ==================== */}
      {selectedInquiry && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: 540 }}>
            <div className="modal-head">
              <span>Inquiry: {selectedInquiry.subject}</span>
              <button type="button" onClick={() => setSelectedInquiry(null)} style={{ background: 'none', border: 'none' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div style={{ fontSize: 13.5, marginBottom: 12 }}>
                <strong>{selectedInquiry.name}</strong> • {selectedInquiry.email} {selectedInquiry.phone ? `• ${selectedInquiry.phone}` : ''}
                <div style={{ fontSize: 12, color: '#6b7280' }}>{formatDateTime(selectedInquiry.createdAt)}</div>
              </div>
              <div style={{ background: '#f8fafc', padding: 14, borderRadius: 6, marginBottom: 14, fontSize: 13.5, lineHeight: 1.6 }}>
                {selectedInquiry.message}
              </div>
              <div className="form-field">
                <label className="form-label">Admin Internal Note</label>
                <textarea rows={3} className="form-textarea" placeholder="Add resolution note..." value={inquiryNote} onChange={(e) => setInquiryNote(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => saveInquiryUpdate(selectedInquiry.resolved)}>
                  Save Note
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => saveInquiryUpdate(!selectedInquiry.resolved)}>
                  {selectedInquiry.resolved ? 'Reopen Inquiry' : 'Mark as Resolved'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: CONFIRMATION ==================== */}
      {confirmState && (
        <div className="modal-backdrop" style={{ zIndex: 400 }}>
          <div className="modal-box" style={{ maxWidth: 420 }}>
            <div className="modal-head">
              <span>{confirmState.title}</span>
              <button type="button" onClick={() => setConfirmState(null)} style={{ background: 'none', border: 'none' }}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 14, color: '#475569', marginBottom: 20, lineHeight: 1.55 }}>{confirmState.message}</p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmState(null)}>Cancel</button>
                <button
                  type="button"
                  className={`btn btn-sm ${confirmState.danger ? 'btn-danger' : 'btn-primary'}`}
                  style={confirmState.danger ? { background: '#dc2626', color: '#fff', borderColor: '#dc2626' } : undefined}
                  onClick={async () => {
                    const fn = confirmState.onConfirm;
                    setConfirmState(null);
                    await fn();
                  }}
                >
                  {confirmState.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
