
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "./supabaseClient";
import "./BookDetails.css";

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerEmail, setCustomerEmail] = useState("");
  const [utr, setUtr] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .eq("is_active", true)
        .single();

      if (error) {
        setError("Unable to find this book.");
      } else {
        setProduct(data);
      }

      setLoading(false);
    };

    fetchProduct();
  }, [id]);

  if (loading) return <div className="book-details-page">Loading book details...</div>;

  if (error || !product) {
    return (
      <div className="book-details-page">
        <h2>{error || "Book not found."}</h2>
        <button onClick={() => navigate("/")}>Back to Store</button>
      </div>
    );
  }

  const topics = product.topics
    ? product.topics.split(/\n|,/).map((item) => item.trim()).filter(Boolean)
    : [];

  const outcomes = product.learning_outcomes
    ? product.learning_outcomes.split(/\n|,/).map((item) => item.trim()).filter(Boolean)
    : [];

  return (
    <main className="book-details-page">
      <button className="back-store-btn" onClick={() => navigate("/")}>
        ← Back to Store
      </button>

      <section className="book-details-card">
        <span className="product-category">
          {product.category || "General"}
        </span>

        <div className="book-details-icon">📘</div>

        <h1>{product.title}</h1>
        <p className="book-description">{product.description}</p>

        <div className="book-price">
          ₹{product.price_inr}
        </div>

        <section className="book-info-section">
          <h2>📚 Topics Covered</h2>
          {topics.length > 0 ? (
            <ul>
              {topics.map((topic, index) => (
                <li key={index}>{topic}</li>
              ))}
            </ul>
          ) : (
            <p>Topics will be updated soon.</p>
          )}
        </section>

        <section className="book-info-section">
          <h2>🎯 What You Will Learn</h2>
          {outcomes.length > 0 ? (
            <ul>
              {outcomes.map((outcome, index) => (
                <li key={index}>{outcome}</li>
              ))}
            </ul>
          ) : (
            <p>Learning outcomes will be updated soon.</p>
          )}
        </section>

        <button
          className="book-buy-btn"
          onClick={() => setShowCheckout(true)}
        >
          Buy Now – ₹{product.price_inr}
        </button>
      </section>

      {showCheckout && (
        <div
          className="product-modal-overlay"
          onClick={() => setShowCheckout(false)}
        >
          <div
            className="product-modal checkout-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowCheckout(false)}
            >
              ✕
            </button>

            <h2>Complete Your Purchase</h2>
            <p>{product.title}</p>
            <div className="modal-price">Pay ₹{product.price_inr}</div>

            <h3>Scan & Pay using UPI</h3>

            <img
              src="/upi-qr.jpeg"
              alt="StudySpark UPI Payment QR Code"
              className="payment-qr"
            />

            <p>Scan this QR code using any UPI app.</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert("Checkout form ready. Order submission will be connected next.");
              }}
            >
              <input
                type="email"
                placeholder="Enter your email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Enter UPI Transaction ID / UTR"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                required
              />

              <button type="submit" className="modal-buy-button">
                Submit Payment Details
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default BookDetails;
