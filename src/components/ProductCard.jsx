
import { useNavigate } from "react-router-dom";

function ProductCard({ product }) {
  const navigate = useNavigate();

  return (
    <article className="product-card">
      <div className={`product-art product-art-${product.id}`}>
        <span className="product-tag">{product.tag}</span>
        <span className="product-emoji">{product.icon}</span>
        <span className="product-level">{product.level}</span>
      </div>

      <div className="product-content">
        <span className="product-category">{product.category}</span>
        <h3>{product.title}</h3>
        <p>{product.description}</p>

        <div className="product-price-row">
          <div className="price-group">
            <strong>₹{product.price}</strong>
            {product.oldPrice > product.price && (
              <del>₹{product.oldPrice}</del>
            )}
          </div>

          <button
            className="product-button"
            onClick={() => navigate(`/book/${product.id}`)}
          >
            View Details ↗
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
