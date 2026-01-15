import "./globals.css";
import MainNav from "@/app/components/nav/MainNav";
import Footer from "@/app/components/footer/Footer";
import ProfileFab from "@/app/components/ProfileFab"; // ⬅️ add this

export const metadata = {
  title: "Department of CSE, Barishal University",
  description: "Official website for BU CSE",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <MainNav />
        <main>{children}</main>
        <Footer />
        <ProfileFab /> {/* ⬅️ add this line; fixed & z-index keeps it floating */}
      </body>
    </html>
  );
}


// frontend/src/app/layout.jsx

