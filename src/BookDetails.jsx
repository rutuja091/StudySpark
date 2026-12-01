
import { useEffect, useState } from "react";
import {
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { supabase } from "./supabaseClient";
import { useAuth } from "./AuthContext";
import "./BookDetails.css";

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerEmail, setCustomerEmail] = useState("");
  const [utr, setUtr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch product details - Login not required
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .eq("is_active", true)
        .single();

      if (error) {
        setError("Unable to find this product.");
      } else {
        setProduct(data);
      }

      setLoading(false);
    };

    fetchProduct();
  }, [id]);

  // Restore checkout after normal email/password login
  useEffect(() => {
    if (user?.email) {
      setCustomerEmail(user.email);
    }

    if (user && location.state?.openCheckout) {
      setShowCheckout(true);

      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [user, location.state, location.pathname, navigate]);

  // Buy Now - Login required
  const handleBuyNow = () => {
    if (!user) {
      navigate("/login", {
        state: {
          from: `/book/${id}`,
          openCheckout: true,
        },
      });

      return;
    }

    setCustomerEmail(user.email || "");
    setShowCheckout(true);
  };

  // Submit order
  const handleOrderSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setShowCheckout(false);

      navigate("/login", {
        state: {
          from: `/book/${id}`,
          openCheckout: true,
        },
      });

      return;
    }

    if (!utr.trim()) {
      alert("Please enter your UPI Transaction ID / UTR.");
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from("orders")
      .insert([
        {
          user_id: user.id,
          product_id: product.id,
          customer_email: user.email,
          amount_inr: Number(product.price_inr),
          payment_reference: utr.trim(),
          status: "pending",
        },
      ]);

    setSubmitting(false);

    if (error) {
      alert("Order submission failed: " + error.message);
      return;
    }

    alert(
      "Your order has been submitted successfully! Payment verification is pending. Your PDF will be delivered within 7–8 working hours after successful verification."
    );

    setCustomerEmail(user.email || "");
    setUtr("");
    setShowCheckout(false);
  };

  // Close checkout modal
  const closeCheckout = () => {
    if (!submitting) {
      setShowCheckout(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="book-details-page">
        <div className="loading-card">
          <div className="loading-spinner"></div>
          <p>Loading product details...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <main className="book-details-page">
        <div className="error-card">
          <span>📚</span>
          <h2>{error || "Product not found."}</h2>

          <button
            className="back-store-btn"
            onClick={() => navigate("/")}
          >
            Back to Store
          </button>
        </div>
      </main>
    );
  }

  // Product topics
  const topics = product.topics
    ? product.topics
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  // Learning outcomes
  const outcomes = product.learning_outcomes
    ? product.learning_outcomes
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  return (
    <main className="book-details-page">
      <div className="details-container">

        <button
          className="back-store-btn"
          onClick={() => navigate("/")}
        >
          <span>←</span> Back to Store
        </button>

        <div className="details-breadcrumb">
          Home <span>/</span> {product.category || "Products"}{" "}
          <span>/</span> Product Details
        </div>

        <section className="book-details-card">

          {/* Product Information */}
          <div className="product-hero">

            <div className="product-cover">
              <div className="cover-glow"></div>
              <span className="cover-icon">📘</span>
              <span className="cover-brand">STUDYSPARK</span>
              <span className="cover-caption">
                LEARN • GROW • SUCCEED
              </span>
            </div>

            <div className="product-main-info">

              <span className="product-category">
                {product.category || "General"}
              </span>

              <span className="availability-label">
                <span className="status-dot"></span>
                Available for purchase
              </span>

              <h1>{product.title}</h1>

              <p className="book-description">
                {product.description ||
                  "Explore this learning resource and improve your knowledge with StudySpark."}
              </p>

              <div className="product-price-area">
                <span className="price-label">
                  One-time purchase
                </span>

                <div className="book-price">
                  ₹{product.price_inr}
                </div>

                <span className="price-subtitle">
                  Digital learning material
                </span>
              </div>

              <button
                className="book-buy-btn"
                onClick={handleBuyNow}
              >
                Buy Now <span>→</span>
              </button>

              <div className="purchase-benefits">
                <span>✓ Digital PDF</span>
                <span>✓ Secure order submission</span>
                <span>✓ Email delivery after verification</span>
              </div>

            </div>
          </div>

          <div className="details-divider"></div>

          {/* Product Topics and Outcomes */}
          <div className="product-content-grid">

            <section className="book-info-section">

              <div className="section-heading">
                <span className="section-icon">📚</span>

                <div>
                  <h2>Topics Covered</h2>
                  <p>
                    Explore what's included in this material.
                  </p>
                </div>
              </div>

              {topics.length > 0 ? (
                <ul>
                  {topics.map((topic, index) => (
                    <li key={index}>
                      <span className="list-check">✓</span>
                      {topic}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Topics will be updated soon.</p>
              )}

            </section>

            <section className="book-info-section learning-section">

              <div className="section-heading">
                <span className="section-icon">🎯</span>

                <div>
                  <h2>What You Will Learn</h2>
                  <p>
                    Skills and knowledge you can gain.
                  </p>
                </div>
              </div>

              {outcomes.length > 0 ? (
                <ul>
                  {outcomes.map((outcome, index) => (
                    <li key={index}>
                      <span className="list-check">✓</span>
                      {outcome}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Learning outcomes will be updated soon.</p>
              )}

            </section>

          </div>

          {/* Product Footer */}
          <div className="details-footer">
            <div>
              <strong>
                Learn better with StudySpark.
              </strong>

              <p>
                Quality digital learning resources, made simple.
              </p>
            </div>

            <span className="footer-brand">
              StudySpark ✦
            </span>
          </div>

        </section>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (

        <div
          className="product-modal-overlay"
          onClick={closeCheckout}
        >

          <div
            className="product-modal checkout-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="checkout-header">

              <div className="checkout-brand">
                <span className="checkout-logo">✦</span>
                <span>StudySpark</span>
              </div>

              <button
                className="modal-close"
                onClick={closeCheckout}
                disabled={submitting}
                aria-label="Close checkout"
              >
                ✕
              </button>

            </div>

            <div className="checkout-content">

              <div className="checkout-title">
                <span className="checkout-eyebrow">
                  JUST ONE STEP AWAY
                </span>

                <h2>Complete Your Purchase</h2>

                <p>
                  Follow the steps below to place your order.
                </p>
              </div>

              {/* Selected Product */}
              <div className="checkout-product">

                <div className="checkout-product-icon">
                  📘
                </div>

                <div className="checkout-product-info">
                  <span>Your selected product</span>
                  <strong>{product.title}</strong>
                </div>

                <div className="checkout-product-price">
                  ₹{product.price_inr}
                </div>

              </div>

              {/* Payment Amount */}
              <div className="payment-amount-card">
                <span>Total Amount to Pay</span>

                <strong>₹{product.price_inr}</strong>

                <small>
                  One-time payment • No subscription
                </small>
              </div>

              {/* UPI Payment */}
              <div className="payment-section-title">

                <span className="step-number">1</span>

                <div>
                  <h3>Scan & Pay using UPI</h3>
                  <p>
                    Use PhonePe or any UPI application.
                  </p>
                </div>

              </div>

              {/* QR Code */}
              <div className="qr-payment-card">

                <div className="qr-frame">
                  <img
                    src="/upi-qr.jpeg"
                    alt="StudySpark UPI Payment QR Code"
                    className="payment-qr"
                  />
                </div>

                <strong className="qr-caption">
                  Scan this QR Code to Pay
                </strong>

                <span className="qr-subcaption">
                  Save the QR image if you are using PhonePe on the same mobile.
                </span>

              </div>

              {/* Payment Instructions */}
              <div className="payment-instructions">

                <h4>📱 How to pay using PhonePe</h4>

                <ol>
                  <li>Take a screenshot of the QR code above.</li>
                  <li>Open PhonePe on your mobile.</li>
                  <li>Select Scan & Pay and tap the Gallery option.</li>
                  <li>Select your saved QR screenshot.</li>
                  <li>Verify the receiver name and exact amount.</li>
                  <li>Complete your payment.</li>
                </ol>

                <div className="payment-warning">
                  <strong>Important:</strong> Always verify the receiver details and payment amount before completing the transaction.
                </div>

              </div>

              {/* Submit Payment Details */}
              <div className="payment-section-title form-section-title">

                <span className="step-number">2</span>

                <div>
                  <h3>Submit Payment Details</h3>
                  <p>
                    Enter your details for order verification.
                  </p>
                </div>

              </div>

              <form
                onSubmit={handleOrderSubmit}
                className="checkout-form"
              >

                <label htmlFor="customer-email">
                  Email Address
                </label>

                <input
                  id="customer-email"
                  type="email"
                  value={user?.email || customerEmail}
                  readOnly
                  required
                  disabled={submitting}
                />

                <label htmlFor="customer-utr">
                  UPI Transaction ID / UTR
                </label>

                <input
                  id="customer-utr"
                  type="text"
                  placeholder="Enter your UTR number"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  required
                  disabled={submitting}
                />

                <button
                  type="submit"
                  className="modal-buy-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Submitting Your Order..."
                    : "Submit Payment Details →"}
                </button>

              </form>

              {/* Verification Note */}
              <div className="verification-note">

                <span>🔒</span>

                <p>
                  Your order remains pending until StudySpark manually verifies your payment. Your PDF will be delivered within 7–8 working hours after successful verification.
                </p>

              </div>

              <div className="checkout-footer">
                Thank you for choosing{" "}
                <strong>StudySpark!</strong>
              </div>

            </div>
          </div>
        </div>
      )}

    </main>
  );
}

export default BookDetails;
