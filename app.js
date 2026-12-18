const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const page = document.body.dataset.page;
const money = (value) => `$${value.toFixed(2)}`;
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const paths = {
    home: '<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',
    search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    bag: '<path d="M5 7h14l2 14H3Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-8 .1L12 5.5l-.8-.8a5.5 5.5 0 0 0-7.8 7.8L12 21l8.6-8.5a5.5 5.5 0 0 0 .2-7.9Z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    leaf: '<path d="M20 3C6 2 1 10 7 17s15 1 13-14Z"/><path d="M4 21 16 9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    family: '<ellipse cx="12" cy="12" rx="6.5" ry="10"/><ellipse cx="12" cy="12" rx="3.8" ry="7.5"/>',
    divert: '<path d="M5 14V4h6a8 8 0 0 1 0 16H8"/><path d="m11 16-4 4 4 3"/>',
};
function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.leaf}</svg>`;
}
const photos = {
    salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85',
    bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=85',
    fruit: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=85',
    bowl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=85',
};
const shops = [
    { name: 'Fresh Bites Market', description: 'Fresh finds. A little of everything.', category: 'Groceries', image: photos.salad, price: 6.99, original: 12, rating: '4.6', distance: '2.1', time: '20–35', tag: 'Community favourite' },
    { name: 'Doug’s Dough House', description: 'Good mornings start here.', category: 'Bakery', image: photos.bakery, price: 5.99, original: 10, rating: '4.8', distance: '1.4', time: '15–25', tag: 'Only 3 bags left' },
    { name: 'The Green Kitchen', description: 'Feel-good food, made fresh.', category: 'Meals', image: photos.bowl, price: 7.49, original: 15, rating: '4.9', distance: '0.8', time: '15–30', tag: 'Plant-powered' },
    { name: 'Orchard & Co.', description: 'A little sunshine in every box.', category: 'Produce', image: photos.fruit, price: 4.99, original: 9, rating: '4.7', distance: '1.8', time: '20–30', tag: 'Freshly rescued' },
];
const items = [
    { name: 'Mixed Salad Box', description: 'Fresh greens, seasonal veggies & house dressing', category: 'Meals', image: photos.salad, price: 6.99, original: 12, allergens: 'milk, nuts' },
    { name: 'Bakery Surprise Bag', description: 'A delicious assortment of today’s baked goods', category: 'Bakery', image: photos.bakery, price: 5.99, original: 10, allergens: 'wheat, milk, eggs' },
    { name: 'Seasonal Fruit Box', description: 'A colourful mix of perfectly imperfect fruit', category: 'Produce', image: photos.fruit, price: 4.99, original: 8, allergens: 'none listed' },
    { name: 'Garden Grain Bowl', description: 'Wholesome grains, crunchy greens & tahini', category: 'Meals', image: photos.bowl, price: 7.49, original: 13, allergens: 'sesame, wheat' },
];

const memory = {};
function read(key, fallback) {
    try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
    catch { return memory[key] ?? fallback; }
}
function write(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
}
function list(key) {
    const value = read(key, []);
    return Array.isArray(value) ? value : [];
}
let cart = read('divert-cart', {});
if (!cart || typeof cart !== 'object' || Array.isArray(cart)) cart = {};
Object.keys(cart).forEach((key) => {
    if (!items[key] || !Number.isInteger(cart[key]) || cart[key] < 0 || cart[key] > 99) delete cart[key];
});
let saved = list('divert-saved').filter((id) => Number.isInteger(id) && shops[id]);
let delivery = read('divert-delivery', 'Delivery') === 'Pickup' ? 'Pickup' : 'Delivery';
let address = read('divert-address', '123 Maple St, Toronto, ON M5V 2T6');
if (typeof address !== 'string') address = '123 Maple St, Toronto, ON M5V 2T6';
function cartCount() { return Object.values(cart).reduce((sum, count) => sum + count, 0); }
function subtotal() { return items.reduce((sum, item, id) => sum + item.price * (cart[id] || 0), 0); }
function totals() {
    const sub = subtotal();
    const discount = Math.round(sub * 15) / 100;
    const fee = delivery === 'Delivery' && cartCount() ? 3.99 : 0;
    return { sub, discount, fee, total: sub - discount + fee };
}
function status(id, message) {
    const target = $(`#${id}`);
    if (target) { target.textContent = message; target.hidden = false; }
}
function updateCounts() {
    $$('[data-cart-count]').forEach((element) => { element.textContent = cartCount(); });
    $$('[data-cart-total]').forEach((element) => { element.textContent = money(subtotal()); });
    $$('[data-order-badge]').forEach((element) => { element.textContent = cartCount(); element.hidden = !cartCount(); });
    $('.header-bag')?.setAttribute('aria-label', `Your bag, ${cartCount()} items`);
}
function changeQuantity(id, amount) {
    cart[id] = Math.max(0, Math.min(99, (cart[id] || 0) + amount));
    if (!cart[id]) delete cart[id];
    const persisted = write('divert-cart', cart);
    updateCounts();
    return persisted;
}
function image(src, alt, className = '') {
    return `<img src="${escapeHTML(src)}" alt="${escapeHTML(alt)}" class="${className}">`;
}
document.addEventListener('error', (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    const fallback = document.createElement('span');
    fallback.className = img.className;
    fallback.setAttribute('role', 'img');
    fallback.setAttribute('aria-label', img.alt || 'Food image');
    fallback.style.cssText = `display:flex;align-items:center;justify-content:center;min-height:72px;background:#e5ecd9;color:#255c39;`;
    fallback.innerHTML = img.closest('.brand') ? '<strong>Divert</strong>' : icon('leaf');
    img.replaceWith(fallback);
}, true);

function setupShared() {
    $('#site-header').innerHTML = `
    <div class="header-inner">
      
<a class="brand" href="./index.html" aria-label="Divert home">
    <img src="./images/divert-logo.png" alt="Divert">
</a>

      <a href="./checkout.html?address=edit" class="header-address">${icon('pin')}<span><small>Delivering to</small>${escapeHTML(address)} ⌄</span></a>
      <nav class="desktop-nav" aria-label="Main navigation">
        <a href="./index.html" ${page === 'home' ? 'aria-current="page"' : ''}>Discover</a>
        <a href="./index.html?saved=1">${icon('heart')} Favourites</a>
        <a href="./family.html" ${page === 'family' ? 'aria-current="page"' : ''}>${icon('family')} family</a>
      </nav>
      <a class="profile-link" href="./profile.html" aria-label="Your profile">${icon('user')}</a>
      <a class="button button-blue header-bag" href="./checkout.html" aria-label="Your bag">${icon('bag')}<span class="header-bag-label">Your bag</span><span class="count" data-cart-count>0</span></a>
    </div>
    <a class="mobile-address" href="./checkout.html?address=edit">${icon('pin')}<span>${escapeHTML(address)}</span>⌄</a>`;
    const links = [
        ['home', 'Home', './index.html', 'home'],
        ['search', 'Search', './index.html#shop-search', 'search'],
        ['divert', 'Order', './checkout.html', 'checkout'],
        ['family', 'family', './family.html', 'family'],
        ['user', 'Profile', './profile.html', 'profile'],
    ];
    $('#bottom-nav').innerHTML = links.map(([name, label, href, target]) => `
    <a class="bottom-link" href="${href}" ${target === page ? 'aria-current="page"' : ''}>
      ${name === 'divert' ? `<span class="order-circle">${icon(name)}</span><span class="order-count" data-order-badge hidden>0</span>` : icon(name)}
      <span>${label}</span>
    </a>`).join('');
    $$('[data-icon]').forEach((element) => { element.innerHTML = icon(element.dataset.icon); });
    updateCounts();
}
function renderChips(target, categories, selected, callback) {
    target.innerHTML = categories.map((category) => `<button class="chip" aria-pressed="${category === selected}" data-category="${category}">${category === 'All' && page === 'home' ? 'All good food' : category}</button>`).join('');
    target.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => callback(button.dataset.category)));
}

function setupHome() {
    let category = 'All';
    const search = $('#shop-search');
    const savedOnly = $('#saved-only');
    savedOnly.checked = new URLSearchParams(location.search).has('saved');
    function render() {
        renderChips($('#shop-filters'), ['All', 'Meals', 'Bakery', 'Groceries', 'Produce'], category, (next) => { category = next; render(); });
        const matching = shops.map((shop, id) => ({ ...shop, id })).filter((shop) =>
            (category === 'All' || shop.category === category) &&
            (!savedOnly.checked || saved.includes(shop.id)) &&
            `${shop.name} ${shop.category}`.toLowerCase().includes(search.value.toLowerCase()));
        $('#shop-empty').hidden = matching.length > 0;
        $('#shop-list').innerHTML = matching.map((shop) => `
      <article class="shop-card">
        <div class="shop-photo">
          <a href="./menu.html?shop=${shop.id}" aria-label="View ${escapeHTML(shop.name)}">${image(shop.image, `Fresh food from ${shop.name}`)}</a>
          <span class="shop-tag">${shop.tag}</span>
          <button class="save-shop" data-save="${shop.id}" aria-label="Save ${escapeHTML(shop.name)}" aria-pressed="${saved.includes(shop.id)}">${icon('heart')}</button>
          <span class="shop-rating">★ ${shop.rating}</span>
        </div>
        <a class="shop-copy" href="./menu.html?shop=${shop.id}">
          <h3>${escapeHTML(shop.name)}</h3><p>${shop.description}</p>
          <div class="shop-meta"><span>${shop.category}</span> · <span>${shop.distance} km</span> · <span>${shop.time} min</span></div>
          <div class="shop-price"><span><strong class="price">${money(shop.price)}</strong><del>${money(shop.original)}</del></span><span class="badge">Save ${Math.round((1 - shop.price / shop.original) * 100)}%</span></div>
        </a>
      </article>`).join('');
        $$('[data-save]').forEach((button) => button.addEventListener('click', () => {
            const id = Number(button.dataset.save);
            saved = saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id];
            write('divert-saved', saved);
            render();
            $(`[data-save="${id}"]`)?.focus({ preventScroll: true });
        }));
    }
    search.addEventListener('input', render);
    savedOnly.addEventListener('change', render);
    render();
}

function setupMenu() {
    const id = Number(new URLSearchParams(location.search).get('shop')) || 0;
    const shop = shops[id] || shops[0];
    write('divert-selected-shop', shops.indexOf(shop));
    $('#store-name').textContent = shop.name;
    $('#store-image').src = shop.image;
    $('#store-image').alt = `Fresh food from ${shop.name}`;
    $('#store-details').innerHTML = `<span>★ ${shop.rating} (sample rating)</span><span>${shop.distance} km</span><span>Today: 9am – 8pm</span>`;
    let category = 'All';
    function render() {
        renderChips($('#menu-filters'), ['All', 'Meals', 'Bakery', 'Produce'], category, (next) => { category = next; render(); });
        $('#menu-list').innerHTML = items.map((item, id) => ({ ...item, id })).filter((item) => category === 'All' || item.category === category).map((item) => `
      <article class="menu-item">${image(item.image, item.name)}
        <div><h3>${item.name}</h3><p>${item.description}</p><strong>${money(item.price)}</strong><del>${money(item.original)}</del></div>
        <div class="item-actions"><span>${cart[item.id] ? `${cart[item.id]} in bag` : ''}</span><button class="add-item" data-add="${item.id}" aria-label="Add ${item.name}">+</button></div>
      </article>`).join('');
        $$('[data-add]').forEach((button) => button.addEventListener('click', () => {
            const id = Number(button.dataset.add);
            const persisted = changeQuantity(id, 1);
            status('menu-status', persisted ? `${items[id].name} added to your bag.` : 'Added for this page only. Enable browser storage to keep your bag between pages.');
            render();
            $(`[data-add="${id}"]`)?.focus({ preventScroll: true });
        }));
    }
    render();
}

function setupCheckout() {
    const selected = shops[read('divert-selected-shop', 0)] || shops[0];
    let editing = false;
    function editAddress(show) {
        editing = show;
        $('#address-form').hidden = !show;
        $('#delivery-address').hidden = show;
        $('#edit-address').textContent = show ? 'Cancel' : 'Change';
        $('#address-input').value = address;
        $('#place-order').disabled = !cartCount() || editing;
        if (show) $('#address-input').focus();
    }
    function render() {
        $('#cart-items').innerHTML = !cartCount() ? '<div class="empty-state">Your bag is waiting for something good.<br><a class="button button-blue" href="./index.html">Explore nearby</a></div>' : items.map((item, id) => cart[id] ? `
      <div class="cart-item">${image(item.image, item.name)}
        <div><h3>${item.name}</h3><div class="quantity"><button data-quantity="${id}" data-amount="-1" aria-label="Remove one ${item.name}">−</button><span>${cart[id]}</span><button data-quantity="${id}" data-amount="1" aria-label="Add one ${item.name}">+</button></div></div><strong>${money(item.price * cart[id])}</strong>
      </div>` : '').join('');
        const { sub, discount, fee, total } = totals();
        $('#subtotal').textContent = money(sub);
        $('#discount').textContent = `−${money(discount)}`;
        $('#fee').textContent = money(fee);
        $('#total').textContent = money(total);
        $('#fee-label').textContent = `${delivery} fee`;
        $('#place-order').disabled = !cartCount() || editing;
        $('#delivery-address').textContent = delivery === 'Delivery' ? address : `${selected.name} · 82 Queen St W, Toronto`;
        $('#address-title').textContent = delivery === 'Delivery' ? 'Delivery address' : 'Pickup location';
        $('#edit-address').hidden = delivery !== 'Delivery';
        $('#delivery-estimate').textContent = delivery === 'Delivery' ? '◷ Arrives in 25–40 minutes (demo estimate)' : '◷ Ready in 15–20 minutes (demo estimate)';
        $$('[data-delivery]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.delivery === delivery)));
        $('#allergen-list').innerHTML = items.map((item, id) => cart[id] ? `<p><strong>${item.name}:</strong> ${item.allergens}.</p>` : '').join('');
        $$('[data-quantity]').forEach((button) => button.addEventListener('click', () => {
            const id = button.dataset.quantity;
            const amount = button.dataset.amount;
            if (!changeQuantity(Number(id), Number(amount))) status('checkout-status', 'Your bag is updated for this page only. Browser storage is unavailable.');
            render();
            $(`[data-quantity="${id}"][data-amount="${amount}"]`)?.focus({ preventScroll: true });
        }));
        updateCounts();
    }
    $$('[data-delivery]').forEach((button) => button.addEventListener('click', () => {
        delivery = button.dataset.delivery;
        write('divert-delivery', delivery);
        editAddress(false);
        render();
    }));
    $('#edit-address').addEventListener('click', () => editAddress(!editing));
    $('#address-form').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!$('#address-input').value.trim()) return;
        address = $('#address-input').value.trim();
        write('divert-address', address);
        editAddress(false);
        render();
        $$('.header-address span, .mobile-address span').forEach((element) => {
            element.textContent = address;
        });
    });
    $('#place-order').addEventListener('click', () => {
        if (!cartCount() || editing) return;
        const order = { id: `DV-${Date.now().toString().slice(-6)}`, cart, total: totals().total, address, delivery, date: new Date().toISOString() };
        if (!write('divert-demo-order', order)) { status('checkout-status', 'Browser storage is unavailable. Enable it to finish this multi-page demo checkout. No order has been placed.'); return; }
        cart = {};
        write('divert-cart', cart);
        location.href = './success.html';
    });
    render();
    if (new URLSearchParams(location.search).has('address')) {
        delivery = 'Delivery'; write('divert-delivery', delivery); render(); editAddress(true);
    }
}

const sampleReviews = [
    { id: 'sample-1', author: 'Maya L.', shop: shops[0].name, rating: 5, text: 'Such a colourful salad box! Plenty for lunch and a little extra for later. Love knowing it didn’t go to waste.', date: '' },
    { id: 'sample-2', author: 'Daniel R.', shop: shops[1].name, rating: 5, text: 'The surprise bag was full of lovely bread and pastries. A new neighbourhood favourite.', date: '' },
    { id: 'sample-3', author: 'Priya S.', shop: shops[2].name, rating: 4, text: 'Fresh, filling and really good value. Pickup was easy, too. I’d happily order again.', date: '' },
    { id: 'sample-4', author: 'Sam K.', shop: shops[3].name, rating: 5, text: 'A great mix of fruit for the week. A few imperfect shapes, all perfectly delicious.', date: '' },
];
function setupFamily() {
    let activePanel = 'community';
    let reviews = list('divert-local-reviews').filter((review) => review && typeof review.text === 'string' && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5);
    let recommendations = list('divert-local-recommendations').filter((entry) => entry && typeof entry.name === 'string' && typeof entry.id === 'string');
    let member = read('divert-family-preview', false) === true;
    const announce = (message) => status('family-status', message);
    function showPanel(id) {
        activePanel = id;
        ['community', 'membership', 'recommend'].forEach((panel) => { $(`#${panel}`).hidden = panel !== id; });
        ['community', 'membership'].forEach((panel) => {
            $(`#tab-${panel}`).setAttribute('aria-selected', String(panel === id));
            $(`#tab-${panel}`).tabIndex = panel === id ? 0 : -1;
        });
        if (id === 'recommend') $('#tab-community').tabIndex = 0;
        $('#recommend-toggle').setAttribute('aria-expanded', String(id === 'recommend'));
        $('#family-status').hidden = true;
    }
    ['community', 'membership'].forEach((panel) => {
        const button = $(`#tab-${panel}`);
        button.addEventListener('click', () => showPanel(panel));
        button.addEventListener('keydown', (event) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault();
            const next = event.key === 'Home' ? 'community' : event.key === 'End' ? 'membership' : panel === 'community' ? 'membership' : 'community';
            showPanel(next); $(`#tab-${next}`).focus();
        });
    });
    $('#recommend-toggle').addEventListener('click', () => showPanel(activePanel === 'recommend' ? 'community' : 'recommend'));
    const options = shops.map((shop) => `<option>${escapeHTML(shop.name)}</option>`).join('');
    $('#review-shop').innerHTML = options;
    $('#review-filter').insertAdjacentHTML('beforeend', options);
    function renderReviews() {
        const all = [...reviews, ...sampleReviews];
        const filter = $('#review-filter').value;
        const visible = all.filter((review) => filter === 'All places' || review.shop === filter);
        $('#review-average').textContent = `★ ${(all.reduce((sum, review) => sum + review.rating, 0) / all.length).toFixed(1)} / 5 across ${all.length} demo reviews`;
        $('#review-list').innerHTML = visible.map((review) => `
      <article class="review-card"><div class="review-heading"><h3>${escapeHTML(review.author)}</h3><span class="review-stars" aria-label="${review.rating} out of 5 stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span></div>
      <p class="review-shop">${escapeHTML(review.shop)}</p><p>${escapeHTML(review.text)}</p><p class="review-date">${review.date ? `Only on this browser · ${escapeHTML(new Date(review.date).toLocaleDateString())}` : 'Sample review'}</p></article>`).join('') || '<p class="empty-state">No reviews for this place yet.</p>';
    }
    $('#review-filter').addEventListener('change', renderReviews);
    $('#review-form').addEventListener('submit', (event) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget));
        if (!values.author.trim() || !values.text.trim()) { announce('Please add your name and experience.'); return; }
        reviews.unshift({ ...values, id: `local-${Date.now()}`, author: values.author.trim(), text: values.text.trim(), rating: Number(values.rating), date: new Date().toISOString() });
        const persisted = write('divert-local-reviews', reviews);
        event.currentTarget.reset();
        $('#review-filter').value = 'All places';
        renderReviews();
        announce(persisted ? 'Your review is saved on this browser only. It has not been published.' : 'Review added for this page only. Browser storage is unavailable.');
    });
    function renderMember() {
        $('#membership-toggle').setAttribute('aria-pressed', String(member));
        $('#membership-toggle').textContent = member ? 'Turn off membership preview' : 'Try the membership preview';
    }
    $('#membership-toggle').addEventListener('click', () => {
        member = !member;
        const persisted = write('divert-family-preview', member);
        renderMember();
        announce(persisted ? (member ? 'Membership preview enabled on this browser. No payment or subscription.' : 'Membership preview turned off.') : 'Preview updated for this page only. Browser storage is unavailable.');
    });
    $('#benefit-list').innerHTML = [
        ['bag', 'Member-only offers', 'Discover the concept of special offers from your neighbourhood favourites.'],
        ['clock', 'First in the know', 'Preview early access to limited surprise bags and fresh local finds.'],
        ['family', 'A closer community', 'Share recommendations and help other neighbours find their next favourite.'],
        ['leaf', 'Good choices, celebrated', 'Explore future milestones for making food rescue part of your routine.'],
    ].map(([name, title, description]) => `<article class="panel">${icon(name)}<h3>${title}</h3><p>${description}</p><span class="badge">Planned benefit</span></article>`).join('');
    function renderRecommendations() {
        $('#recommend-count').textContent = `(${recommendations.length})`;
        $('#recommend-list').innerHTML = recommendations.length ? recommendations.map((entry) => `
      <article class="recommendation-card">
        <div class="recommendation-meta"><span class="badge">${escapeHTML(entry.category)}</span><span>Saved locally · Not submitted</span></div>
        <h3>${escapeHTML(entry.name)}</h3><p class="recommendation-location">${icon('pin')} ${escapeHTML(entry.location)}</p><p>${escapeHTML(entry.reason)}</p>
        <div class="recommendation-meta recommendation-footer"><span>${escapeHTML(new Date(entry.date).toLocaleDateString())}</span><button class="text-button" data-remove-recommendation="${escapeHTML(entry.id)}" aria-label="Remove recommendation for ${escapeHTML(entry.name)}">Remove</button></div>
      </article>`).join('') : '<div class="recommend-empty"><strong>Make room for a new favourite.</strong><p>Your recommendations will appear here. Start with a place you’d love to rescue food from.</p></div>';
        $$('[data-remove-recommendation]').forEach((button) => button.addEventListener('click', () => {
            recommendations = recommendations.filter((entry) => entry.id !== button.dataset.removeRecommendation);
            const persisted = write('divert-local-recommendations', recommendations);
            renderRecommendations();
            announce(persisted ? 'Recommendation removed from this browser.' : 'Removed for this page only. Browser storage is unavailable.');
            $('#recommend-toggle').focus({ preventScroll: true });
        }));
    }
    $('#recommend-form').addEventListener('submit', (event) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget));
        const name = values.name.trim(), location = values.location.trim(), reason = values.reason.trim();
        if (!name || !location || !reason) { announce('Please complete the business name, location and reason.'); return; }
        if (recommendations.some((entry) => entry.name.toLowerCase() === name.toLowerCase() && String(entry.location).toLowerCase() === location.toLowerCase())) {
            announce('You’ve already recommended this place at this location. Find it in your recommendations.'); return;
        }
        recommendations.unshift({ ...values, name, location, reason, id: `recommendation-${Date.now()}`, date: new Date().toISOString() });
        const persisted = write('divert-local-recommendations', recommendations);
        event.currentTarget.reset();
        renderRecommendations();
        announce(persisted ? 'Recommendation saved on this browser. This demo has not sent it to Divert or the business.' : 'Saved for this page only. Browser storage is unavailable. Nothing has been sent to Divert.');
    });
    renderReviews(); renderMember(); renderRecommendations();
}

function setupProfile() {
    let signUp = true;
    function render() {
        const profile = read('divert-demo-profile', null);
        const signedIn = profile && typeof profile.name === 'string';
        $('#auth-form').hidden = Boolean(signedIn);
        $('#profile-summary').hidden = !signedIn;
        $('#auth-heading').textContent = signedIn ? `Welcome, ${profile.name || 'good neighbour'}.` : signUp ? 'A fresh start.' : 'Welcome back.';
        if (signedIn) $('#profile-greeting').textContent = 'You’re exploring with a local demo profile. No real account has been created.';
        $('#name-label').hidden = !signUp;
        $('#auth-form').elements.name.required = signUp;
        $('#auth-submit').textContent = `${signUp ? 'Sign up' : 'Sign in'} for the demo →`;
        $('#auth-mode').textContent = signUp ? 'Sign in' : 'Sign up';
        $('#auth-form').elements.password.autocomplete = signUp ? 'new-password' : 'current-password';
    }
    $('#auth-mode').addEventListener('click', () => { signUp = !signUp; render(); });
    $('#auth-form').addEventListener('submit', (event) => {
        event.preventDefault();
        const name = event.currentTarget.elements.name.value.trim();
        if (signUp && !name) { status('auth-status', 'Please enter your name.'); return; }
        const persisted = write('divert-demo-profile', { name: name || 'good neighbour' });
        event.currentTarget.reset();
        render();
        status('auth-status', persisted ? 'Local demo profile ready. No real account was created.' : 'Demo profile ready for this page only. Browser storage is unavailable.');
    });
    $('#sign-out').addEventListener('click', () => { write('divert-demo-profile', null); render(); });
    render();
}
function setupSuccess() {
    const order = read('divert-demo-order', null);
    $('#order-confirmation').textContent = order?.id
        ? `Your demo order ${order.id} is complete. This is a local preview — no food has been ordered and you haven't been charged.`
        : 'No demo order has been placed yet. Explore nearby places to find your next good meal.';
}

setupShared();
const setup = { home: setupHome, menu: setupMenu, checkout: setupCheckout, family: setupFamily, profile: setupProfile, success: setupSuccess };
setup[page]?.();