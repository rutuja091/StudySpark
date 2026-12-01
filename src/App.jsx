
import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProductCard from "./components/ProductCard";
import Footer from "./components/Footer";
import BookDetails from "./BookDetails";

import Login from "./Login";
import Signup from "./Signup";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";

import { AuthProvider } from "./AuthContext";
import { supabase } from "./supabaseClient";
import "./App.css";

function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Products fetch error:", error.message);
        setError("Unable to load products. Please try again later.");
        setProducts([]);
      } else {
        const formattedProducts = data.map((product) => ({
          id: product.id,
          title: product.title,
          category: product.category || "General",
          description: product.description || "",
          topics: product.topics || "",
          learningOutcomes: product.learning_outcomes || "",
          price: product.price_inr,
          oldPrice: Math.round(Number(product.price_inr) * 1.5),
          icon:
            product.category === "Python"
              ? "🐍"
              : product.category === "SQL"
              ? "🗄️"
              : product.category === "Web Development"
              ? "💻"
              : "📘",
          tag: "NEW",
          level: "Beginner",
        }));

        setProducts(formattedProducts);
      }

      setLoading(false);
    };

    fetchProducts();
  }, []);

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.title.toLowerCase().includes(search.toLowerCase()) ||
        product.description.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  return (
    <div className="app">
      <Navbar />
      <Hero />

      <section className="benefits">
        <div>
          <span>✦</span>
          <strong>Easy to Understand</strong>
          <small>Simple learning resources</small>
        </div>
        <div>
          <span>⌘</span>
          <strong>Practical Learning</strong>
          <small>Examples and useful guides</small>
        </div>
        <div>
          <span>↗</span>
          <strong>Learn at Your Pace</strong>
          <small>Resources for beginners</small>
        </div>
      </section>

      <section className="products-section" id="products">
        <div className="section-heading">
          <div>
            <span className="section-label">THE STUDYSPARK COLLECTION</span>
            <h2>Explore our resources<span>.</span></h2>
            <p>Find the right learning material for your next step.</p>
          </div>
          <span className="product-count">
            {filteredProducts.length} PRODUCTS
          </span>
        </div>

        <div className="store-controls">
          <div className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search notes, guides and resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
            />
          </div>

          <div className="category-list">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "category active" : "category"}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <h3>Loading products...</h3>
          </div>
        ) : error ? (
          <div className="empty-state">
            <h3>{error}</h3>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>⌕</span>
            <h3>No products found</h3>
            <p>Try another search or choose a different category.</p>
            <button
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}

        <p className="store-disclaimer">
          Product listings are managed by StudySpark.
        </p>
      </section>

      <section className="about-section" id="about">
        <div className="about-icon">✦</div>
        <span className="section-label">OUR PURPOSE</span>
        <h2>Learning should be simple, practical and accessible.</h2>
        <p>
          StudySpark is a digital learning store created to help students
          and beginners explore programming, technology and useful
          educational resources with confidence.
        </p>
      </section>

      <section className="newsletter-section">
        <span className="section-label">YOUR NEXT STEP STARTS HERE</span>
        <h2>Keep learning. Keep growing.</h2>
        <p>Explore resources and make every learning day count.</p>
        <a href="#products" className="btn-primary">
          Explore the Store →
        </a>
      </section>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/book/:id" element={<BookDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
