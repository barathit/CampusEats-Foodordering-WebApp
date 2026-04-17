import { create } from 'zustand';

const useCartStore = create((set, get) => ({
  items: [],
  vendorId: null,
  vendorName: '',

  addItem: (product, vendorId, vendorName) => {
    const { items, vendorId: currentVendorId } = get();
    // If different vendor, clear cart
    if (currentVendorId && currentVendorId !== vendorId) {
      if (!window.confirm('Your cart has items from another stall. Clear cart and add this item?')) return false;
      set({ items: [], vendorId: null });
    }

    const existing = items.find(i => i._id === product._id);
    if (existing) {
      set({ items: items.map(i => i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i) });
    } else {
      set({ items: [...items, { ...product, quantity: 1 }], vendorId, vendorName });
    }
    return true;
  },

  removeItem: (productId) => {
    const items = get().items.filter(i => i._id !== productId);
    set({ items, ...(items.length === 0 ? { vendorId: null, vendorName: '' } : {}) });
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) return get().removeItem(productId);
    set({ items: get().items.map(i => i._id === productId ? { ...i, quantity } : i) });
  },

  clearCart: () => set({ items: [], vendorId: null, vendorName: '' }),

  get total() { return get().items.reduce((sum, i) => sum + i.price * i.quantity, 0); },
  get count() { return get().items.reduce((sum, i) => sum + i.quantity, 0); },
}));

export default useCartStore;
