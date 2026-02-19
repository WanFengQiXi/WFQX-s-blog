import Navbar from "@/components/Navbar";
import ClientLayout from "@/components/ClientLayout";
import Footer from "@/components/Footer";
import Background from "@/components/Background";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-black text-white dark:text-gray-100 antialiased flex flex-col transition-colors duration-500">
      
      <Background />

      <Navbar />

      <main className="flex-grow relative z-10">
         <ClientLayout>
           {children}
         </ClientLayout>
      </main>
      
      <div className="relative z-10">
        <Footer />
      </div>
      
    </div>
  );
}