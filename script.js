const products = [
      { id: 1, name: "Halogen 500 watt", cat: "stage", emoji: "🔦", image: "resource/sorot_500.jpeg", spec: "Halogen · 500W · Cahaya Kuning", price: 30000, unit: "/hari", available: true },
      { id: 2, name: "Led 100 watt", cat: "stage", emoji: "💡", image: "resource/sorot_100.jpeg", spec: "LED · 100W · Cahaya Putih / Kuning", price: 25000, unit: "/hari", available: true },
      { id: 3, name: "Led 50 watt", cat: "stage", emoji: "🌟", image: "resource/sorot_50.jpg", spec: "LED · 50W · Cahaya Putih / Kuning", price: 20000, unit: "/hari", available: true },
      { id: 4, name: "Led 10 watt", cat: "ambient", emoji: "✨", image: "resource/sorot_10.webp", spec: "LED · 10W · Cahaya Kuning", price: 15000, unit: "/hari", available: true },
      { id: 5, name: "Lampu Gantung 10 meter", cat: "ambient", emoji: "🪔", image: "resource/gantung.avif", spec: "Lampu Gantung · 10m · Cahaya Kuning", price: 30000, unit: "/hari", available: true },
      { id: 6, name: "Tumblr", cat: "ambient", emoji: "🌈", image: "resource/tumblr.webp", spec: "10m · Cahaya Putih / Kuning", price: 15000, unit: "/hari", available: true },
    ];

    const catLabel = { all: 'Semua', stage: 'Panggung', studio: 'Studio', ambient: 'Dekorasi', special: 'Efek Khusus' };
    let activeProduct = null;

    // State management
    let currentCategory = 'all';
    let searchQuery = '';
    let currentSort = 'default';
    let currentDuration = 1;

    function fmt(n) { return 'Rp ' + Math.round(n).toLocaleString('id-ID') }
    
    function calcPrice(basePrice, days) {
      return basePrice * days;
    }

    // Cart Logic
    let cart = [];

    function updateCartUI() {
      const countEl = document.getElementById('cartCount');
      if (countEl) countEl.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
      
      const itemsContainer = document.getElementById('cartItems');
      if (!itemsContainer) return;

      if (cart.length === 0) {
        itemsContainer.innerHTML = '<div class="empty-cart">Keranjang masih kosong nih. Yuk tambah lampu!</div>';
        document.getElementById('cartTotal').textContent = 'Rp 0';
        return;
      }

      let total = 0;
      itemsContainer.innerHTML = cart.map(item => {
        const p = products.find(x => x.id === item.id);
        const itemTotal = calcPrice(p.price, currentDuration) * item.qty;
        total += itemTotal;
        return `
          <div class="cart-item">
            <img src="${p.image}" alt="${p.name}" class="cart-item-img">
            <div class="cart-item-info">
              <div class="cart-item-name">${p.name}</div>
              <div class="cart-item-price">${fmt(calcPrice(p.price, currentDuration))} / ${currentDuration} hari</div>
            </div>
            <div class="cart-qty-ctrl">
              <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
              <div class="qty-val">${item.qty}</div>
              <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
            </div>
          </div>
        `;
      }).join('');
      document.getElementById('cartTotal').textContent = fmt(total);
      document.getElementById('cartDurationLabel').textContent = currentDuration + ' Hari';
    }

    function addToCartAnimation(imgSrc, startRect) {
      const cartBtn = document.getElementById('floatingCart');
      if (!cartBtn || !startRect) return;

      const cartRect = cartBtn.getBoundingClientRect();
      const flyingImg = document.createElement('img');
      flyingImg.src = imgSrc;
      flyingImg.style.position = 'fixed';
      flyingImg.style.left = startRect.left + 'px';
      flyingImg.style.top = startRect.top + 'px';
      flyingImg.style.width = startRect.width + 'px';
      flyingImg.style.height = startRect.height + 'px';
      flyingImg.style.objectFit = 'contain';
      flyingImg.style.borderRadius = '8px';
      flyingImg.style.zIndex = '9999';
      flyingImg.style.transition = 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      flyingImg.style.pointerEvents = 'none';

      document.body.appendChild(flyingImg);

      // Trigger reflow
      flyingImg.getBoundingClientRect();

      // Fly to cart
      flyingImg.style.left = (cartRect.left + cartRect.width / 2 - 15) + 'px';
      flyingImg.style.top = (cartRect.top + cartRect.height / 2 - 15) + 'px';
      flyingImg.style.width = '30px';
      flyingImg.style.height = '30px';
      flyingImg.style.opacity = '0.3';
      flyingImg.style.transform = 'rotate(180deg)';

      setTimeout(() => {
        flyingImg.remove();
        cartBtn.style.transform = 'scale(1.2)';
        setTimeout(() => cartBtn.style.transform = '', 200);
      }, 600);
    }

    function addToCart(id, imgSrc, startRect) {
      const existing = cart.find(x => x.id === id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id: id, qty: 1 });
      }
      updateCartUI();
      
      if (imgSrc && startRect) {
         addToCartAnimation(imgSrc, startRect);
      } else {
        const cartBtn = document.getElementById('floatingCart');
        if(cartBtn) {
          cartBtn.style.transform = 'scale(1.2)';
          setTimeout(() => cartBtn.style.transform = '', 200);
        }
      }
    }

    function updateQty(id, delta) {
      const item = cart.find(x => x.id === id);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        cart = cart.filter(x => x.id !== id);
      }
      updateCartUI();
    }

    function toggleCartModal() {
      const overlay = document.getElementById('cartOverlay');
      updateCartUI();
      overlay.classList.toggle('open');
      document.body.style.overflow = overlay.classList.contains('open') ? 'hidden' : '';
    }

    function closeCartModal(e) {
      if (e.target === document.getElementById('cartOverlay')) toggleCartModal();
    }

    function fmtDate(dateStr) {
      if (!dateStr) return '';
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      const day = parseInt(parts[2], 10);
      const month = months[parseInt(parts[1], 10) - 1];
      const year = parts[0];
      return `${day} ${month} ${year}`;
    }

    function handleDateChange() {
      const startInput = document.getElementById('startDate');
      const endInput = document.getElementById('endDate');
      if (!startInput || !endInput) return;

      const startVal = startInput.value;
      const endVal = endInput.value;
      if (!startVal || !endVal) return;

      const start = new Date(startVal);
      const end = new Date(endVal);

      if (end < start) {
        const nextDay = new Date(start);
        nextDay.setDate(start.getDate() + 1);
        endInput.value = nextDay.toISOString().split('T')[0];
        handleDateChange();
        return;
      }

      endInput.min = startVal;

      const diffTime = end - start;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      currentDuration = diffDays === 0 ? 1 : diffDays;

      updateCatalog();
      updateCartUI();
    }

    function orderWhatsApp() {
      if (!activeProduct) return;
      const startVal = document.getElementById('startDate') ? document.getElementById('startDate').value : '';
      const endVal = document.getElementById('endDate') ? document.getElementById('endDate').value : '';
      
      let dateInfo = '';
      if (startVal && endVal) {
        dateInfo = `untuk tanggal *${fmtDate(startVal)} s/d ${fmtDate(endVal)}* (${currentDuration} hari)`;
      } else {
        dateInfo = `untuk durasi *${currentDuration} hari*`;
      }
      
      const msg = encodeURIComponent(`Halo kak! Aku mau sewa *${activeProduct.name}* ${dateInfo} nih.\nBoleh minta info ketersediaannya kak? Makasih ya!`);
      window.open('https://api.whatsapp.com/send?phone=628995137097&text=' + msg);
    }

    function checkoutWhatsApp() {
      if (cart.length === 0) return;
      const startVal = document.getElementById('startDate') ? document.getElementById('startDate').value : '';
      const endVal = document.getElementById('endDate') ? document.getElementById('endDate').value : '';
      
      let dateInfo = '';
      if (startVal && endVal) {
        dateInfo = `tanggal *${fmtDate(startVal)} s/d ${fmtDate(endVal)}* (${currentDuration} hari)`;
      } else {
        dateInfo = `durasi *${currentDuration} hari*`;
      }

      let msg = `Halo kak! Aku mau nyewa lighting untuk ${dateInfo} nih.\n\n*Daftar Pesanan:*\n`;
      let total = 0;
      cart.forEach((item, idx) => {
        const p = products.find(x => x.id === item.id);
        const itemTotal = calcPrice(p.price, currentDuration) * item.qty;
        total += itemTotal;
        msg += `${idx + 1}. ${p.name} (x${item.qty}) - ${fmt(itemTotal)}\n`;
      });
      msg += `\n*Total Estimasi:* ${fmt(total)}\n\nBoleh minta info ketersediaannya untuk tanggal acaraku?`;
      window.open('https://api.whatsapp.com/send?phone=628995137097&text=' + encodeURIComponent(msg));
    }

    // Favorites management
    function getFavorites() {
      try {
        return JSON.parse(localStorage.getItem('lumina_favs')) || [];
      } catch (e) {
        return [];
      }
    }

    function isProductFavorite(id) {
      return getFavorites().includes(id);
    }

    function toggleFavorite(id, event) {
      if (event) event.stopPropagation();
      let favs = getFavorites();
      if (favs.includes(id)) {
        favs = favs.filter(x => x !== id);
      } else {
        favs.push(id);
      }
      localStorage.setItem('lumina_favs', JSON.stringify(favs));
      updateCatalog();
    }

    // Render dynamic tabs
    function renderTabs() {
      const tabsContainer = document.getElementById('catalogTabs');
      if (!tabsContainer) return;
      const categories = ['all', ...new Set(products.map(p => p.cat))];
      tabsContainer.innerHTML = categories.map(cat => {
        const label = catLabel[cat] || cat;
        const isActive = cat === currentCategory ? 'active' : '';
        return `<button class="tab-btn ${isActive}" onclick="filterProducts('${cat}',this)">${label}</button>`;
      }).join('');
    }

    function renderCards(arr) {
      const grid = document.getElementById('productsGrid');
      if (!grid) return;
      if (arr.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;color:var(--text3);font-weight:500;">Tidak ada produk yang cocok dengan pencarian Anda.</div>`;
        return;
      }
      grid.innerHTML = arr.map(p => {
        const isFav = isProductFavorite(p.id);
        return `
    <div class="product-card fade-in" onclick="openModal(${p.id})">
      <div class="card-img-wrap">
        <img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:contain;background:var(--white);">
        <div class="card-badge ${p.available ? 'badge-available' : 'badge-rented'}">${p.available ? '✓ Tersedia' : '● Disewa'}</div>
        <button class="card-fav ${isFav ? 'active' : ''}" onclick="toggleFavorite(${p.id},event)" aria-label="Simpan">${isFav ? '♥' : '♡'}</button>
      </div>
      <div class="card-body">
        <div class="card-cat">${catLabel[p.cat] || p.cat}</div>
        <div class="card-name">${p.name}</div>
        <div class="card-spec">${p.spec}</div>
        <div class="card-footer">
          <div class="card-price">${fmt(calcPrice(p.price, currentDuration))}<span>/${currentDuration} hari</span></div>
          <button class="card-btn">Detail</button>
        </div>
      </div>
    </div>
  `}).join('');
      observeFadeIns();
    }

    function updateCatalog() {
      // 1. Filter by category
      let result = currentCategory === 'all' ? [...products] : products.filter(p => p.cat === currentCategory);

      // 2. Filter by search query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        result = result.filter(p => p.name.toLowerCase().includes(q) || p.spec.toLowerCase().includes(q));
      }

      // 3. Sort
      if (currentSort === 'price-asc') result.sort((a, b) => a.price - b.price);
      else if (currentSort === 'price-desc') result.sort((a, b) => b.price - a.price);
      else if (currentSort === 'name') result.sort((a, b) => a.name.localeCompare(b.name));

      renderCards(result);
    }

    function filterProducts(cat, btn) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      currentCategory = cat;
      updateCatalog();
    }

    function handleSearch(val) {
      searchQuery = val;
      updateCatalog();
    }

    function sortProducts(val) {
      currentSort = val;
      updateCatalog();
    }

    function openModal(id) {
      const p = products.find(x => x.id === id);
      if (!p) return;
      activeProduct = p;
      document.getElementById('modalEmoji').innerHTML = `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:contain;border-radius:8px;">`;
      document.getElementById('modalCat').textContent = (catLabel[p.cat] || p.cat).toUpperCase();
      document.getElementById('modalName').textContent = p.name;
      const badge = document.getElementById('modalBadge');
      badge.textContent = p.available ? '✓ Tersedia Sekarang' : '● Sedang Disewa';
      badge.className = 'modal-badge ' + (p.available ? 'badge-available' : 'badge-rented');
      document.getElementById('modalSpecs').innerHTML = `
    <div class="modal-spec-row"><span class="spec-key">Spesifikasi</span><span class="spec-val">${p.spec}</span></div>
    <div class="modal-spec-row"><span class="spec-key">Kategori</span><span class="spec-val">${catLabel[p.cat] || p.cat}</span></div>
    <div class="modal-spec-row"><span class="spec-key">Minimal Sewa</span><span class="spec-val">Cuma 1 Hari</span></div>
    <div class="modal-spec-row"><span class="spec-key">DP Booking</span><span class="spec-val">30% aja dari total</span></div>
  `;
      document.getElementById('modalPrice').innerHTML = `${fmt(calcPrice(p.price, currentDuration))}<small>/${currentDuration} hari</small>`;
      const related = products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 3);
      document.getElementById('relatedGrid').innerHTML = related.map(r => `
    <div class="related-card" onclick="openModal(${r.id})">
      <div class="related-emoji"><img src="${r.image}" alt="${r.name}" style="width:50px;height:50px;object-fit:contain;"></div>
      <div class="related-name">${r.name}</div>
      <div class="related-price">${fmt(calcPrice(r.price, currentDuration))}/${currentDuration} hari</div>
    </div>
  `).join('');
      document.getElementById('modalOverlay').classList.add('open');
      document.body.style.overflow = 'hidden';
      
      const addBtn = document.getElementById('modalAddToCartBtn');
      addBtn.onclick = () => { 
        const emojiDiv = document.getElementById('modalEmoji');
        const imgEl = emojiDiv.querySelector('img');
        const startRect = imgEl ? imgEl.getBoundingClientRect() : emojiDiv.getBoundingClientRect();
        
        closeModalBtn();
        addToCart(p.id, p.image, startRect);
      };
    }

    function closeModal(e) { if (e.target === document.getElementById('modalOverlay')) closeModalBtn() }
    function closeModalBtn() {
      document.getElementById('modalOverlay').classList.remove('open');
      document.body.style.overflow = '';
    }
    function sendContactWhatsApp() {
      const nama = document.getElementById('contactName').value.trim();
      const date = document.getElementById('contactDate').value.trim();
      const needs = document.getElementById('contactNeeds').value.trim();
      if (!nama || !date || !needs) {
        alert('⚠️ Eh, jangan lupa isi semua kolomnya ya (Nama, Tanggal, dan Kebutuhan Lighting) biar kita bisa bantu cepet!');
        return;
      }
      const msg = encodeURIComponent(`Halo kak! Aku ${nama}, mau nanya soal lighting buat acara tanggal ${date}.\nKebutuhanku: ${needs}.\nBoleh minta infonya kak?`);
      window.open('https://api.whatsapp.com/send?phone=628995137097&text=' + msg);
    }
    function toggleMenu() {
      const menu = document.getElementById('mobileMenu');
      menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    }

    window.addEventListener('scroll', () => {
      const nav = document.getElementById('navbar');
      if (window.scrollY > 60) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    });

    function observeFadeIns() {
      document.querySelectorAll('.fade-in:not(.visible)').forEach(el => {
        const obs = new IntersectionObserver(entries => {
          entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } });
        }, { threshold: 0.12 });
        obs.observe(el);
      });
    }
    observeFadeIns();



    renderTabs();
    updateCatalog();

    // Inisialisasi Date Range Picker
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    if (startDateInput && endDateInput) {
      const todayStr = new Date().toISOString().split('T')[0];
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      startDateInput.value = todayStr;
      startDateInput.min = todayStr;
      endDateInput.value = tomorrowStr;
      endDateInput.min = todayStr;
      
      handleDateChange();
    }

    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('contactDate');
    if (dateInput) dateInput.min = today;

    // Auto-update footer year
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

const map = L.map('map', { scrollWheelZoom: false }).setView([-7.835793, 110.402018], 16);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);
    const icon = L.divIcon({
      html: '<div style="background:#C9A84C;width:16px;height:16px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>',
      iconSize: [16, 16], iconAnchor: [8, 8], className: ''
    });
    L.marker([-7.835793, 110.402018], { icon }).addTo(map)
      .bindPopup('<b style="font-family:sans-serif">Sewa Lampu Sorot Jogja</b><br><span style="font-size:0.8rem;color:#666">Yogyakarta, Indonesia</span>')
      .openPopup();