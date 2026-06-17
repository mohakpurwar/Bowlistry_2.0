import { useCart } from "../../context/CartContext";
import { useToast } from "../../context/ToastContext";

const BL = { veg:"🥦 Veg", healthy:"💪 Healthy", bestseller:"🔥 Best", new:"✨ New" };

export function FoodCard({ item }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const add = e => { e.stopPropagation(); addToCart(item); showToast(`${item.name} added to cart 🎉`); };
  return (
    <div className="food-card">
      <div className="fi-wrap">
        <img src={item.img} alt={item.name} loading="lazy" />
        <div className="fb">{item.badges.map(b => <span key={b} className={`badge ${b}`}>{BL[b]||b}</span>)}</div>
      </div>
      <div className="fd">
        <div className="fn">{item.name}</div>
        <div className="fx">{item.desc}</div>
        {item.calories && (
          <div className="macros">
            <span className="macro">🔥 {item.calories} kcal</span>
            <span className="macro">💪 {item.protein}g protein</span>
          </div>
        )}
        <div className="fm">
          <div className="fr">★ {item.rating} <span style={{ color:"var(--td)", fontWeight:400 }}>({item.reviews})</span></div>
          <div className="fp">₹{item.price}</div>
        </div>
        <button className="add-btn" onClick={add}>+ Add to Cart</button>
      </div>
    </div>
  );
}

export function MenuCard({ item }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const add = e => { e.stopPropagation(); addToCart(item); showToast(`${item.name} added 🎉`); };
  return (
    <div className="mc">
      <img src={item.img} alt={item.name} loading="lazy" />
      <div className="mcb">
        <div>
          <div className="mcn">{item.name}</div>
          <div className="mcd">{item.desc}</div>
          <div className="mcbg">{item.badges.map(b => <span key={b} className={`badge ${b}`} style={{ fontSize:".63rem", padding:"2px 7px" }}>{b}</span>)}</div>
        </div>
        <div className="mcbt">
          <div>
            <div className="mcp">₹{item.price}</div>
            <div style={{ fontSize:".72rem", color:"var(--acc)" }}>★ {item.rating}</div>
          </div>
          <button className="ma" onClick={add} title="Add to cart">+</button>
        </div>
      </div>
    </div>
  );
}
