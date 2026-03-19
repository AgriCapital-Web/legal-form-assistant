import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { HelmetProvider } from "react-helmet-async";
import "@/lib/i18n";

import PublicLayout from "@/components/layout/PublicLayout";
import AdminLayout from "@/components/layout/AdminLayout";
import Index from "@/pages/Index";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import CreateCompany from "@/pages/CreateCompany";
import News from "@/pages/News";
import NewsDetail from "@/pages/NewsDetail";
import FAQ from "@/pages/FAQ";
import Contact from "@/pages/Contact";
import LegalPage from "@/pages/LegalPage";
import NotFound from "@/pages/NotFound";

import ClientDashboard from "@/pages/dashboard/ClientDashboard";
import MyRequests from "@/pages/dashboard/MyRequests";
import MyInvoices from "@/pages/dashboard/MyInvoices";

import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminRequests from "@/pages/admin/AdminRequests";
import AdminInvoices from "@/pages/admin/AdminInvoices";
import AdminArticles from "@/pages/admin/AdminArticles";
import ArticleEditor from "@/pages/admin/ArticleEditor";
import AdminPages from "@/pages/admin/AdminPages";
import AdminFAQ from "@/pages/admin/AdminFAQ";
import AdminTickets from "@/pages/admin/AdminTickets";
import AdminStats from "@/pages/admin/AdminStats";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/create" element={<CreateCompany />} />
                <Route path="/actualites" element={<News />} />
                <Route path="/actualites/:id" element={<NewsDetail />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/conditions" element={<LegalPage />} />
                <Route path="/confidentialite" element={<LegalPage />} />
                <Route path="/:slug" element={<LegalPage />} />
              </Route>
              <Route path="/dashboard" element={<PublicLayout />}>
                <Route element={<ClientDashboard />}>
                  <Route index element={<MyRequests />} />
                  <Route path="invoices" element={<MyInvoices />} />
                </Route>
              </Route>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="requests" element={<AdminRequests />} />
                <Route path="invoices" element={<AdminInvoices />} />
                <Route path="articles" element={<AdminArticles />} />
                <Route path="articles/:id" element={<ArticleEditor />} />
                <Route path="pages" element={<AdminPages />} />
                <Route path="faq" element={<AdminFAQ />} />
                <Route path="tickets" element={<AdminTickets />} />
                <Route path="stats" element={<AdminStats />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
