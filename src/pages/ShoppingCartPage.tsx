import { Provider } from 'react-redux'
import { ShoppingCart, store } from '../../tasks/02-shopping-cart'
import { TaskShell } from '../components/TaskShell'
import { tasks } from '../tasksCatalog'

const task = tasks[1]!

export function ShoppingCartPage() {
  return (
    <TaskShell task={task}>
      <Provider store={store}>
        <ShoppingCart />
      </Provider>
    </TaskShell>
  )
}
