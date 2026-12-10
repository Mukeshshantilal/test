import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ExpressApiPage } from './pages/ExpressApiPage'
import { FilterableTablePage } from './pages/FilterableTablePage'
import { HomePage } from './pages/HomePage'
import { KafkaPage } from './pages/KafkaPage'
import { MongoPage } from './pages/MongoPage'
import { PostgresPage } from './pages/PostgresPage'
import { RedisPage } from './pages/RedisPage'
import { ShoppingCartPage } from './pages/ShoppingCartPage'
import { WebSocketPage } from './pages/WebSocketPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tasks/filterable-table" element={<FilterableTablePage />} />
        <Route path="/tasks/shopping-cart" element={<ShoppingCartPage />} />
        <Route path="/tasks/express-api" element={<ExpressApiPage />} />
        <Route path="/tasks/postgres" element={<PostgresPage />} />
        <Route path="/tasks/redis-rate-limiter" element={<RedisPage />} />
        <Route path="/tasks/mongodb" element={<MongoPage />} />
        <Route path="/tasks/websocket-notifications" element={<WebSocketPage />} />
        <Route path="/tasks/kafka-pipeline" element={<KafkaPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
