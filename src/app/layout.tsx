import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { CinematicPreloader } from "@/components/site/CinematicPreloader";
import { CustomCursor } from "@/components/site/CustomCursor";

export const metadata: Metadata = {
  title: {
    default: "DriftX India - Premium Go-Karting Events",
    template: "%s - DriftX India",
  },
  description:
    "Premium go-karting events, student race nights, organization bookings, ticketing, and sponsor-ready track experiences.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://driftxindia.com"),
};


const hydrationAttributeGuardScript =
  "try{var clean=function(root){if(!root)return;if(root.nodeType===1&&root.hasAttribute&&root.hasAttribute('fdprocessedid'))root.removeAttribute('fdprocessedid');if(root.querySelectorAll)root.querySelectorAll('[fdprocessedid]').forEach(function(el){el.removeAttribute('fdprocessedid')})};clean(document);var observer=new MutationObserver(function(records){records.forEach(function(record){if(record.type==='attributes')clean(record.target);record.addedNodes&&record.addedNodes.forEach(clean)})});observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['fdprocessedid']});setTimeout(function(){observer.disconnect()},5000)}catch(e){}";
const themeScript =
  "try{var t=localStorage.getItem('driftx-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){}";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className="antialiased" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col dx-bg" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: hydrationAttributeGuardScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <CinematicPreloader />
        <CustomCursor />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

