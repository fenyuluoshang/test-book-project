import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from './shared/app-layout'
import { HomePage } from './pages/home-page'
import { BookDetailPage } from './pages/book-detail-page'
import { ReaderPage } from './pages/reader-page'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'books/:bookId',
        element: <BookDetailPage />,
      },
      {
        path: 'reader/:bookId/:chapterId',
        element: <ReaderPage />,
      },
    ],
  },
])
