import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "sonner";
import HomePage from "@/pages/HomePage";
import ClassesPage from "@/pages/ClassesPage";
import MembershipPage from "@/pages/MembershipPage";
import TrainersPage from "@/pages/TrainersPage";
import ContactPage from "@/pages/ContactPage";
import BlogPage from "@/pages/BlogPage";
import DashboardPage from "@/pages/DashboardPage";
import CheckoutSuccessPage from "@/pages/CheckoutSuccessPage";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function Layout({ children }) {
    return (
        <div className="App min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}

function App() {
    useEffect(() => {
        document.documentElement.classList.add("dark");
    }, []);
    return (
        <AuthProvider>
            <BrowserRouter>
                <Toaster theme="dark" position="top-right" richColors />
                <Layout>
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/classes" element={<ClassesPage />} />
                        <Route path="/membership" element={<MembershipPage />} />
                        <Route path="/trainers" element={<TrainersPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/blog" element={<BlogPage />} />
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
                    </Routes>
                </Layout>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
