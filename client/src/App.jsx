import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";

const Home = lazy(() => import("./pages/Home"));
const Products = lazy(() => import("./pages/Products"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Booking = lazy(() => import("./pages/Booking"));
const Contact = lazy(() => import("./pages/Contact"));
const Cart = lazy(() => import("./pages/Cart"));
const About = lazy(() => import("./pages/About"));
const Admin = lazy(() => import("./pages/Admin"));
const Track = lazy(() => import("./pages/Track"));
const NotFound = lazy(() => import("./pages/NotFound"));

function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith("/admin")) {
      document.title = "Administrator | M/S Shradha and Sweety Enterprises";
      let robots = document.querySelector('meta[name="robots"]');
      if (!robots) {
        robots = document.createElement("meta");
        robots.name = "robots";
        document.head.append(robots);
      }
      robots.content = "noindex, nofollow";
      return;
    }
    const segments = pathname.split("/").filter(Boolean);
    const last = segments.at(-1);
    const title = last === "products" ? "Water Purifiers & Products"
      : segments.length > 1 && segments[0] === "products" ? "Product Details"
      : last === "book" ? "Book Water Purifier or AC Service"
      : last === "about" ? "About Us"
      : last === "contact" ? "Contact"
      : last === "cart" ? "Shopping Cart"
      : last === "track" ? "Track a Request"
      : segments.length ? "Page Not Found" : "Aquaguard Sales & Service";
    document.title = `${title} | M/S Shradha and Sweety Enterprises, Rairakhol`;
    const robots = document.querySelector('meta[name="robots"]');
    if (robots) robots.remove();
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = `${title} from M/S Shradha and Sweety Enterprises in Rairakhol, Odisha. Water purifier sales and service, with AC service enquiries.`;
    const openGraphTitle = document.querySelector('meta[property="og:title"]');
    if (openGraphTitle) openGraphTitle.content = document.title;
    const openGraphDescription = document.querySelector('meta[property="og:description"]');
    if (openGraphDescription && description) openGraphDescription.content = description.content;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = `${window.location.origin}${pathname}`;
  }, [pathname]);
  return null;
}

function App() {
  return <Suspense fallback={<div className="loading-screen">Loading...</div>}>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="book" element={<Booking />} />
        <Route path="contact" element={<Contact />} />
        <Route path="about" element={<About />} />
        <Route path="cart" element={<Cart />} />
        <Route path="track" element={<Track />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin" element={<Admin />} />
    </Routes>
    <PageMetadata />
  </Suspense>;
}

export default App;
