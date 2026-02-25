function buildSort(sort) {
  if (sort === "priceAsc") return { price: 1 };
  if (sort === "priceDesc") return { price: -1 };
  if (sort === "popular") return { favoritesCount: -1, createdAt: -1 };
  // newest
  return { createdAt: -1 };
}

module.exports = { buildSort };