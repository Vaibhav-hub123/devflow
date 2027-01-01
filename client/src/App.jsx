import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AuthProvider, AuthPage, Protected } from './Auth'
import { Loading } from './ui'
import Landing from './Landing'
import './App.css'
const Dashboard = lazy(() => import('./Dashboard'))
const Project = lazy(() => import('./Project'))
const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60000, retry: false } } })
export default function App() {
  return (
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<AuthPage key="login" />} />
              <Route path="/register" element={<AuthPage key="register" register />} />
              <Route element={<Protected />}>
                <Route path="/workspace" element={<Dashboard />} />
                <Route path="/projects/:id" element={<Project />} />
              </Route>
              <Route path="*" element={<Navigate replace to="/" />} />
            </Routes>
          </Suspense>
          <Toaster theme="dark" richColors />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
