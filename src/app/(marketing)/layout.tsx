import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BehavioralTrigger from "@/components/analytics/BehavioralTrigger";
import ClientChatbot from "@/components/ui/ClientChatbot";
import GoogleAdSense from "@/components/ads/GoogleAdSense";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <GoogleAdSense />
      <BehavioralTrigger />

      <Navbar />
      <main className="flex-grow">{children}</main>

      <Footer />
      <ClientChatbot />
    </>
  );
}
