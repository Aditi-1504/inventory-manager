import React, { useState, useEffect } from 'react';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, doc, deleteDoc, updateDoc, query } from 'firebase/firestore';
import { auth, db } from './firebase';

const predefinedProducts = {
  'Maggi': { price: 15.00, unit: 'count' },
  'Chings - Schezwan': { price: 20.00, unit: 'count' },
  'Chings - Manchurian': { price: 20.00, unit: 'count' },
  'Chings - Hot Garlic': { price: 20.00, unit: 'count' },
  'Chings - Green Chilli': { price: 20.00, unit: 'count' },
  'Bread - White': { price: 30.00, unit: 'count' },
  'Bread - Brown': { price: 40.00, unit: 'count' },
  'Eggs': { price: 7.00, unit: 'dozen' },
  'Milk': { price: 35.00, unit: 'liters' },
  'Wheat': { price: 45.00, unit: 'kg' },
  'Honey': { price: 150.00, unit: 'bottle' },
  'Sugar': { price: 40.00, unit: 'kg' },
  'Salt': { price: 20.00, unit: 'kg' },
  'Pasta (Maggi)': { price: 30.00, unit: 'count' },
  'Soap - Fiama': { price: 45.00, unit: 'count' },
  'Soap - Dove': { price: 50.00, unit: 'count' },
  'Soap - Margo': { price: 35.00, unit: 'count' },
  'Perfume - Envy': { price: 250.00, unit: 'bottle' },
  'Perfume - Wildstone': { price: 280.00, unit: 'bottle' },
  'Perfume - Secret Temptation': { price: 300.00, unit: 'bottle' },
  'Cream - Nivea': { price: 180.00, unit: 'count' },
  'Cream - Vaseline': { price: 150.00, unit: 'count' },
  'Cream - Ponds': { price: 120.00, unit: 'count' },
  'Lip Balm - Himalaya': { price: 40.00, unit: 'count' },
  'Lip Balm - Nivea': { price: 60.00, unit: 'count' },
  'Face Wash - Himalaya': { price: 100.00, unit: 'count' },
  'Face Wash - Mamaearth': { price: 150.00, unit: 'count' },
};

const ProductForm = ({ setShowModal, modalMode, currentProduct, addProduct, updateProduct }) => {
  const [productName, setProductName] = useState(currentProduct?.name || '');
  const [price, setPrice] = useState(currentProduct?.price || '');
  const [quantity, setQuantity] = useState(currentProduct?.quantity || '');
  const [category, setCategory] = useState(currentProduct?.category || '');

  useEffect(() => {
    if (productName && predefinedProducts[productName]) {
      const selectedProduct = predefinedProducts[productName];
      setPrice(selectedProduct.price);
      setCategory(selectedProduct.unit);
    }
  }, [productName]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const productData = {
      name: productName,
      price: parseFloat(price),
      quantity: parseInt(quantity, 10),
      category,
    };
    if (modalMode === 'add') {
      addProduct(productData);
    } else {
      updateProduct(currentProduct.id, productData);
    }
    setShowModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-75">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg mx-4 md:mx-0 transform scale-95 md:scale-100 transition-transform duration-300">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">{modalMode === 'add' ? 'Add New Product' : 'Edit Product'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Product Name</label>
            <select
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              required
            >
              <option value="">Select a product</option>
              {Object.keys(predefinedProducts).map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Price</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              required
              readOnly
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 font-semibold mb-2">Quantity ({predefinedProducts[productName]?.unit})</label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">Category</label>
            <input
              type="text"
              value={category}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              required
              readOnly
            />
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-6 py-2 rounded-lg text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition-colors font-semibold"
            >
              {modalMode === 'add' ? 'Add Product' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AuthScreen = ({ user, email, setEmail, password, setPassword, authError, handleAuth, setDisplayName, displayName }) => (
  <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
    <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
      <h1 className="text-3xl font-bold text-center text-indigo-600 mb-6">Inventory Manager</h1>
      <h2 className="text-xl font-semibold text-center mb-4 text-gray-700">Sign Up / Sign In</h2>
      <div className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          placeholder="Name (for Sign Up)"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {authError && <p className="text-red-500 text-center text-sm">{authError}</p>}
        <button
          onClick={() => handleAuth(false)}
          className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Sign Up
        </button>
        <button
          onClick={() => handleAuth(true)}
          className="w-full py-3 bg-gray-200 text-gray-800 font-bold rounded-lg hover:bg-gray-300 transition-colors"
        >
          Sign In
        </button>
      </div>
      <p className="mt-6 text-center text-sm text-gray-500">
        User ID: <span className="font-mono text-xs break-all">{user ? user.uid : 'Signing in...'}</span>
      </p>
    </div>
  </div>
);

const Dashboard = ({ user, products, handleSignOut, openAddModal, openEditModal, deleteProduct, showModal, addProduct, updateProduct, modalMode, currentProduct, setShowModal }) => {
  const categories = [...new Set(products.map(p => p.category))];
  const totalItems = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalBill = products.reduce((sum, product) => sum + (product.price * product.quantity), 0);

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8 font-sans">
      <header className="flex flex-col sm:flex-row justify-between items-center mb-8">
        <div className="mb-4 sm:mb-0 text-center sm:text-left">
          <h1 className="text-3xl font-bold text-gray-800">Inventory Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Hello, <span className="font-semibold text-gray-700">{user?.displayName || 'User'}</span></p>
        </div>
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <button
            onClick={openAddModal}
            className="px-6 py-3 rounded-lg bg-green-500 text-white font-semibold shadow-lg hover:bg-green-600 transition-colors"
          >
            + Add New Product
          </button>
          <button
            onClick={handleSignOut}
            className="px-6 py-3 rounded-lg bg-red-500 text-white font-semibold shadow-lg hover:bg-red-600 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium">Total Products</h3>
            <p className="text-2xl font-bold text-gray-800">{products.length}</p>
          </div>
          <span className="text-4xl text-indigo-500">&#128230;</span> {/* Box emoji */}
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium">Total Items in Stock</h3>
            <p className="text-2xl font-bold text-gray-800">{totalItems}</p>
          </div>
          <span className="text-4xl text-green-500">&#128200;</span> {/* Chart emoji */}
        </div>
      </div>
      
      {/* Product List */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Product List</h2>
        {products.length === 0 ? (
          <p className="text-center text-gray-500 py-10">No products found. Add your first product!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{product.price.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => openEditModal(product)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Total Bill Section */}
      <div className="mt-8 bg-indigo-500 p-6 rounded-xl shadow-lg text-white font-bold text-center">
        <h3 className="text-xl">Total Bill for All Items: ₹{totalBill.toFixed(2)}</h3>
      </div>

      {showModal && (
        <ProductForm
          setShowModal={setShowModal}
          modalMode={modalMode}
          currentProduct={currentProduct}
          addProduct={addProduct}
          updateProduct={updateProduct}
        />
      )}
    </div>
  );
};

// Main App Component
const App = () => {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentProduct, setCurrentProduct] = useState(null);
  const [authError, setAuthError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAuthReady || !user) return;
    const productsCollectionPath = `/artifacts/my-inventory-app/users/${user.uid}/products`;
    const productsRef = collection(db, productsCollectionPath);
    const q = query(productsRef);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const productList = [];
      snapshot.forEach((doc) => {
        productList.push({ id: doc.id, ...doc.data() });
      });
      productList.sort((a, b) => a.name.localeCompare(b.name));
      setProducts(productList);
    }, (error) => {
      console.error("Error fetching products:", error);
    });
    return () => unsubscribe();
  }, [isAuthReady, user, db]);

  const handleAuth = async (isLogin) => {
    setAuthError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName });
      }
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const addProduct = async (product) => {
    try {
      const productsCollectionPath = `/artifacts/my-inventory-app/users/${user.uid}/products`;
      const productsRef = collection(db, productsCollectionPath);
      await addDoc(productsRef, product);
    } catch (e) {
      console.error("Error adding document: ", e);
    }
  };

  const updateProduct = async (id, updatedProduct) => {
    try {
      const productsDocPath = `/artifacts/my-inventory-app/users/${user.uid}/products/${id}`;
      const productRef = doc(db, productsDocPath);
      await updateDoc(productRef, updatedProduct);
    } catch (e) {
      console.error("Error updating document: ", e);
    }
  };

  const deleteProduct = async (id) => {
    try {
      const productsDocPath = `/artifacts/my-inventory-app/users/${user.uid}/products/${id}`;
      await deleteDoc(doc(db, productsDocPath));
    } catch (e) {
      console.error("Error removing document: ", e);
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setCurrentProduct({ name: '', price: '', quantity: '', category: '' });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setModalMode('edit');
    setCurrentProduct(product);
    setShowModal(true);
  };
  
  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <svg className="animate-spin h-5 w-5 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        user={user}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        authError={authError}
        handleAuth={handleAuth}
        displayName={displayName}
        setDisplayName={setDisplayName}
      />
    );
  }

  return (
    <Dashboard
      user={user}
      products={products}
      handleSignOut={handleSignOut}
      openAddModal={openAddModal}
      openEditModal={openEditModal}
      deleteProduct={deleteProduct}
      showModal={showModal}
      addProduct={addProduct}
      updateProduct={updateProduct}
      modalMode={modalMode}
      currentProduct={currentProduct}
      setShowModal={setShowModal}
    />
  );
};

export default App;
