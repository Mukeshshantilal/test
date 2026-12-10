import { products } from './products'
import {
  addItem,
  clearCart,
  removeItem,
  selectCartItems,
  selectCartTotal,
  updateQty,
} from './store/cartSlice'
import { useAppDispatch, useAppSelector } from './store/hooks'
import './styles.css'

function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

export function ShoppingCart() {
  const dispatch = useAppDispatch()
  const items = useAppSelector(selectCartItems)
  const total = useAppSelector(selectCartTotal)

  return (
    <div className="shop">
      <header className="shop__header">
        <h1>Shop</h1>
        <p>Add products to your cart with Redux Toolkit.</p>
      </header>

      <div className="shop__layout">
        <section className="shop__products" aria-labelledby="products-heading">
          <h2 id="products-heading">Products</h2>
          <ul className="product-list">
            {products.map((product) => (
              <li key={product.id} className="product-list__item">
                <div>
                  <p className="product-list__name">{product.name}</p>
                  <p className="product-list__price">{formatMoney(product.price)}</p>
                </div>
                <button type="button" onClick={() => dispatch(addItem(product))}>
                  Add
                </button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="shop__cart" aria-labelledby="cart-heading">
          <div className="shop__cart-top">
            <h2 id="cart-heading">Cart</h2>
            {items.length > 0 && (
              <button type="button" className="linkish" onClick={() => dispatch(clearCart())}>
                Clear
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p className="shop__empty">Your cart is empty.</p>
          ) : (
            <ul className="cart-list">
              {items.map((item) => (
                <li key={item.id} className="cart-list__item">
                  <div className="cart-list__meta">
                    <p className="cart-list__name">{item.name}</p>
                    <p className="cart-list__line">
                      {formatMoney(item.price)} × {item.qty} ={' '}
                      {formatMoney(item.price * item.qty)}
                    </p>
                  </div>
                  <div className="cart-list__actions">
                    <label>
                      <span className="sr-only">Quantity for {item.name}</span>
                      <input
                        type="number"
                        min={1}
                        value={item.qty}
                        onChange={(e) =>
                          dispatch(
                            updateQty({
                              id: item.id,
                              qty: Number(e.target.value),
                            }),
                          )
                        }
                      />
                    </label>
                    <button type="button" onClick={() => dispatch(removeItem(item.id))}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="shop__total">
            <span>Total</span>
            <strong>{formatMoney(total)}</strong>
          </div>
        </aside>
      </div>
    </div>
  )
}
