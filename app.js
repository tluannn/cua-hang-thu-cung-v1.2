// ===================================================
// PawHome Pet Shop v1.2 - app.js
// Load sản phẩm từ products.json bằng fetch() + ES6
// ===================================================

const CATEGORY_INFO = {
  dog: { title: "Nhóm Chó", icon: "🐶" },
  cat: { title: "Nhóm Mèo", icon: "🐱" },
  accessory: { title: "Nhóm Phụ kiện", icon: "🦴" },
};

let allProducts = [];

// --- Xác định trạng thái kho dựa theo thuộc tính stock ---
const getStockStatus = (stock) => {
  if (stock === 0) {
    return { label: "Hết hàng", badgeClass: "bg-danger", disabled: true, dim: true };
  } else if (stock <= 5) {
    return { label: "Sắp hết", badgeClass: "bg-warning text-dark", disabled: false, dim: false };
  } else {
    return { label: "Còn hàng", badgeClass: "bg-success", disabled: false, dim: false };
  }
};

// --- Tạo HTML cho 1 card sản phẩm ---
const createProductCard = (product) => {
  const status = getStockStatus(product.stock);
  const priceText = product.price.toLocaleString("vi-VN") + "₫";
  const buttonLabel = product.category === "accessory" ? "Thêm vào giỏ" : "Nhận nuôi";

  return `
    <div class="col-md-4">
      <div class="card pet-card position-relative ${status.dim ? "opacity-75" : ""}">
        <span class="badge ${status.badgeClass} position-absolute top-0 end-0 m-2">${status.label}</span>
        <img src="${product.image}" class="card-img-top" alt="${product.name}">
        <div class="card-body text-center">
          <h5 class="card-title">${product.name}</h5>
          <p class="price-tag">${priceText}</p>
          <button class="btn ${status.disabled ? "btn-secondary" : "btn-outline-success"}"
                  ${status.disabled ? "disabled" : ""}
                  data-id="${product.id}">
            ${buttonLabel}
          </button>
        </div>
      </div>
    </div>
  `;
};

// --- Render toàn bộ sản phẩm, phân nhóm theo category ---
const renderProducts = (products) => {
  const container = document.getElementById("petContainer");
  container.innerHTML = "";

  if (products.length === 0) {
    container.innerHTML = `<p class="text-muted text-center">Không có sản phẩm nào trong danh mục này.</p>`;
    return;
  }

  // Nhóm sản phẩm theo category, giữ thứ tự dog -> cat -> accessory
  const categories = ["dog", "cat", "accessory"];

  categories.forEach((cat) => {
    const items = products.filter((p) => p.category === cat);
    if (items.length === 0) return;

    const info = CATEGORY_INFO[cat];
    const cardsHtml = items.map(createProductCard).join("");

    container.innerHTML += `
      <h4 class="mb-3">${info.icon} ${info.title}</h4>
      <div class="row g-4 mb-5">
        ${cardsHtml}
      </div>
    `;
  });
};

// --- Lọc sản phẩm theo danh mục được chọn ở sidebar ---
const filterProducts = (filter) => {
  if (filter === "all") {
    renderProducts(allProducts);
  } else {
    renderProducts(allProducts.filter((p) => p.category === filter));
  }
};

// --- Gắn sự kiện click cho sidebar (Category List Group) ---
const setupSidebar = () => {
  const items = document.querySelectorAll("#categorySidebar .list-group-item");
  items.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      items.forEach((i) => i.classList.remove("active"));
      item.classList.add("active");
      filterProducts(item.dataset.filter);
    });
  });
};

// --- Load dữ liệu từ products.json bằng fetch() ---
const loadProducts = async () => {
  try {
    const res = await fetch("products.json");
    if (!res.ok) throw new Error("Không thể tải dữ liệu sản phẩm");
    const data = await res.json();
    allProducts = data;
    renderProducts(allProducts);
  } catch (err) {
    document.getElementById("petContainer").innerHTML =
      `<p class="text-danger text-center">Lỗi tải dữ liệu: ${err.message}</p>`;
    console.error(err);
  }
};

// --- Khởi chạy ---
document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  setupSidebar();
});
