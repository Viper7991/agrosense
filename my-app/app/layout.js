import Navbar from '@/components/navbar';
import './globals.css';

export const metadata = {
  title: 'AgroSense | IoT-Free Precision Agriculture',
  description: 'A climate-aware, IoT-free integrated framework for accessible precision agriculture.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          {children}
        </main>
        <footer className="bg-gray-800 text-white text-center py-4 mt-auto">
          <p className="text-sm">© {new Date().getFullYear()} AgroSense Framework. Empowering Small-Scale Farmers.</p>
        </footer>
      </body>
    </html>
  );
}